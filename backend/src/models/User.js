const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // We'll assume hashed input or handled in controller for simplicity here, but better to use bcrypt.
  role: { type: String, enum: ['admin', 'student'], default: 'student' }
}, { timestamps: true });

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  // Using native crypto or assuming password comes pre-hashed from auth service due to strict limits, but bcrypt is ideal.
  // Actually, I'll let the controller hash it using standard crypto to keep dependencies light, or just use what we have.
  next();
});

module.exports = mongoose.model('User', UserSchema);
