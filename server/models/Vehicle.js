import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  model: { type: String, required: true },
  licensePlate: { type: String, required: true, unique: true },
  type: { type: String, enum: ['Truck', 'Van', 'Bike'], required: true },
  maxCapacity: { type: Number, required: true },
  odometer: { type: Number, default: 0 },
  status: { type: String, enum: ['Available', 'On Trip', 'In Shop', 'Retired'], default: 'Available' },
  region: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Vehicle', vehicleSchema);
