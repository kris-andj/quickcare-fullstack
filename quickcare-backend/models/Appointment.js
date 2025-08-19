
const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User',
      required: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User',
      required: true,
    },
    date: {
      type: Date, 
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'rejected', 'canceled'], 
      default: 'pending',
      required: true,
    },
    
    doctorMessage: {
        type: String,
        trim: true,
        default: ''
    }
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('Appointment', AppointmentSchema);