import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { Vehicle, Driver, Trip, MaintenanceLog, FuelLog, User, UserRequest, RequestType } from "@/types/fleet";
import { mockVehicles, mockDrivers, mockTrips, mockMaintenanceLogs, mockFuelLogs } from "@/data/mockData";
import { 
  authAPI, vehiclesAPI, driversAPI, tripsAPI, maintenanceAPI, fuelAPI, requestsAPI,
  setToken, removeToken, hasToken 
} from "@/lib/api";

interface SignupData {
  name: string;
  username: string;
  email: string;
  password: string;
  role: "Manager" | "Dispatcher" | "Driver";
}

interface SignupResult {
  success: boolean;
  message: string;
}

interface FleetContextType {
  // Auth
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  signup: (data: SignupData) => Promise<SignupResult>;
  logout: () => void;

  // Vehicles
  vehicles: Vehicle[];
  addVehicle: (v: Omit<Vehicle, "id">) => Promise<void>;
  updateVehicle: (id: string, v: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;

  // Drivers
  drivers: Driver[];
  addDriver: (d: Omit<Driver, "id">) => Promise<void>;
  updateDriver: (id: string, d: Partial<Driver>) => Promise<void>;

  // Trips
  trips: Trip[];
  addTrip: (t: Omit<Trip, "id">) => Promise<string | null>;
  updateTrip: (id: string, t: Partial<Trip>) => Promise<void>;

  // Maintenance
  maintenanceLogs: MaintenanceLog[];
  addMaintenanceLog: (m: Omit<MaintenanceLog, "id">) => Promise<void>;
  updateMaintenanceLog: (id: string, m: Partial<MaintenanceLog>) => Promise<void>;

  // Fuel
  fuelLogs: FuelLog[];
  addFuelLog: (f: Omit<FuelLog, "id">) => Promise<void>;

  // Requests
  requests: UserRequest[];
  addRequest: (type: RequestType, title: string, description: string) => Promise<void>;
  respondToRequest: (id: string, status: "Approved" | "Rejected", response: string) => Promise<void>;
  
  // Role-based helpers
  canAccess: (feature: string) => boolean;
  getMyTrips: () => Trip[];
  
  // Data refresh
  refreshData: () => Promise<void>;
}

const FleetContext = createContext<FleetContextType | null>(null);

// Check if API is available
const USE_API = true; // Set to false to use mock data

const initialUsers: { username: string; password: string; user: User }[] = [
  { 
    username: "admin", 
    password: "admin123", 
    user: { id: "u1", username: "admin", email: "admin@fleetflow.com", name: "System Admin", role: "Admin", createdAt: "2024-01-01" } 
  },
  { 
    username: "john.manager", 
    password: "john@123", 
    user: { id: "u2", username: "john.manager", email: "john@fleetflow.com", name: "John Smith", role: "Manager", createdAt: "2024-01-15" } 
  },
  { 
    username: "sarah.dispatch", 
    password: "sarah@123", 
    user: { id: "u3", username: "sarah.dispatch", email: "sarah@fleetflow.com", name: "Sarah Johnson", role: "Dispatcher", createdAt: "2024-02-01" } 
  },
  { 
    username: "mike.driver", 
    password: "mike@123", 
    user: { id: "u4", username: "mike.driver", email: "mike@fleetflow.com", name: "Mike Wilson", role: "Driver", createdAt: "2024-02-15" } 
  },
  { 
    username: "emma.dispatch", 
    password: "emma@123", 
    user: { id: "u5", username: "emma.dispatch", email: "emma@fleetflow.com", name: "Emma Davis", role: "Dispatcher", createdAt: "2024-03-01" } 
  },
];

export function FleetProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState(initialUsers);
  const [vehicles, setVehicles] = useState<Vehicle[]>(mockVehicles);
  const [drivers, setDrivers] = useState<Driver[]>(mockDrivers);
  const [trips, setTrips] = useState<Trip[]>(mockTrips);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>(mockMaintenanceLogs);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>(mockFuelLogs);
  const [requests, setRequests] = useState<UserRequest[]>([]);
  const [apiAvailable, setApiAvailable] = useState(false);

