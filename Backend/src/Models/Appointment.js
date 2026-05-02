import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
  },
  date: {
    type: String, // You can use Date type if you parse the string from the frontend
    required: [true, 'Appointment date is required'],
  },
  reason: {
    type: String,
    required: [true, 'Reason for visit is required'],
  },
  notes: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;