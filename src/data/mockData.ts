import { Vehicle, Driver, Trip, MaintenanceLog, FuelLog } from "@/types/fleet";

// Mock Vehicles
export const mockVehicles: Vehicle[] = [
  { id: "v1", name: "Truck Alpha", model: "Volvo FH16", licensePlate: "MH-01-AB-1234", type: "Truck", maxCapacity: 5000, odometer: 124500, status: "Available", region: "North" },
  { id: "v2", name: "Van-05", model: "Ford Transit", licensePlate: "MH-02-CD-5678", type: "Van", maxCapacity: 500, odometer: 67200, status: "On Trip", region: "East" },
  { id: "v3", name: "Bike Express", model: "Honda CB350", licensePlate: "MH-03-EF-9012", type: "Bike", maxCapacity: 20, odometer: 15800, status: "Available", region: "South" },
  { id: "v4", name: "Truck Bravo", model: "Tata Prima", licensePlate: "MH-04-GH-3456", type: "Truck", maxCapacity: 8000, odometer: 230100, status: "In Shop", region: "West" },
  { id: "v5", name: "Van-12", model: "Mahindra Supro", licensePlate: "MH-05-IJ-7890", type: "Van", maxCapacity: 750, odometer: 45300, status: "Available", region: "North" },
  { id: "v6", name: "Truck Charlie", model: "Ashok Leyland", licensePlate: "MH-06-KL-2345", type: "Truck", maxCapacity: 10000, odometer: 312400, status: "Retired", region: "East" },
];

// Mock Drivers
export const mockDrivers: Driver[] = [
  { id: "d1", name: "Alex Kumar", licenseNumber: "DL-0420110001234", licenseExpiry: "2028-08-15", category: "Truck", status: "Available", safetyScore: 92, tripsCompleted: 145, phone: "+91-9876543210" },
  { id: "d2", name: "Priya Sharma", licenseNumber: "DL-0420110005678", licenseExpiry: "2028-03-20", category: "Van", status: "On Duty", safetyScore: 88, tripsCompleted: 98, phone: "+91-9876543211" },
  { id: "d3", name: "Raj Patel", licenseNumber: "DL-0420110009012", licenseExpiry: "2028-11-30", category: "Truck", status: "Available", safetyScore: 75, tripsCompleted: 210, phone: "+91-9876543212" },
  { id: "d4", name: "Sneha Reddy", licenseNumber: "DL-0420110003456", licenseExpiry: "2027-01-10", category: "Van", status: "Suspended", safetyScore: 45, tripsCompleted: 32, phone: "+91-9876543213" },
  { id: "d5", name: "Vikram Singh", licenseNumber: "DL-0420110007890", licenseExpiry: "2028-05-25", category: "Bike", status: "Off Duty", safetyScore: 95, tripsCompleted: 320, phone: "+91-9876543214" },
];

// Mock Trips
export const mockTrips: Trip[] = [
  { id: "t1", vehicleId: "v2", driverId: "d2", origin: "Mumbai Warehouse", destination: "Pune Hub", cargoWeight: 420, status: "Dispatched", createdAt: "2026-02-20T08:00:00", startOdometer: 67000 },
  { id: "t2", vehicleId: "v1", driverId: "d1", origin: "Delhi Depot", destination: "Jaipur Center", cargoWeight: 4200, status: "Completed", createdAt: "2026-02-19T06:30:00", startOdometer: 124000, endOdometer: 124500, completedAt: "2026-02-19T14:00:00" },
  { id: "t3", vehicleId: "v5", driverId: "d3", origin: "Chennai Port", destination: "Bangalore Store", cargoWeight: 600, status: "Draft", createdAt: "2026-02-21T10:00:00" },
  { id: "t4", vehicleId: "v3", driverId: "d5", origin: "Local Depot", destination: "City Center", cargoWeight: 15, status: "Completed", createdAt: "2026-02-18T09:00:00", startOdometer: 15600, endOdometer: 15800, completedAt: "2026-02-18T11:30:00" },
];

// Mock Maintenance Logs
export const mockMaintenanceLogs: MaintenanceLog[] = [
  { id: "m1", vehicleId: "v4", type: "Engine Repair", description: "Turbo charger replacement", cost: 45000, date: "2026-02-18", status: "In Progress" },
  { id: "m2", vehicleId: "v1", type: "Oil Change", description: "Routine oil and filter change", cost: 3500, date: "2026-02-15", status: "Completed" },
  { id: "m3", vehicleId: "v2", type: "Tire Replacement", description: "All 4 tires replaced", cost: 28000, date: "2026-02-10", status: "Completed" },
  { id: "m4", vehicleId: "v5", type: "Brake Inspection", description: "Brake pad and disc check", cost: 1200, date: "2026-02-20", status: "Scheduled" },
];

// Mock Fuel Logs
export const mockFuelLogs: FuelLog[] = [
  { id: "f1", vehicleId: "v1", tripId: "t2", liters: 120, cost: 12000, date: "2026-02-19", odometer: 124500 },
  { id: "f2", vehicleId: "v2", tripId: "t1", liters: 45, cost: 4500, date: "2026-02-20", odometer: 67200 },
  { id: "f3", vehicleId: "v3", tripId: "t4", liters: 5, cost: 525, date: "2026-02-18", odometer: 15800 },
  { id: "f4", vehicleId: "v5", tripId: undefined, liters: 35, cost: 3500, date: "2026-02-17", odometer: 45100 },
];
