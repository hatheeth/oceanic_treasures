import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const AUTH_COOKIE = 'ot_token';
export const ORDER_COOKIE = 'ot_order';

const base = { httpOnly: true, secure: env.isProd, sameSite: env.cookieSameSite, path: '/' };
const sign = (payload, expiresIn) => jwt.sign(payload, env.jwtSecret, { algorithm: 'HS256', expiresIn });

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
};

export const setAuthCookie = (res, user) =>
  res.cookie(AUTH_COOKIE, sign({ sub: user.id }, '7d'), { ...base, maxAge: 7 * 24 * 3600 * 1000 });
export const clearAuthCookie = (res) => res.clearCookie(AUTH_COOKIE, base);

// Lets a guest view the confirmation page of the order they just placed (2 hours)
export const setOrderCookie = (res, orderId) =>
  res.cookie(ORDER_COOKIE, sign({ oid: orderId }, '2h'), { ...base, maxAge: 2 * 3600 * 1000 });
