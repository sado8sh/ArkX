const express = require('express');
const { body } = require('express-validator');
const {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
} = require('../controllers/post-controller');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const validatePost = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('content')
    .trim()
    .isLength({ min: 10, max: 10000 })
    .withMessage('Content must be between 10 and 10000 characters'),
  body('author')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Author must be between 2 and 60 characters'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('pictureUrl')
    .optional()
    .isURL()
    .withMessage('Picture URL must be a valid URL'),
];

const validateUpdatePost = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('content')
    .optional()
    .trim()
    .isLength({ min: 10, max: 10000 })
    .withMessage('Content must be between 10 and 10000 characters'),
  body('author')
    .optional()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Author must be between 2 and 60 characters'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('pictureUrl')
    .optional()
    .isURL()
    .withMessage('Picture URL must be a valid URL'),
];

// Public routes
router.get('/', getPosts);
router.get('/:id', getPost);

// Protected routes (require authentication)
router.post('/', auth, validatePost, createPost);
router.put('/:id', auth, validateUpdatePost, updatePost);
router.delete('/:id', auth, deletePost);

module.exports = router;
