const jwt = require('jsonwebtoken');
const config = require('../config');

const auth = (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        data: null,
        error: {
          message: 'Access denied. No token provided.',
        },
      });
    }

    // Extract token
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Add user info to request
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        data: null,
        error: {
          message: 'Invalid token',
        },
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        data: null,
        error: {
          message: 'Token expired',
        },
      });
    }

    return res.status(500).json({
      data: null,
      error: {
        message: 'Token verification failed',
      },
    });
  }
};

module.exports = auth;
