const Service = require('../models/Service');
const Account = require('../models/Account');
const AccessRequest = require('../models/AccessRequest');
const AuditLog = require('../models/AuditLog');

exports.getStats = async (req, res, next) => {
  try {
    const totalServices = await Service.countDocuments({});
    const totalAccounts = await Account.countDocuments({});
    const pendingRequests = await AccessRequest.countDocuments({ status: 'pending' });

    // Activity logging
    let query = {};
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }

    const recentActivity = await AuditLog.find(query)
      .populate('userId', 'displayName email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      stats: {
        totalServices,
        totalAccounts,
        pendingRequests
      },
      recentActivity
    });
  } catch (error) {
    next(error);
  }
};
