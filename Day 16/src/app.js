const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const config = require('./config');

// Import middleware
const requestLogger = require('./middleware/request-logger');
const errorHandler = require('./middleware/error-handler');
const notFound = require('./middleware/not-found');

// Import routes
const authRoutes = require('./routes/auth-routes');
const postRoutes = require('./routes/post-routes');

const app = express();

// Connect to MongoDB
mongoose.connect(config.mongodb.uri)
  .then(() => {
    console.log('Connected to MongoDB successfully');
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    data: null,
    error: {
      message: 'Too many requests from this IP, please try again later.',
    },
  },
});
app.use('/api/', limiter);

// CORS
app.use(cors());

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use(requestLogger);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    data: {
      message: 'Blog API is running',
      timestamp: new Date().toISOString(),
      environment: config.server.nodeEnv,
    },
    error: null,
  });
});

// API routes
app.use('/auth', authRoutes);
app.use('/api/posts', postRoutes);

// 404 handler
app.use(notFound);

// Error handling middleware (must be last)
app.use(errorHandler);

module.exports = app;
