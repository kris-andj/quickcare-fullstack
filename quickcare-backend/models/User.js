
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['patient', 'doctor', 'admin'],
      default: 'patient',
    },
    healthCardNumber: {
      type: String,
      required: function () {
        return this.role === 'patient';
      },
      unique: true,
      sparse: true, 
      trim: true,
    },
    specialization: {
      type: String,
      required: function () {
        return this.role === 'doctor';
      },
      trim: true,
    },
    license: {
      type: String,
      required: function () {
        return this.role === 'doctor';
      },
      unique: true,
      sparse: true, 
      trim: true,
    },
    approved: {
      type: Boolean,
      default: false,
      required: function () {
        return this.role === 'doctor';
      },
    },
    image: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('User', UserSchema);