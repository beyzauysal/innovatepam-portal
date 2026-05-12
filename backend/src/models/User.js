const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email is not valid'],
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: {
        values: ['submitter', 'admin'],
        message: 'Role must be submitter or admin',
      },
      required: [true, 'Role is required'],
    },
  },
  { timestamps: true }
);

// Hash the raw password and store it before saving.
userSchema.statics.hashPassword = async function (plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
};

// Compare a candidate password against the stored hash.
userSchema.methods.verifyPassword = async function (candidate) {
  return bcrypt.compare(candidate, this.passwordHash);
};

// Never expose passwordHash in API responses.
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
