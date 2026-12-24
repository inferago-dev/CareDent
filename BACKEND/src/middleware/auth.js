import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

function readToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

export const protect = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw ApiError.unauthorized('Please sign in to continue');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw ApiError.unauthorized('Your session has expired. Please sign in again.');
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw ApiError.unauthorized('Account not found or disabled');
  if (user.passwordSetAt && payload.iat && payload.iat * 1000 < user.passwordSetAt.getTime()) {
    throw ApiError.unauthorized('Your password was changed. Please sign in again.');
  }

  req.user = user;
  next();
});

/** Attaches req.user when a valid token is present, but never rejects. */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(payload.sub);
      const tokenStale =
        user?.passwordSetAt && payload.iat && payload.iat * 1000 < user.passwordSetAt.getTime();
      if (user?.isActive && !tokenStale) req.user = user;
    } catch { /* ignore - treated as guest */ }
  }
  next();
});

export const restrictTo = (...roles) => (req, _res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!roles.includes(req.user.role)) return next(ApiError.forbidden('Admin access required'));
  next();
};

export const adminOnly = [protect, restrictTo('admin')];

// Permissions are read from the current database user on every request.
export const requirePermission = (permission) => (req, _res, next) => {
  if (req.user?.role !== 'admin' || !req.user.adminPermissions?.includes(permission)) {
    return next(ApiError.forbidden('This action requires an additional admin permission'));
  }
  next();
};

// These business routes contain records across customers, including guest
// records without a user ID. Only explicitly global admins may access them.
export const requireGlobalCustomerScope = (req, _res, next) => {
  if (!req.user?.adminAllCustomers) return next(ApiError.forbidden('Global customer access required'));
  next();
};

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}
