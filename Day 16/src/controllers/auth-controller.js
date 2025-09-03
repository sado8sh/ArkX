const jwt = require('jsonwebtoken');
const User = require('../models/user-model');
const config = require('../config');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

// @desc    Register user
// @route   POST /auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return res.status(400).json({
        data: null,
        error: {
          message: 'User with this email or username already exists',
        },
      });
    }

    // Create new user
    const user = new User({
      username,
      email,
      password, // This will be hashed by the virtual setter
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
        },
        token,
      },
      error: null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        data: null,
        error: {
          message: 'Invalid credentials',
        },
      });
    }

    // Check password
    const isPasswordValid = user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        data: null,
        error: {
          message: 'Invalid credentials',
        },
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
        },
        token,
      },
      error: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
};
