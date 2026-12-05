import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { HttpError, str, emailOk } from '../utils/http.js';
import { setAuthCookie, clearAuthCookie } from '../utils/tokens.js';

// Compared against when the email is unknown, so response time doesn't reveal which emails exist
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

export async function register(req, res) {
  const firstName = str(req.body?.firstName, 60);
  const lastName = str(req.body?.lastName, 60);
  const email = str(req.body?.email, 254).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!firstName || !lastName) throw new HttpError(400, 'Please enter your first and last name');
  if (!emailOk(email)) throw new HttpError(400, 'Please enter a valid email address');
  if (password.length < 8 || password.length > 72) throw new HttpError(400, 'Password must be 8 to 72 characters');
  if (await User.exists({ email })) throw new HttpError(409, 'An account with that email already exists');

  // role is never taken from the request body
  const user = await User.create({ firstName, lastName, email, passwordHash: await bcrypt.hash(password, 12) });
  setAuthCookie(res, user);
  res.status(201).json({ user });
}

export async function login(req, res) {
  const email = str(req.body?.email, 254).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = email ? await User.findOne({ email }).select('+passwordHash') : null;
  const ok = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, 'Incorrect email or password');
  setAuthCookie(res, user);
  res.json({ user });
}

export function logout(req, res) {
  clearAuthCookie(res);
  res.json({ success: true });
}

// Returns { user: null } (200) when signed out, so the frontend doesn't log a 401 on every page load
export function me(req, res) {
  res.json({ user: req.user || null });
}

export async function updateMe(req, res) {
  const { firstName, lastName, phone, address } = req.body || {};
  if (firstName !== undefined) req.user.firstName = str(firstName, 60);
  if (lastName !== undefined) req.user.lastName = str(lastName, 60);
  if (phone !== undefined) req.user.phone = str(phone, 30);
  if (address && typeof address === 'object') {
    req.user.address = {
      street: str(address.street, 200),
      apartment: str(address.apartment, 60),
      city: str(address.city, 80),
      state: str(address.state, 80),
      zip: str(address.zip, 20),
      country: str(address.country, 80),
    };
  }
  await req.user.save();
  res.json({ user: req.user });
}