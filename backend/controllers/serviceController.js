const Service = require('../models/Service');
const Account = require('../models/Account');
const AuditLog = require('../models/AuditLog');
const { encrypt, decrypt } = require('../utils/encryption');

exports.getAllServices = async (req, res, next) => {
  try {
    const services = await Service.find().populate('createdBy', 'displayName email');
    
    // Add account count to each service response
    const servicesWithCount = await Promise.all(services.map(async (service) => {
      const accountCount = await Account.countDocuments({ serviceId: service._id });
      return {
        ...service.toObject(),
        accountCount
      };
    }));

    res.json({ success: true, services: servicesWithCount });
  } catch (error) {
    next(error);
  }
};

exports.getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).populate('createdBy', 'displayName email');
    if (!service) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dịch vụ' });
    }
    
    // Check if user is admin. If not, hide SMTP credentials
    const serviceObj = service.toObject();
    if (req.user.role !== 'admin') {
      if (serviceObj.settings) {
        delete serviceObj.settings.smtpPass;
        if (serviceObj.settings.customFields) {
          serviceObj.settings.customFields = serviceObj.settings.customFields.map(f => ({
            key: f.key,
            label: f.label,
            value: '••••••••' // Masked
          }));
        }
      }
    } else {
      // Decrypt credentials for Admin view
      if (serviceObj.settings) {
        if (serviceObj.settings.smtpPass) {
          serviceObj.settings.smtpPass = decrypt(serviceObj.settings.smtpPass);
        }
        if (serviceObj.settings.customFields) {
          serviceObj.settings.customFields = serviceObj.settings.customFields.map(f => ({
            ...f,
            value: decrypt(f.value)
          }));
        }
      }
    }

    res.json({ success: true, service: serviceObj });
  } catch (error) {
    next(error);
  }
};

exports.createService = async (req, res, next) => {
  try {
    const { name, description, icon, color, fields } = req.body;

    const service = await Service.create({
      name,
      description,
      icon,
      color,
      fields: fields || [],
      createdBy: req.user._id
    });

    await AuditLog.create({
      userId: req.user._id,
      action: 'CREATE_SERVICE',
      targetType: 'service',
      targetId: service._id,
      details: `Tạo dịch vụ mới: ${name}`,
      ipAddress: req.ip
    });

    res.status(201).json({ success: true, message: 'Tạo thẻ dịch vụ thành công', service });
  } catch (error) {
    next(error);
  }
};

exports.updateService = async (req, res, next) => {
  try {
    const { name, description, icon, color, fields } = req.body;
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dịch vụ' });
    }

    if (name) service.name = name;
    if (description !== undefined) service.description = description;
    if (icon) service.icon = icon;
    if (color) service.color = color;
    if (fields) service.fields = fields;

    await service.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'UPDATE_SERVICE',
      targetType: 'service',
      targetId: service._id,
      details: `Cập nhật dịch vụ: ${service.name}`,
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Cập nhật dịch vụ thành công', service });
  } catch (error) {
    next(error);
  }
};

exports.updateServiceSettings = async (req, res, next) => {
  try {
    const { smtpHost, smtpPort, smtpUser, smtpPass, customFields } = req.body;
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dịch vụ' });
    }

    // Encrypt values before saving
    const settings = {
      smtpHost: smtpHost || '',
      smtpPort: smtpPort || 587,
      smtpUser: smtpUser || '',
      smtpPass: smtpPass ? encrypt(smtpPass) : (service.settings ? service.settings.smtpPass : ''),
      customFields: customFields ? customFields.map(f => ({
        key: f.key,
        label: f.label,
        value: encrypt(f.value)
      })) : (service.settings ? service.settings.customFields : [])
    };

    service.settings = settings;
    await service.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'UPDATE_SERVICE_SETTINGS',
      targetType: 'service',
      targetId: service._id,
      details: `Cập nhật cấu hình nâng cao dịch vụ: ${service.name}`,
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Cập nhật cấu hình dịch vụ thành công' });
  } catch (error) {
    next(error);
  }
};

exports.deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dịch vụ' });
    }

    // Delete accounts inside this service
    await Account.deleteMany({ serviceId: service._id });
    await Service.findByIdAndDelete(req.params.id);

    await AuditLog.create({
      userId: req.user._id,
      action: 'DELETE_SERVICE',
      targetType: 'service',
      targetId: service._id,
      details: `Xóa dịch vụ: ${service.name} và toàn bộ tài khoản liên quan`,
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Xóa dịch vụ thành công' });
  } catch (error) {
    next(error);
  }
};
