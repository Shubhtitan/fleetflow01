import mongoose from 'mongoose';

const fuelLogSchema = new mongoose.Schema({
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
  liters: { type: Number, required: true },
  cost: { type: Number, required: true },
  date: { type: Date, required: true },
  odometer: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('FuelLog', fuelLogSchema);
