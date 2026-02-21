import React, { createContext, useContext, useState, ReactNode } from "react";
import { Vehicle, Driver, Trip, MaintenanceLog, FuelLog, User } from "@/types/fleet";
import { mockVehicles, mockDrivers, mockTrips, mockMaintenanceLogs, mockFuelLogs } from "@/data/mockData";

interface FleetContextType {
  // Auth
  user: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  // Vehicles
  vehicles: Vehicle[];
  addVehicle: (v: Omit<Vehicle, "id">) => void;
  updateVehicle: (id: string, v: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;

  // Drivers
  drivers: Driver[];
  addDriver: (d: Omit<Driver, "id">) => void;
  updateDriver: (id: string, d: Partial<Driver>) => void;

  // Trips
  trips: Trip[];
  addTrip: (t: Omit<Trip, "id">) => string | null;
  updateTrip: (id: string, t: Partial<Trip>) => void;

  // Maintenance
  maintenanceLogs: MaintenanceLog[];
  addMaintenanceLog: (m: Omit<MaintenanceLog, "id">) => void;
  updateMaintenanceLog: (id: string, m: Partial<MaintenanceLog>) => void;

  // Fuel
  fuelLogs: FuelLog[];
  addFuelLog: (f: Omit<FuelLog, "id">) => void;
}

const FleetContext = createContext<FleetContextType | null>(null);

const mockUsers: { email: string; password: string; user: User }[] = [
  { email: "manager@fleetflow.com", password: "admin123", user: { id: "u1", email: "manager@fleetflow.com", name: "Fleet Manager", role: "Manager" } },
  { email: "dispatcher@fleetflow.com", password: "admin123", user: { id: "u2", email: "dispatcher@fleetflow.com", name: "Dispatch Lead", role: "Dispatcher" } },
];

export function FleetProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>(mockVehicles);
  const [drivers, setDrivers] = useState<Driver[]>(mockDrivers);
  const [trips, setTrips] = useState<Trip[]>(mockTrips);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>(mockMaintenanceLogs);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>(mockFuelLogs);

  const login = (email: string, password: string): boolean => {
    const found = mockUsers.find(u => u.email === email && u.password === password);
    if (found) { setUser(found.user); return true; }
    return false;
  };

  const logout = () => setUser(null);

  const genId = () => Math.random().toString(36).substr(2, 9);

  const addVehicle = (v: Omit<Vehicle, "id">) => setVehicles(prev => [...prev, { ...v, id: genId() }]);
  const updateVehicle = (id: string, v: Partial<Vehicle>) => setVehicles(prev => prev.map(x => x.id === id ? { ...x, ...v } : x));
  const deleteVehicle = (id: string) => setVehicles(prev => prev.filter(x => x.id !== id));

  const addDriver = (d: Omit<Driver, "id">) => setDrivers(prev => [...prev, { ...d, id: genId() }]);
  const updateDriver = (id: string, d: Partial<Driver>) => setDrivers(prev => prev.map(x => x.id === id ? { ...x, ...d } : x));

  const addTrip = (t: Omit<Trip, "id">): string | null => {
    const vehicle = vehicles.find(v => v.id === t.vehicleId);
    if (vehicle && t.cargoWeight > vehicle.maxCapacity) return `Cargo weight (${t.cargoWeight}kg) exceeds vehicle capacity (${vehicle.maxCapacity}kg)`;
    
    const driver = drivers.find(d => d.id === t.driverId);
    if (driver && new Date(driver.licenseExpiry) < new Date()) return `Driver's license has expired`;
    
    const newTrip = { ...t, id: genId() };
    setTrips(prev => [...prev, newTrip]);
    
    if (t.status === "Dispatched") {
      updateVehicle(t.vehicleId, { status: "On Trip" });
      updateDriver(t.driverId, { status: "On Duty" });
    }
    return null;
  };

  const updateTrip = (id: string, t: Partial<Trip>) => {
    setTrips(prev => prev.map(x => {
      if (x.id !== id) return x;
      const updated = { ...x, ...t };
      if (t.status === "Completed") {
        updateVehicle(x.vehicleId, { status: "Available" });
        updateDriver(x.driverId, { status: "Available" });
      }
      if (t.status === "Dispatched") {
        updateVehicle(x.vehicleId, { status: "On Trip" });
        updateDriver(x.driverId, { status: "On Duty" });
      }
      return updated;
    }));
  };

  const addMaintenanceLog = (m: Omit<MaintenanceLog, "id">) => {
    setMaintenanceLogs(prev => [...prev, { ...m, id: genId() }]);
    if (m.status === "In Progress" || m.status === "Scheduled") {
      updateVehicle(m.vehicleId, { status: "In Shop" });
    }
  };

  const updateMaintenanceLog = (id: string, m: Partial<MaintenanceLog>) => {
    setMaintenanceLogs(prev => prev.map(x => {
      if (x.id !== id) return x;
      const updated = { ...x, ...m };
      if (m.status === "Completed") {
        updateVehicle(x.vehicleId, { status: "Available" });
      }
      return updated;
    }));
  };

  const addFuelLog = (f: Omit<FuelLog, "id">) => setFuelLogs(prev => [...prev, { ...f, id: genId() }]);

  return (
    <FleetContext.Provider value={{
      user, login, logout,
      vehicles, addVehicle, updateVehicle, deleteVehicle,
      drivers, addDriver, updateDriver,
      trips, addTrip, updateTrip,
      maintenanceLogs, addMaintenanceLog, updateMaintenanceLog,
      fuelLogs, addFuelLog,
    }}>
      {children}
    </FleetContext.Provider>
  );
}

export function useFleet() {
  const ctx = useContext(FleetContext);
  if (!ctx) throw new Error("useFleet must be used within FleetProvider");
  return ctx;
}
