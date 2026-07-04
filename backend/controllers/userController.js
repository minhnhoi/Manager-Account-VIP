const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { role, isActive, displayName } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (displayName) user.displayName = displayName;

    await user.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'UPDATE_USER',
      targetType: 'user',
      targetId: user._id,
      details: `Cập nhật thông tin user: ${user.email} (Role: ${user.role}, Active: ${user.isActive})`,
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Cập nhật tài khoản thành công', user });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    // Do not allow deleting yourself
    if (user._id.toString() === req.user.id.toString()) {
      return res.status(400).json({ success: false, message: 'Bạn không thể tự xóa tài khoản của chính mình' });
    }

    await User.findByIdAndDelete(req.params.id);

    await AuditLog.create({
      userId: req.user._id,
      action: 'DELETE_USER',
      targetType: 'user',
      targetId: user._id,
      details: `Xóa tài khoản người dùng: ${user.email}`,
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Xóa tài khoản thành công' });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { displayName, language, theme, avatar } = req.body;
    const user = await User.findById(req.user.id);

    if (displayName) user.displayName = displayName;
    if (language) user.language = language;
    if (theme) user.theme = theme;
    if (avatar) user.avatar = avatar;

    await user.save();

    res.json({
      success: true,
      message: 'Cập nhật thông tin cá nhân thành công',
      user
    });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không chính xác' });
    }

    user.password = newPassword;
    await user.save();

    await AuditLog.create({
      userId: user._id,
      action: 'CHANGE_PASSWORD',
      targetType: 'user',
      targetId: user._id,
      details: `Thay đổi mật khẩu cá nhân thành công`,
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Thay đổi mật khẩu thành công' });
  } catch (error) {
    next(error);
  }
};
