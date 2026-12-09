const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getJwtSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production');
  }
  return 'quickbite_dev_secret_key_change_in_prod';
}

function generateToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: '7d' });
}

async function resolveUserFromToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, getJwtSecret());
  return User.findById(decoded.id).select('-password');
}

async function protect(req, res, next) {
  try {
    const user = await resolveUserFromToken(req);
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, please sign in' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired session token' });
  }
}

async function optionalAuth(req, _res, next) {
  try {
    const user = await resolveUserFromToken(req);
    if (user) {
      req.user = user;
    }
  } catch (_error) {
    // Guest request proceeds without user context
  }
  next();
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
}

module.exports = {
  protect,
  optionalAuth,
  adminOnly,
  generateToken,
};
