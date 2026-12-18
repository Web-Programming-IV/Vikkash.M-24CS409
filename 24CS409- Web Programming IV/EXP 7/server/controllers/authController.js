const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function toSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function issueToken(user) {
  return jwt.sign(
    { userId: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
  );
}

async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof password !== 'string' || !password) {
    throw new AppError(400, 'Name, email, and password are required.');
  }
  if (name.trim().length > 100) throw new AppError(400, 'Name must be 100 characters or fewer.');
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) throw new AppError(400, 'Enter a valid email address.');
  if (password.length < 8) throw new AppError(400, 'Password must be at least 8 characters.');

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) throw new AppError(409, 'An account with this email already exists.');

  let user;
  try {
    user = await User.create({ name: name.trim(), email: normalizedEmail, password });
  } catch (error) {
    if (error.code === 11000) throw new AppError(409, 'An account with this email already exists.');
    throw error;
  }

  return res.status(201).json({
    message: 'Registration successful.',
    token: issueToken(user),
    user: toSafeUser(user),
  });
}

async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || !email.trim() ||
      typeof password !== 'string' || !password) {
    throw new AppError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError(401, 'Invalid email or password.');
  }

  return res.json({
    message: 'Login successful.',
    token: issueToken(user),
    user: toSafeUser(user),
  });
}

async function getProfile(req, res) {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError(404, 'User profile not found.');
  return res.json({ user: toSafeUser(user) });
}

module.exports = { getProfile, login, register };
