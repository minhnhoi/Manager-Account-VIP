const Account = require('../models/Account');
const Service = require('../models/Service');
const AccessRequest = require('../models/AccessRequest');
const AuditLog = require('../models/AuditLog');
const { encrypt, decrypt } = require('../utils/encryption');
const { maskValue, maskPassword } = require('../utils/maskUtils');

// Helper to mask account data based on user authorization
const getMaskedAccountData = async (account, user) => {
  const service = await Service.findById(account.serviceId);
  const accountObj = account.toObject();

  // If user is admin, decrypt all data and show it
  if (user.role === 'admin') {
    accountObj.data = accountObj.data.map(field => {
      try {
        return {
          ...field,
          value: decrypt(field.value),
          isDecrypted: true
        };
      } catch (err) {
        return field;
      }
    });
    if (accountObj.notes) {
      accountObj.notes = decrypt(accountObj.notes);
    }
    return accountObj;
  }

  // If user is regular user, mask everything by default
  // Check active access requests for this user + account
  const approvedRequests = await AccessRequest.find({
    requesterId: user._id,
    accountId: account._id,
    status: 'approved',
    expiresAt: { $gt: new Date() }
  });

  const approvedFields = approvedRequests.map(r => r.fieldKey);

  accountObj.data = accountObj.data.map(field => {
    const isApproved = approvedFields.includes(field.fieldKey);
    const decryptedVal = decrypt(field.value);

    // Get field type from service to check if it's password
    const serviceField = service?.fields.find(f => f.fieldKey === field.fieldKey);
    const isPassword = serviceField?.fieldType === 'password';

    return {
      ...field,
      value: isApproved 
        ? decryptedVal 
        : (isPassword ? maskPassword() : maskValue(decryptedVal)),
      isDecrypted: isApproved,
      isPendingRequest: false // We will set this in service layer if needed
    };
  });

  // Mask notes
  const isNotesApproved = approvedFields.includes('notes');
  accountObj.notes = isNotesApproved 
    ? decrypt(accountObj.notes) 
    : (accountObj.notes ? '••••••••' : '');

  // Add metadata for frontend
  accountObj.approvedFields = approvedFields;
  
  return accountObj;
};

exports.getAccountsByService = async (req, res, next) => {
  try {
    const { serviceId } = req.params;
    const accounts = await Account.find({ serviceId }).sort({ createdAt: -1 });

    const maskedAccounts = await Promise.all(accounts.map(async (acc) => {
      const masked = await getMaskedAccountData(acc, req.user);
      
      // Also inject pending requests info
      const pendingRequests = await AccessRequest.find({
        requesterId: req.user._id,
        accountId: acc._id,
        status: 'pending'
      });
      
      masked.pendingRequestFields = pendingRequests.map(r => r.fieldKey);
      return masked;
    }));

    res.json({ success: true, accounts: maskedAccounts });
  } catch (error) {
    next(error);
  }
};

exports.getAccountById = async (req, res, next) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    }

    const maskedAccount = await getMaskedAccountData(account, req.user);
    res.json({ success: true, account: maskedAccount });
  } catch (error) {
    next(error);
  }
};

exports.createAccount = async (req, res, next) => {
  try {
    const { serviceId, label, data, notes } = req.body;

    // Encrypt all field values
    const encryptedData = data.map(field => ({
      fieldKey: field.fieldKey,
      value: encrypt(field.value)
    }));

    const account = await Account.create({
      serviceId,
      label,
      data: encryptedData,
      notes: notes ? encrypt(notes) : '',
      createdBy: req.user._id
    });

    await AuditLog.create({
      userId: req.user._id,
      action: 'CREATE_ACCOUNT',
      targetType: 'account',
      targetId: account._id,
      details: `Thêm tài khoản "${label}" cho dịch vụ ID: ${serviceId}`,
      ipAddress: req.ip
    });

    res.status(201).json({ success: true, message: 'Thêm tài khoản mới thành công', account });
  } catch (error) {
    next(error);
  }
};

exports.updateAccount = async (req, res, next) => {
  try {
    const { label, data, notes, status } = req.body;
    const account = await Account.findById(req.params.id);

    if (!account) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    }

    if (label) account.label = label;
    if (status) account.status = status;
    
    if (data) {
      account.data = data.map(field => {
        // Find existing value if not modified, or encrypt new value
        const isNew = field.value !== '••••••••' && !field.value.includes(':');
        return {
          fieldKey: field.fieldKey,
          value: isNew ? encrypt(field.value) : field.value
        };
      });
    }

    if (notes !== undefined) {
      const isNewNotes = notes !== '••••••••' && !notes.includes(':');
      account.notes = isNewNotes ? encrypt(notes) : account.notes;
    }

    await account.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'UPDATE_ACCOUNT',
      targetType: 'account',
      targetId: account._id,
      details: `Cập nhật tài khoản: "${account.label}"`,
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Cập nhật tài khoản thành công', account });
  } catch (error) {
    next(error);
  }
};

exports.deleteAccount = async (req, res, next) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    }

    await Account.findByIdAndDelete(req.params.id);

    // Delete related requests
    await AccessRequest.deleteMany({ accountId: account._id });

    await AuditLog.create({
      userId: req.user._id,
      action: 'DELETE_ACCOUNT',
      targetType: 'account',
      targetId: account._id,
      details: `Xóa tài khoản: "${account.label}" và tất cả yêu cầu truy cập liên quan`,
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Xóa tài khoản thành công' });
  } catch (error) {
    next(error);
  }
};

// Decrypt and show a specific field value if approved or admin
exports.getDecryptedField = async (req, res, next) => {
  try {
    const { id, fieldKey } = req.params;
    const account = await Account.findById(id);

    if (!account) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    }

    // Admin can view anything
    let isApproved = req.user.role === 'admin';

    if (!isApproved) {
      // Check if approved request exists and is not expired
      const request = await AccessRequest.findOne({
        requesterId: req.user._id,
        accountId: id,
        fieldKey,
        status: 'approved',
        expiresAt: { $gt: new Date() }
      });
      if (request) {
        isApproved = true;
      }
    }

    if (!isApproved) {
      return res.status(403).json({ success: false, message: 'Bạn chưa được cấp quyền xem thông tin này' });
    }

    // Get the value
    let decryptedValue = '';
    if (fieldKey === 'notes') {
      decryptedValue = decrypt(account.notes);
    } else {
      const field = account.data.find(f => f.fieldKey === fieldKey);
      if (!field) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy trường dữ liệu yêu cầu' });
      }
      decryptedValue = decrypt(field.value);
    }

    await AuditLog.create({
      userId: req.user._id,
      action: 'VIEW_CREDENTIALS',
      targetType: 'account',
      targetId: account._id,
      details: `Xem thông tin giải mã trường "${fieldKey}" của tài khoản "${account.label}"`,
      ipAddress: req.ip
    });

    res.json({ success: true, value: decryptedValue });
  } catch (error) {
    next(error);
  }
};
