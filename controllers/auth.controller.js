const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateTokens = (userId, role) => {
  const accessSecret = process.env.ACCESS_TOKEN_SECRET || 'hireguard_super_secret_access_jwt_key_2026';
  const refreshSecret = process.env.REFRESH_TOKEN_SECRET || 'hireguard_super_secret_refresh_jwt_key_2026';

  const accessToken = jwt.sign({ userId, role }, accessSecret, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId }, refreshSecret, { expiresIn: '7d' });

  return { accessToken, refreshToken };
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, phoneNumber, companyId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: role || 'CANDIDATE',
      phoneNumber,
      companyId: companyId || null
    });

    const tokens = generateTokens(newUser._id, newUser.role);
    newUser.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 8);
    await newUser.save();

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Registration successful.',
      data: {
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          faceEnrollment: newUser.faceEnrollment
        },
        ...tokens
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const tokens = generateTokens(user._id, user.role);
    user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 8);
    await user.save();

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Login successful.',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          companyId: user.companyId,
          faceEnrollment: user.faceEnrollment
        },
        ...tokens
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token is required.' });
    }

    const refreshSecret = process.env.REFRESH_TOKEN_SECRET || 'hireguard_super_secret_refresh_jwt_key_2026';
    const decoded = jwt.verify(refreshToken, refreshSecret);

    const user = await User.findById(decoded.userId).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
    }

    const isMatch = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Token has been revoked or rotated.' });
    }

    const tokens = generateTokens(user._id, user.role);
    user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 8);
    await user.save();

    res.status(200).json({
      success: true,
      data: tokens
    });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
  }
};

exports.getProfile = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      companyId: req.user.companyId,
      faceEnrollment: req.user.faceEnrollment
    }
  });
};

