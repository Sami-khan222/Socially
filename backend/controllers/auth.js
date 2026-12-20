const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { str } = require('../utils/helpers');

const isProd = () => process.env.NODE_ENV === 'production';
// Cross-site cookies (Vercel -> Render) need SameSite=None + Secure in production.
const cookieOpts = () => ({ httpOnly: true, secure: isProd(), sameSite: isProd() ? 'none' : 'lax', path: '/' });
const sendAuth = (res, user, status = 200) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { ...cookieOpts(), maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.status(status).json({ success: true, data: { user, token } });
};

exports.register = asyncHandler(async (req, res) => {
  const fullName = str(req.body.fullName);
  const username = str(req.body.username).toLowerCase();
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (fullName.length < 2 || fullName.length > 60) throw new ApiError(400, 'Full name must be 2-60 characters');
  if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new ApiError(400, 'Username must be 3-20 letters, numbers or underscores');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new ApiError(400, 'Enter a valid email address');
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
    throw new ApiError(400, 'Password must be at least 8 characters with a letter and a number');

  if (await User.findOne({ email })) throw new ApiError(409, 'An account with this email already exists');
  if (await User.findOne({ username })) throw new ApiError(409, 'This username is taken');

  const user = await User.create({ fullName, username, email, password: await bcrypt.hash(password, 12) });
  sendAuth(res, user, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email }).select('+password');
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!ok) throw new ApiError(401, 'Incorrect email or password');
  sendAuth(res, user);
});

exports.logout = (_req, res) => {
  res.clearCookie('token', cookieOpts());
  res.json({ success: true, message: 'Logged out' });
};

exports.me = (req, res) => res.json({ success: true, data: { user: req.user } });
