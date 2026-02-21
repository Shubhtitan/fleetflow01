import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from the server directory
dotenv.config({ path: join(__dirname, '.env') });

// Models
import User from './models/User.js';
import Vehicle from './models/Vehicle.js';
import Driver from './models/Driver.js';
import Trip from './models/Trip.js';
import MaintenanceLog from './models/MaintenanceLog.js';
import FuelLog from './models/FuelLog.js';
import UserRequest from './models/UserRequest.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Root endpoint - Health check
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'FleetFlow API Server',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth/*',
      vehicles: '/api/vehicles',
      drivers: '/api/drivers',
      trips: '/api/trips',
      maintenance: '/api/maintenance',
      fuel: '/api/fuel',
      requests: '/api/requests',
      seed: '/api/seed'
    }
  });
});

// Auth Middleware
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ error: 'User not found' });
    }
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// ============== AUTH ROUTES ==============

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, name, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ 
        error: existingUser.email === email ? 'Email already exists' : 'Username already exists' 
      });
    }

    // Create user
    const user = new User({ username, email, password, name, role });
    await user.save();

    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get current user
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  res.json({
    id: req.user._id,
    username: req.user.username,
    email: req.user.email,
    name: req.user.name,
    role: req.user.role,
    createdAt: req.user.createdAt,
  });
});

// ============== VEHICLE ROUTES ==============

app.get('/api/vehicles', authMiddleware, async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/vehicles', authMiddleware, async (req, res) => {
  try {
    const vehicle = new Vehicle(req.body);
    await vehicle.save();
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/vehicles/:id', authMiddleware, async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/vehicles/:id', authMiddleware, async (req, res) => {
  try {
    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ message: 'Vehicle deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============== DRIVER ROUTES ==============

app.get('/api/drivers', authMiddleware, async (req, res) => {
  try {
    const drivers = await Driver.find().sort({ createdAt: -1 });
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/drivers', authMiddleware, async (req, res) => {
  try {
    const driver = new Driver(req.body);
    await driver.save();
    res.status(201).json(driver);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/drivers/:id', authMiddleware, async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(driver);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============== TRIP ROUTES ==============

app.get('/api/trips', authMiddleware, async (req, res) => {
  try {
    const trips = await Trip.find()
      .populate('vehicleId')
      .populate('driverId')
      .sort({ createdAt: -1 });
    res.json(trips);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/trips', authMiddleware, async (req, res) => {
  try {
    // Validate capacity
    const vehicle = await Vehicle.findById(req.body.vehicleId);
    if (vehicle && req.body.cargoWeight > vehicle.maxCapacity) {
      return res.status(400).json({ 
        error: `Cargo weight (${req.body.cargoWeight}kg) exceeds vehicle capacity (${vehicle.maxCapacity}kg)` 
      });
    }

    // Validate driver license
    const driver = await Driver.findById(req.body.driverId);
    if (driver && new Date(driver.licenseExpiry) < new Date()) {
      return res.status(400).json({ error: "Driver's license has expired" });
    }

    const trip = new Trip(req.body);
    await trip.save();

    // Update vehicle and driver status if dispatched
    if (req.body.status === 'Dispatched') {
      await Vehicle.findByIdAndUpdate(req.body.vehicleId, { status: 'On Trip' });
      await Driver.findByIdAndUpdate(req.body.driverId, { status: 'On Duty' });
    }

    res.status(201).json(trip);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/trips/:id', authMiddleware, async (req, res) => {
  try {
    const oldTrip = await Trip.findById(req.params.id);
    const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true });

    // Update statuses based on trip status change
    if (req.body.status === 'Completed') {
      await Vehicle.findByIdAndUpdate(oldTrip.vehicleId, { status: 'Available' });
      await Driver.findByIdAndUpdate(oldTrip.driverId, { status: 'Available' });
      await Driver.findByIdAndUpdate(oldTrip.driverId, { $inc: { tripsCompleted: 1 } });
    } else if (req.body.status === 'Dispatched') {
      await Vehicle.findByIdAndUpdate(oldTrip.vehicleId, { status: 'On Trip' });
      await Driver.findByIdAndUpdate(oldTrip.driverId, { status: 'On Duty' });
    } else if (req.body.status === 'Cancelled') {
      await Vehicle.findByIdAndUpdate(oldTrip.vehicleId, { status: 'Available' });
      await Driver.findByIdAndUpdate(oldTrip.driverId, { status: 'Available' });
    }

    res.json(trip);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============== MAINTENANCE ROUTES ==============

app.get('/api/maintenance', authMiddleware, async (req, res) => {
  try {
    const logs = await MaintenanceLog.find().populate('vehicleId').sort({ date: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/maintenance', authMiddleware, async (req, res) => {
  try {
    const log = new MaintenanceLog(req.body);
    await log.save();

    // Update vehicle status if in progress
    if (req.body.status === 'In Progress' || req.body.status === 'Scheduled') {
      await Vehicle.findByIdAndUpdate(req.body.vehicleId, { status: 'In Shop' });
    }

    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/maintenance/:id', authMiddleware, async (req, res) => {
  try {
    const log = await MaintenanceLog.findByIdAndUpdate(req.params.id, req.body, { new: true });

    // Update vehicle status if completed
    if (req.body.status === 'Completed') {
      await Vehicle.findByIdAndUpdate(log.vehicleId, { status: 'Available' });
    }

    res.json(log);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============== FUEL ROUTES ==============

app.get('/api/fuel', authMiddleware, async (req, res) => {
  try {
    const logs = await FuelLog.find().populate('vehicleId').sort({ date: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/fuel', authMiddleware, async (req, res) => {
  try {
    const log = new FuelLog(req.body);
    await log.save();
    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============== REQUEST ROUTES ==============

app.get('/api/requests', authMiddleware, async (req, res) => {
  try {
    let query = {};
    // Drivers can only see their own requests
    if (req.user.role === 'Driver' || req.user.role === 'Dispatcher') {
      query.userId = req.user._id;
    }
    const requests = await UserRequest.find(query).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/requests', authMiddleware, async (req, res) => {
  try {
    const request = new UserRequest({
      ...req.body,
      userId: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
    });
    await request.save();
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/requests/:id/respond', authMiddleware, async (req, res) => {
  try {
    // Only managers/admins can respond
    if (req.user.role !== 'Admin' && req.user.role !== 'Manager') {
      return res.status(403).json({ error: 'Not authorized to respond to requests' });
    }

    const request = await UserRequest.findByIdAndUpdate(
      req.params.id,
      {
        status: req.body.status,
        response: req.body.response,
        respondedBy: req.user.name,
        respondedAt: new Date(),
      },
      { new: true }
    );
    res.json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============== SEED DATA ==============

app.post('/api/seed', async (req, res) => {
  try {
    // Create admin user if doesn't exist
    const adminExists = await User.findOne({ username: 'admin' });
    if (!adminExists) {
      await User.create({
        username: 'admin',
        email: 'admin@fleetflow.com',
        password: 'admin123',
        name: 'System Admin',
        role: 'Admin',
      });
    }

    // Create sample vehicles
    const vehicleCount = await Vehicle.countDocuments();
    if (vehicleCount === 0) {
      await Vehicle.insertMany([
        { name: 'Tata Prima', model: '4928.S', licensePlate: 'MH-01-AB-1234', type: 'Truck', maxCapacity: 28000, odometer: 45230, status: 'Available', region: 'West' },
        { name: 'Ashok Leyland', model: '3520', licensePlate: 'MH-02-CD-5678', type: 'Truck', maxCapacity: 20000, odometer: 67890, status: 'On Trip', region: 'North' },
        { name: 'Mahindra Bolero', model: 'Pickup', licensePlate: 'MH-03-EF-9012', type: 'Van', maxCapacity: 1500, odometer: 23456, status: 'Available', region: 'South' },
        { name: 'Bajaj RE', model: 'Cargo', licensePlate: 'MH-04-GH-3456', type: 'Bike', maxCapacity: 500, odometer: 12345, status: 'Available', region: 'East' },
      ]);
    }

    // Create sample drivers
    const driverCount = await Driver.countDocuments();
    if (driverCount === 0) {
      await Driver.insertMany([
        { name: 'Rajesh Kumar', licenseNumber: 'MH-0120230012345', licenseExpiry: '2028-12-31', category: 'Heavy Vehicle', status: 'Available', safetyScore: 95, tripsCompleted: 234, phone: '+91-9876543210' },
        { name: 'Amit Singh', licenseNumber: 'MH-0220230054321', licenseExpiry: '2028-06-30', category: 'Heavy Vehicle', status: 'On Duty', safetyScore: 88, tripsCompleted: 156, phone: '+91-9876543211' },
        { name: 'Priya Sharma', licenseNumber: 'MH-0320230098765', licenseExpiry: '2028-09-15', category: 'Light Vehicle', status: 'Available', safetyScore: 92, tripsCompleted: 89, phone: '+91-9876543212' },
      ]);
    } else {
      // Update existing drivers with valid license expiry dates
      await Driver.updateMany(
        { licenseExpiry: { $lt: new Date() } },
        { $set: { licenseExpiry: '2028-12-31' } }
      );
    }

    res.json({ message: 'Seed data created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
