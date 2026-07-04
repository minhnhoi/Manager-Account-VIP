const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

const ACCESS_TOKEN_EXPIRE = '15m';
const REFRESH_TOKEN_EXPIRE_DAYS = 7;

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'super_secret_jwt_access_token_key_123456',
    { expiresIn: ACCESS_TOKEN_EXPIRE }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET || 'super_secret_jwt_refresh_token_key_789012',
    { expiresIn: `${REFRESH_TOKEN_EXPIRE_DAYS}d` }
  );
};

const sendRefreshTokenCookie = (res, token) => {
  const cookieOptions = {
    httpOnly: true,
    expires: new Date(Date.now() + REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60 * 1000),
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  };
  res.cookie('refreshToken', token, cookieOptions);
};

exports.register = async (req, res, next) => {
  try {
    const { email, password, displayName } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email đã được đăng ký sử dụng' });
    }

    // First user registered becomes Admin automatically for ease of setup!
    const isFirstUser = (await User.countDocuments({})) === 0;
    const role = isFirstUser ? 'admin' : 'user';

    const user = await User.create({
      email,
      password,
      displayName,
      role
    });

    // Log activity
    await AuditLog.create({
      userId: user._id,
      action: 'REGISTER',
      targetType: 'auth',
      targetId: user._id,
      details: `Đăng ký tài khoản mới: ${email} với quyền ${role}`,
      ipAddress: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản thành công'
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password +role');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không chính xác' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Tài khoản đã bị khóa' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không chính xác' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to db
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60 * 1000);
    user.refreshTokens.push({ token: refreshToken, expiresAt });
    
    // Cleanup expired tokens
    user.refreshTokens = user.refreshTokens.filter(t => t.expiresAt > new Date());
    
    user.lastLogin = new Date();
    await user.save();

    sendRefreshTokenCookie(res, refreshToken);

    await AuditLog.create({
      userId: user._id,
      action: 'LOGIN',
      targetType: 'auth',
      targetId: user._id,
      details: `Đăng nhập thành công`,
      ipAddress: req.ip
    });

    res.json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        avatar: user.avatar,
        language: user.language,
        theme: user.theme
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ success: false, message: 'Không tìm thấy refresh token' });
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'super_secret_jwt_refresh_token_key_789012');
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Refresh token hết hạn hoặc không hợp lệ' });
    }

    const user = await User.findById(decoded.id).select('+role');
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Người dùng không khả dụng' });
    }

    // Check if token exists in DB list
    const tokenIndex = user.refreshTokens.findIndex(t => t.token === refreshToken);
    if (tokenIndex === -1) {
      // Re-use detection: revoke all tokens if refresh token is not found (might have been stolen)
      user.refreshTokens = [];
      await user.save();
      res.clearCookie('refreshToken');
      return res.status(401).json({ success: false, message: 'Phát hiện tái sử dụng token. Đăng xuất tất cả thiết bị' });
    }

    // Rotate refresh token
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60 * 1000);
    // Replace old refresh token with new one
    user.refreshTokens[tokenIndex] = { token: newRefreshToken, expiresAt };
    user.refreshTokens = user.refreshTokens.filter(t => t.expiresAt > new Date());
    await user.save();

    sendRefreshTokenCookie(res, newRefreshToken);

    res.json({
      success: true,
      accessToken: newAccessToken
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      // Decode user to remove token from DB
      try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'super_secret_jwt_refresh_token_key_789012');
        const user = await User.findById(decoded.id);
        if (user) {
          user.refreshTokens = user.refreshTokens.filter(t => t.token !== refreshToken);
          await user.save();

          await AuditLog.create({
            userId: user._id,
            action: 'LOGOUT',
            targetType: 'auth',
            targetId: user._id,
            details: `Đăng xuất thành công`,
            ipAddress: req.ip
          });
        }
      } catch (err) {
        // Suppress decode error on logout
      }
    }

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
    });

    res.json({ success: true, message: 'Đăng xuất thành công' });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};
