const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters long'],
    maxlength: [120, 'Title cannot exceed 120 characters'],
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    trim: true,
    minlength: [10, 'Content must be at least 10 characters long'],
    maxlength: [10000, 'Content cannot exceed 10000 characters'],
  },
  author: {
    type: String,
    required: [true, 'Author is required'],
    trim: true,
    minlength: [2, 'Author must be at least 2 characters long'],
    maxlength: [60, 'Author cannot exceed 60 characters'],
  },
  tags: {
    type: [String],
    default: [],
    validate: {
      validator: function(tags) {
        return tags.every(tag => typeof tag === 'string' && tag.trim().length > 0);
      },
      message: 'Tags must be non-empty strings',
    },
  },
  pictureUrl: {
    type: String,
    trim: true,
    validate: {
      validator: function(url) {
        if (!url) return true; // Optional field
        try {
          new URL(url);
          return true;
        } catch {
          return false;
        }
      },
      message: 'Picture URL must be a valid URL',
    },
  },
}, {
  timestamps: true,
});

// Index for search functionality
postSchema.index({ title: 'text', content: 'text' });

// Index for sorting
postSchema.index({ createdAt: -1 });
postSchema.index({ title: 1 });

module.exports = mongoose.model('Post', postSchema);
