import mongoose from 'mongoose';

const userRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  userRole: { type: String, required: true },
  type: { type: String, enum: ['Leave', 'Vehicle Change', 'Route Change', 'Maintenance', 'Other'], required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  respondedAt: Date,
  respondedBy: String,
  response: String,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('UserRequest', userRequestSchema);
