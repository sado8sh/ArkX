const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [2, 'Username must be at least 2 characters long'],
    maxlength: [60, 'Username cannot exceed 60 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    validate: [validator.isEmail, 'Please enter a valid email'],
  },
  passwordHash: {
    type: String,
    required: true, // stays required
  },
}, {
  timestamps: true,
});

// Virtual password field (not stored in DB)
userSchema.virtual('password')
  .set(function(password) {
    this._password = password;
  });

// Pre-validate hook → hash password BEFORE validation
userSchema.pre('validate', async function(next) {
  if (this._password) {
    this.passwordHash = await bcrypt.hash(this._password, 12);
  }

  // If no passwordHash was set → trigger validation error
  if (!this.passwordHash) {
    this.invalidate('passwordHash', 'Password is required');
  }

  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.passwordHash);
};

// Remove passwordHash from JSON output
userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
