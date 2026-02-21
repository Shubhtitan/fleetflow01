import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  licenseNumber: { type: String, required: true, unique: true },
  licenseExpiry: { type: Date, required: true },
  category: { type: String, required: true },
  status: { type: String, enum: ['Available', 'On Duty', 'Off Duty', 'Suspended'], default: 'Available' },
  safetyScore: { type: Number, default: 100, min: 0, max: 100 },
  tripsCompleted: { type: Number, default: 0 },
  phone: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Driver', driverSchema);
