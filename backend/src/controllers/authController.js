const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const env = require('../config/env');

function signAdminToken(adminId) {
  return jwt.sign({ sub: adminId.toString(), role: 'admin' }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function setAuthCookie(res, token) {
  res.cookie('auth_token', token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    maxAge: 12 * 60 * 60 * 1000,
  });
}

async function getSetupStatus(_req, res, next) {
  try {
    const count = await Admin.countDocuments();
    return res.json({ hasAdmin: count > 0 });
  } catch (err) {
    return next(err);
  }
}

async function registerInitialAdmin(req, res, next) {
  try {
    const existingCount = await Admin.countDocuments();
    if (existingCount > 0) {
      return res.status(403).json({
        message: 'Initial admin setup is already complete. Please log in.',
      });
    }

    const { username, email, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await Admin.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      lastLoginAt: new Date(),
    });

    const token = signAdminToken(admin._id);
    setAuthCookie(res, token);

    return res.status(201).json({
      message: 'Administrator account created successfully.',
      token,
      admin: admin.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { identifier, password } = req.body;
    const normalized = identifier.trim().toLowerCase();

    const admin = await Admin.findOne({
      $or: [{ email: normalized }, { username: identifier.trim() }],
    });

    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAdminToken(admin._id);
    setAuthCookie(res, token);

    return res.json({
      message: 'Login successful.',
      token,
      admin: admin.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

function logout(_req, res) {
  res.clearCookie('auth_token', {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
  });
  return res.json({ message: 'Logged out successfully.' });
}

function getCurrentAdmin(req, res) {
  return res.json({ admin: req.admin.toSafeObject() });
}

module.exports = {
  getSetupStatus,
  registerInitialAdmin,
  login,
  logout,
  getCurrentAdmin,
};