  // Check if user is logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (hasToken()) {
        try {
          const userData = await authAPI.getMe();
          setUser({
            id: userData.id,
            username: userData.username,
            email: userData.email,
            name: userData.name,
            role: userData.role,
            createdAt: userData.createdAt,
          });
          setApiAvailable(true);
          await refreshData();
        } catch (error) {
          console.log('API not available, using local mode');
          removeToken();
          setApiAvailable(false);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  // Refresh all data from API
  const refreshData = async () => {
    if (!apiAvailable && !hasToken()) return;
    
    try {
      const [vehiclesData, driversData, tripsData, maintenanceData, fuelData, requestsData] = await Promise.all([
        vehiclesAPI.getAll(),
        driversAPI.getAll(),
        tripsAPI.getAll(),
        maintenanceAPI.getAll(),
        fuelAPI.getAll(),
        requestsAPI.getAll(),
      ]);
      
      // Transform MongoDB _id to id for frontend compatibility
      setVehicles(vehiclesData.map((v: any) => ({ ...v, id: v._id || v.id })));
      setDrivers(driversData.map((d: any) => ({ ...d, id: d._id || d.id })));
      setTrips(tripsData.map((t: any) => ({ 
        ...t, 
        id: t._id || t.id,
        vehicleId: t.vehicleId?._id || t.vehicleId,
        driverId: t.driverId?._id || t.driverId,
      })));
      setMaintenanceLogs(maintenanceData.map((m: any) => ({ ...m, id: m._id || m.id, vehicleId: m.vehicleId?._id || m.vehicleId })));
      setFuelLogs(fuelData.map((f: any) => ({ ...f, id: f._id || f.id, vehicleId: f.vehicleId?._id || f.vehicleId })));
      setRequests(requestsData.map((r: any) => ({ ...r, id: r._id || r.id })));
    } catch (error) {
      console.error('Failed to refresh data:', error);
    }
  };

  // Login - try API first, fall back to local
  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const response = await authAPI.login(username, password);
      setToken(response.token);
      setUser({
        id: response.user.id,
        username: response.user.username,
        email: response.user.email,
        name: response.user.name,
        role: response.user.role,
        createdAt: response.user.createdAt,
      });
      setApiAvailable(true);
      await refreshData();
      return true;
    } catch (error) {
      // Fallback to local authentication
      console.log('API login failed, trying local:', error);
      const found = users.find(u => u.username === username && u.password === password);
      if (found) { 
        setUser(found.user); 
        setApiAvailable(false);
        return true; 
      }
      return false;
    }
  };

  // Signup - try API first, fall back to local
  const signup = async (data: SignupData): Promise<SignupResult> => {
    try {
      const response = await authAPI.register({
        username: data.username,
        email: data.email,
        password: data.password,
        name: data.name,
        role: data.role,
      });
      return { success: true, message: "Account created successfully" };
    } catch (error: any) {
      // Fallback to local
      if (users.some(u => u.username === data.username)) {
        return { success: false, message: "Username already exists" };
      }
      if (users.some(u => u.user.email === data.email)) {
        return { success: false, message: "Email already exists" };
      }
      
      const newUser: User = {
        id: `u${Date.now()}`,
        username: data.username,
        email: data.email,
        name: data.name,
        role: data.role,
        createdAt: new Date().toISOString().split('T')[0],
      };
      
      setUsers(prev => [...prev, { username: data.username, password: data.password, user: newUser }]);
      return { success: true, message: "Account created successfully (local mode)" };
    }
  };

  const logout = () => {
    setUser(null);
    removeToken();
    setApiAvailable(false);
    // Reset to mock data
    setVehicles(mockVehicles);
    setDrivers(mockDrivers);
    setTrips(mockTrips);
    setMaintenanceLogs(mockMaintenanceLogs);
    setFuelLogs(mockFuelLogs);
    setRequests([]);
  };

  const genId = () => Math.random().toString(36).substr(2, 9);

  // Vehicle operations
  const addVehicle = async (v: Omit<Vehicle, "id">) => {
    if (apiAvailable) {
      try {
        const newVehicle = await vehiclesAPI.create(v);
        setVehicles(prev => [...prev, { ...newVehicle, id: newVehicle._id || newVehicle.id }]);
        return;
      } catch (error) {
        console.error('API error:', error);
      }
    }
    setVehicles(prev => [...prev, { ...v, id: genId() }]);
  };

  const updateVehicle = async (id: string, v: Partial<Vehicle>) => {
    if (apiAvailable) {
      try {
        await vehiclesAPI.update(id, v);
      } catch (error) {
        console.error('API error:', error);
      }
    }
    setVehicles(prev => prev.map(x => x.id === id ? { ...x, ...v } : x));
  };

  const deleteVehicle = async (id: string) => {
    if (apiAvailable) {
      try {
        await vehiclesAPI.delete(id);
      } catch (error) {
        console.error('API error:', error);
      }
    }
    setVehicles(prev => prev.filter(x => x.id !== id));
  };

  // Driver operations
  const addDriver = async (d: Omit<Driver, "id">) => {
    if (apiAvailable) {
      try {
        const newDriver = await driversAPI.create(d);
        setDrivers(prev => [...prev, { ...newDriver, id: newDriver._id || newDriver.id }]);
        return;
      } catch (error) {
        console.error('API error:', error);
      }
    }
    setDrivers(prev => [...prev, { ...d, id: genId() }]);
  };

  const updateDriver = async (id: string, d: Partial<Driver>) => {
    if (apiAvailable) {
      try {
        await driversAPI.update(id, d);
      } catch (error) {
        console.error('API error:', error);
      }
    }
    setDrivers(prev => prev.map(x => x.id === id ? { ...x, ...d } : x));
  };

  // Trip operations
  const addTrip = async (t: Omit<Trip, "id">): Promise<string | null> => {
    const vehicle = vehicles.find(v => v.id === t.vehicleId);
    if (vehicle && t.cargoWeight > vehicle.maxCapacity) {
      return `Cargo weight (${t.cargoWeight}kg) exceeds vehicle capacity (${vehicle.maxCapacity}kg)`;
    }
    
    const driver = drivers.find(d => d.id === t.driverId);
    if (driver && new Date(driver.licenseExpiry) < new Date()) {
      return `Driver's license has expired`;
    }

    if (apiAvailable) {
      try {
        const newTrip = await tripsAPI.create(t);
        setTrips(prev => [...prev, { ...newTrip, id: newTrip._id || newTrip.id }]);
        if (t.status === "Dispatched") {
          await updateVehicle(t.vehicleId, { status: "On Trip" });
          await updateDriver(t.driverId, { status: "On Duty" });
        }
        return null;
      } catch (error: any) {
        return error.message || 'Failed to create trip';
      }
    }
    
    const newTrip = { ...t, id: genId() };
    setTrips(prev => [...prev, newTrip]);
    
    if (t.status === "Dispatched") {
      await updateVehicle(t.vehicleId, { status: "On Trip" });
      await updateDriver(t.driverId, { status: "On Duty" });
    }
    return null;
  };

  const updateTrip = async (id: string, t: Partial<Trip>) => {
    const trip = trips.find(x => x.id === id);
    
    if (apiAvailable) {
      try {
        await tripsAPI.update(id, t);
      } catch (error) {
        console.error('API error:', error);
      }
    }
    
    setTrips(prev => prev.map(x => {
      if (x.id !== id) return x;
      return { ...x, ...t };
    }));

    if (trip) {
      if (t.status === "Completed") {
        await updateVehicle(trip.vehicleId, { status: "Available" });
        await updateDriver(trip.driverId, { status: "Available" });
      }
      if (t.status === "Dispatched") {
        await updateVehicle(trip.vehicleId, { status: "On Trip" });
        await updateDriver(trip.driverId, { status: "On Duty" });
      }
    }
  };

  // Maintenance operations
  const addMaintenanceLog = async (m: Omit<MaintenanceLog, "id">) => {
    if (apiAvailable) {
      try {
        const newLog = await maintenanceAPI.create(m);
        setMaintenanceLogs(prev => [...prev, { ...newLog, id: newLog._id || newLog.id }]);
        if (m.status === "In Progress" || m.status === "Scheduled") {
          await updateVehicle(m.vehicleId, { status: "In Shop" });
        }
        return;
      } catch (error) {
        console.error('API error:', error);
      }
    }
    
    setMaintenanceLogs(prev => [...prev, { ...m, id: genId() }]);
    if (m.status === "In Progress" || m.status === "Scheduled") {
      await updateVehicle(m.vehicleId, { status: "In Shop" });
    }
  };

  const updateMaintenanceLog = async (id: string, m: Partial<MaintenanceLog>) => {
    const log = maintenanceLogs.find(x => x.id === id);
    
    if (apiAvailable) {
      try {
        await maintenanceAPI.update(id, m);
      } catch (error) {
        console.error('API error:', error);
      }
    }
    
    setMaintenanceLogs(prev => prev.map(x => {
      if (x.id !== id) return x;
      return { ...x, ...m };
    }));

    if (log && m.status === "Completed") {
      await updateVehicle(log.vehicleId, { status: "Available" });
    }
  };

  // Fuel operations
  const addFuelLog = async (f: Omit<FuelLog, "id">) => {
    if (apiAvailable) {
      try {
        const newLog = await fuelAPI.create(f);
        setFuelLogs(prev => [...prev, { ...newLog, id: newLog._id || newLog.id }]);
        return;
      } catch (error) {
        console.error('API error:', error);
      }
    }
    setFuelLogs(prev => [...prev, { ...f, id: genId() }]);
  };

  // Request operations
  const addRequest = async (type: RequestType, title: string, description: string) => {
    if (!user) return;
    
    if (apiAvailable) {
      try {
        const newRequest = await requestsAPI.create({ type, title, description });
        setRequests(prev => [...prev, { ...newRequest, id: newRequest._id || newRequest.id }]);
        return;
      } catch (error) {
        console.error('API error:', error);
      }
    }
    
    const newRequest: UserRequest = {
      id: `req${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      type,
      title,
      description,
      status: "Pending",
      createdAt: new Date().toISOString().split('T')[0],
    };
    setRequests(prev => [...prev, newRequest]);
  };

  const respondToRequest = async (id: string, status: "Approved" | "Rejected", response: string) => {
    if (!user) return;
    
    if (apiAvailable) {
      try {
        await requestsAPI.respond(id, { status, response });
      } catch (error) {
        console.error('API error:', error);
      }
    }
    
    setRequests(prev => prev.map(req => 
      req.id === id 
        ? { 
            ...req, 
            status, 
            response, 
            respondedAt: new Date().toISOString().split('T')[0],
            respondedBy: user.name,
          } 
        : req
    ));
  };

  // Role-based access control
  const rolePermissions: Record<string, string[]> = {
    Admin: ["dashboard", "vehicles", "drivers", "trips", "maintenance", "fuel", "analytics", "requests"],
    Manager: ["dashboard", "vehicles", "drivers", "trips", "maintenance", "fuel", "analytics", "requests"],
    Dispatcher: ["dashboard", "vehicles", "drivers", "trips"],
    Driver: ["dashboard", "my-trips", "my-requests"],
  };

  const canAccess = (feature: string): boolean => {
    if (!user) return false;
    return rolePermissions[user.role]?.includes(feature) ?? false;
  };

  const getMyTrips = (): Trip[] => {
    if (!user) return [];
    if (user.role === "Driver") {
      // Get trips assigned by username OR by driver profile
      const driver = drivers.find(d => d.name === user.name);
      return trips.filter(t => {
        // Check if trip is assigned to this user by username
        if (t.assignedUserName && t.assignedUserName.toLowerCase() === user.username.toLowerCase()) {
          return true;
        }
        // Check if trip is assigned to this user's driver profile
        if (driver && t.driverId === driver.id) {
          return true;
        }
        return false;
      });
    }
    return trips;
  };

  return (
    <FleetContext.Provider value={{
      user, loading, login, signup, logout,
      vehicles, addVehicle, updateVehicle, deleteVehicle,
      drivers, addDriver, updateDriver,
      trips, addTrip, updateTrip,
      maintenanceLogs, addMaintenanceLog, updateMaintenanceLog,
      fuelLogs, addFuelLog,
      requests, addRequest, respondToRequest,
      canAccess, getMyTrips, refreshData,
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
