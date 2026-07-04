const AccessRequest = require('../models/AccessRequest');
const Account = require('../models/Account');
const AuditLog = require('../models/AuditLog');

exports.createAccessRequest = async (req, res, next) => {
  try {
    const { accountId, serviceId, fieldKey, reason } = req.body;

    const account = await Account.findById(accountId);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản tương ứng' });
    }

    // Check if there is already a pending or active approved request
    const existingRequest = await AccessRequest.findOne({
      requesterId: req.user._id,
      accountId,
      fieldKey,
      status: { $in: ['pending', 'approved'] }
    });

    if (existingRequest) {
      if (existingRequest.status === 'pending') {
        return res.status(400).json({ success: false, message: 'Yêu cầu truy cập trường này đang chờ duyệt' });
      } else if (existingRequest.expiresAt > new Date()) {
        return res.status(400).json({ success: false, message: 'Bạn đã có quyền xem trường này và quyền vẫn còn hiệu lực' });
      }
    }

    const request = await AccessRequest.create({
      requesterId: req.user._id,
      accountId,
      serviceId,
      fieldKey,
      reason,
      status: 'pending'
    });

    await AuditLog.create({
      userId: req.user._id,
      action: 'REQUEST_ACCESS',
      targetType: 'request',
      targetId: request._id,
      details: `Yêu cầu quyền xem trường "${fieldKey}" cho tài khoản "${account.label}"`,
      ipAddress: req.ip
    });

    res.status(201).json({ success: true, message: 'Gửi yêu cầu truy cập thành công, vui lòng chờ Admin duyệt', request });
  } catch (error) {
    next(error);
  }
};

exports.getAllAccessRequests = async (req, res, next) => {
  try {
    let query = {};
    // Regular users can only see their own requests
    if (req.user.role !== 'admin') {
      query.requesterId = req.user._id;
    }

    const requests = await AccessRequest.find(query)
      .populate('requesterId', 'displayName email')
      .populate('accountId', 'label')
      .populate('serviceId', 'name color icon')
      .sort({ createdAt: -1 });

    res.json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

exports.getPendingCount = async (req, res, next) => {
  try {
    const count = await AccessRequest.countDocuments({ status: 'pending' });
    res.json({ success: true, count });
  } catch (error) {
    next(error);
  }
};

exports.reviewAccessRequest = async (req, res, next) => {
  try {
    const { status, durationHours } = req.body; // 'approved' or 'rejected'
    const request = await AccessRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu truy cập' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Yêu cầu này đã được xử lý từ trước' });
    }

    request.status = status;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();

    if (status === 'approved') {
      // Default: 2 hours approval duration unless customized
      const hours = parseInt(durationHours) || 2;
      request.expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);
    }

    await request.save();

    await AuditLog.create({
      userId: req.user._id,
      action: status === 'approved' ? 'APPROVE_REQUEST' : 'REJECT_REQUEST',
      targetType: 'request',
      targetId: request._id,
      details: `${status === 'approved' ? 'Duyệt' : 'Từ chối'} yêu cầu xem trường "${request.fieldKey}" (ID yêu cầu: ${request._id})`,
      ipAddress: req.ip
    });

    res.json({ success: true, message: `Đã ${status === 'approved' ? 'duyệt' : 'từ chối'} yêu cầu xem thông tin`, request });
  } catch (error) {
    next(error);
  }
};

exports.cancelRequest = async (req, res, next) => {
  try {
    const request = await AccessRequest.findOne({
      _id: req.params.id,
      requesterId: req.user._id,
      status: 'pending'
    });

    if (!request) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu đang chờ duyệt' });
    }

    await AccessRequest.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Hủy yêu cầu thành công' });
  } catch (error) {
    next(error);
  }
};
