export type VehicleType = "Truck" | "Van" | "Bike";
export type VehicleStatus = "Available" | "On Trip" | "In Shop" | "Retired";
export type DriverStatus = "Available" | "On Duty" | "Off Duty" | "Suspended";
export type TripStatus = "Draft" | "Dispatched" | "Completed" | "Cancelled";
export type MaintenanceStatus = "Scheduled" | "In Progress" | "Completed";

export interface Vehicle {
  id: string;
  name: string;
  model: string;
  licensePlate: string;
  type: VehicleType;
  maxCapacity: number;
  odometer: number;
  status: VehicleStatus;
  region: string;
}

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  licenseExpiry: string;
  category: string;
  status: DriverStatus;
  safetyScore: number;
  tripsCompleted: number;
  phone: string;
}

export interface Trip {
  id: string;
  vehicleId: string;
  driverId: string;
  assignedUserId?: string; // User ID of the assigned driver (from User accounts)
  assignedUserName?: string; // Display name of assigned user
  origin: string;
  destination: string;
  cargoWeight: number;
  status: TripStatus;
  createdAt: string;
  startOdometer?: number;
  endOdometer?: number;
  completedAt?: string;
}

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  type: string;
  description: string;
  cost: number;
  date: string;
  status: MaintenanceStatus;
}

export interface FuelLog {
  id: string;
  vehicleId: string;
  tripId?: string;
  liters: number;
  cost: number;
  date: string;
  odometer: number;
}

export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  role: "Manager" | "Dispatcher" | "Driver" | "Admin";
  avatar?: string;
  createdAt: string;
  driverId?: string; // Link to driver profile for Driver role users
}

export type RequestStatus = "Pending" | "Approved" | "Rejected";
export type RequestType = "Leave" | "Vehicle Change" | "Route Change" | "Maintenance" | "Trip Assignment" | "Other";

export interface UserRequest {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  type: RequestType;
  title: string;
  description: string;
  status: RequestStatus;
  createdAt: string;
  respondedAt?: string;
  respondedBy?: string;
  response?: string;
}
