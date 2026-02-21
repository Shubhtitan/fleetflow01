import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver', required: true },
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  cargoWeight: { type: Number, required: true },
  status: { type: String, enum: ['Draft', 'Dispatched', 'Completed', 'Cancelled'], default: 'Draft' },
  startOdometer: Number,
  endOdometer: Number,
  completedAt: Date,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Trip', tripSchema);
