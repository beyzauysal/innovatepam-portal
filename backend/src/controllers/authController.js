const User = require('../models/User');
const { sign } = require('../utils/jwt');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) {
    const error = new Error('An account with that email already exists');
    error.statusCode = 400;
    throw error;
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ name, email, passwordHash, role });

  const token = sign({ id: user._id, role: user.role });

  res.status(201).json({ token, user });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const valid = await user.verifyPassword(password);
  if (!valid) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const token = sign({ id: user._id, role: user.role });

  res.status(200).json({ token, user });
});

// GET /api/auth/me  – protected, returns the authenticated user
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ user: req.user });
});

module.exports = { register, login, getMe };
