import User from '../models/User.js';
import { AUTH_COOKIE, verifyToken } from '../utils/tokens.js';
import { HttpError } from '../utils/http.js';

// Attaches req.user if a valid session cookie exists (never blocks)
export async function optionalAuth(req, res, next) {
  const payload = verifyToken(req.cookies?.[AUTH_COOKIE]);
  if (payload?.sub) {
    try {
      req.user = (await User.findById(payload.sub)) || undefined;
    } catch {
      req.user = undefined;
    }
  }
  next();
}

export async function requireAuth(req, res, next) {
  await optionalAuth(req, res, () => {});
  if (!req.user) throw new HttpError(401, 'Please sign in');
  next();
}

// Role is read from the database on every request, never trusted from the token
export async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {});
  if (req.user.role !== 'admin') throw new HttpError(403, 'Admin access required');
  next();
}
