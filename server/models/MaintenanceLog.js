import mongoose from 'mongoose';

const maintenanceLogSchema = new mongoose.Schema({
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  type: { type: String, required: true },
  description: { type: String, required: true },
  cost: { type: Number, required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['Scheduled', 'In Progress', 'Completed'], default: 'Scheduled' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('MaintenanceLog', maintenanceLogSchema);
