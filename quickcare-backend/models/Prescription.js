
const mongoose = require('mongoose');

const PrescriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User',
      required: true,
    },
    medication: {
      type: String,
      required: true,
      trim: true,
    },
    dosage: {
      type: String, 
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'expired', 'pending', 'rejected'], 
      default: 'active',
      required: true,
    },
    expirationDate: {
      type: Date, 
      required: true,
    },
    doctorMessage: {
      type: String, 
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('Prescription', PrescriptionSchema);