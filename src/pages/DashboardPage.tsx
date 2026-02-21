import { useFleet } from "@/context/FleetContext";
import { KpiCard, PageHeader } from "@/components/FleetUI";
import { StatusPill } from "@/components/FleetUI";
import { getStatusColor, formatNumber } from "@/lib/fleet-utils";
import { Truck, AlertTriangle, Activity, Package, Clock, TrendingUp, MessageSquare, Route } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { user, vehicles, drivers, trips, maintenanceLogs, requests, getMyTrips } = useFleet();

  const isDriver = user?.role === "Driver";
  const isManager = user?.role === "Admin" || user?.role === "Manager";
  
  // Get trips based on role
  const myTrips = getMyTrips();
  const activeFleet = vehicles.filter(v => v.status === "On Trip").length;
  const inShop = vehicles.filter(v => v.status === "In Shop").length;
  const available = vehicles.filter(v => v.status === "Available").length;
  const utilizationRate = vehicles.length > 0 ? Math.round((activeFleet / vehicles.filter(v => v.status !== "Retired").length) * 100) : 0;
  const pendingTrips = trips.filter(t => t.status === "Draft").length;
  const pendingRequests = requests.filter(r => r.status === "Pending").length;
  const myPendingRequests = requests.filter(r => r.userId === user?.id && r.status === "Pending").length;

  const recentTrips = [...myTrips].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  // Driver Dashboard
  if (isDriver) {
    const myActiveTrips = myTrips.filter(t => t.status === "Dispatched");
    const myCompletedTrips = myTrips.filter(t => t.status === "Completed");
    const myDraftTrips = myTrips.filter(t => t.status === "Draft");
    const totalCargoDelivered = myCompletedTrips.reduce((sum, t) => sum + t.cargoWeight, 0);
    
    // Get the current active trip (if any)
    const currentTrip = myActiveTrips[0];
    const currentVehicle = currentTrip ? vehicles.find(v => v.id === currentTrip.vehicleId) : null;
    
    // Get my requests
    const myRequests = requests.filter(r => r.userId === user?.id);
    const recentRequests = myRequests.slice(0, 3);
    
    return (
      <div className="space-y-6">
        <PageHeader title={`Welcome back, ${user?.name?.split(' ')[0]}!`} description="Your personal driver dashboard" />

        {/* Current Active Trip Card - Prominent display */}
        {currentTrip ? (
          <div className="bg-gradient-to-r from-blue-500/10 to-primary/10 border border-primary/20 rounded-xl p-6 animate-fade-in">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-sm font-medium text-green-600">Active Trip</span>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-1">
                  {currentTrip.origin} → {currentTrip.destination}
                </h3>
                <p className="text-sm text-muted-foreground">
                  Vehicle: {currentVehicle?.name} • Cargo: {formatNumber(currentTrip.cargoWeight)}kg
                </p>
              </div>
              <div className="text-right">
                <StatusPill status={currentTrip.status} colorClass={getStatusColor(currentTrip.status)} />
                <p className="text-xs text-muted-foreground mt-2">
                  Started: {new Date(currentTrip.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl p-6 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-3">
              <Truck className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">No Active Trip</h3>
            <p className="text-sm text-muted-foreground">You don't have any trips in progress right now.</p>
          </div>
        )}

        {/* Driver Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard title="Active Trips" value={myActiveTrips.length} subtitle="In progress" icon={<Route className="w-5 h-5" />} color="blue" />
          <KpiCard title="Completed" value={myCompletedTrips.length} subtitle="Total delivered" icon={<Truck className="w-5 h-5" />} color="green" />
          <KpiCard title="Cargo Delivered" value={`${formatNumber(totalCargoDelivered)}kg`} subtitle="Total weight" icon={<Package className="w-5 h-5" />} color="amber" />
          <KpiCard title="Pending" value={myDraftTrips.length} subtitle="Awaiting dispatch" icon={<Clock className="w-5 h-5" />} color="red" />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming & Recent Trips */}
          <div className="bg-card border border-border rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Route className="w-4 h-4 text-primary" /> Trip History
              </h3>
              <Link to="/trips">
                <Button variant="ghost" size="sm" className="text-xs">See All →</Button>
              </Link>
            </div>
            <div className="space-y-2">
              {myTrips.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">No trips assigned yet</p>
              ) : (
                myTrips.slice(0, 4).map(t => {
                  const vehicle = vehicles.find(v => v.id === t.vehicleId);
                  return (
                    <div key={t.id} className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        t.status === "Completed" ? "bg-green-500/20" : 
                        t.status === "Dispatched" ? "bg-blue-500/20" : "bg-amber-500/20"
                      }`}>
                        <Truck className={`w-5 h-5 ${
                          t.status === "Completed" ? "text-green-500" : 
                          t.status === "Dispatched" ? "text-blue-500" : "text-amber-500"
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{t.origin} → {t.destination}</p>
                        <p className="text-xs text-muted-foreground">{vehicle?.name}</p>
                      </div>
                      <StatusPill status={t.status} colorClass={getStatusColor(t.status)} />
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* My Requests */}
          <div className="bg-card border border-border rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" /> My Requests
              </h3>
              <Link to="/requests">
                <Button variant="ghost" size="sm" className="text-xs">See All →</Button>
              </Link>
            </div>
            <div className="space-y-2">
              {recentRequests.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm text-muted-foreground mb-3">No requests submitted</p>
                  <Link to="/requests">
                    <Button size="sm">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Submit Request
                    </Button>
                  </Link>
                </div>
              ) : (
                recentRequests.map(req => (
                  <div key={req.id} className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      req.status === "Approved" ? "bg-green-500/20" : 
                      req.status === "Rejected" ? "bg-red-500/20" : "bg-amber-500/20"
                    }`}>
                      <MessageSquare className={`w-5 h-5 ${
                        req.status === "Approved" ? "text-green-500" : 
                        req.status === "Rejected" ? "text-red-500" : "text-amber-500"
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{req.title}</p>
                      <p className="text-xs text-muted-foreground">{req.type} • {req.createdAt}</p>
                    </div>
                    <StatusPill status={req.status} colorClass={getStatusColor(req.status)} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card border border-border rounded-xl p-5 animate-fade-in">
          <h3 className="text-sm font-semibold text-foreground mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-3">
            <Link to="/requests">
              <Button>
                <MessageSquare className="w-4 h-4 mr-2" />
                Submit Request
              </Button>
            </Link>
            <Link to="/trips">
              <Button variant="outline">
                <Route className="w-4 h-4 mr-2" />
                View All Trips
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Manager/Admin/Dispatcher Dashboard
  return (
    <div className="space-y-6">
      <PageHeader title="Command Center" description="High-level fleet oversight and key performance indicators" />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Active Fleet" value={activeFleet} subtitle={`${available} available`} icon={<Truck className="w-5 h-5" />} color="blue" />
        <KpiCard title="Maintenance Alerts" value={inShop} subtitle={`${maintenanceLogs.filter(m => m.status !== "Completed").length} pending`} icon={<AlertTriangle className="w-5 h-5" />} color="amber" />
        <KpiCard title="Utilization Rate" value={`${utilizationRate}%`} subtitle="Fleet assigned vs idle" icon={<Activity className="w-5 h-5" />} color="green" />
        <KpiCard title="Pending Cargo" value={pendingTrips} subtitle="Awaiting assignment" icon={<Package className="w-5 h-5" />} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fleet Status */}
        <div className="bg-card border border-border rounded-xl p-5 animate-fade-in">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Truck className="w-4 h-4 text-primary" /> Fleet Status
          </h3>
          <div className="space-y-3">
            {vehicles.map(v => (
              <div key={v.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground">
                    {v.type.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{v.name}</p>
                    <p className="text-xs text-muted-foreground">{v.licensePlate}</p>
                  </div>
                </div>
                <StatusPill status={v.status} colorClass={getStatusColor(v.status)} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Trips */}
        <div className="bg-card border border-border rounded-xl p-5 animate-fade-in">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" /> Recent Trips
          </h3>
          <div className="space-y-3">
            {recentTrips.map(t => {
              const vehicle = vehicles.find(v => v.id === t.vehicleId);
              const driver = drivers.find(d => d.id === t.driverId);
              return (
                <div key={t.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">{t.origin} → {t.destination}</p>
                    <p className="text-xs text-muted-foreground">{vehicle?.name} • {driver?.name} • {formatNumber(t.cargoWeight)}kg</p>
                  </div>
                  <StatusPill status={t.status} colorClass={getStatusColor(t.status)} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pending Requests (Managers Only) */}
      {isManager && pendingRequests > 0 && (
        <div className="bg-card border border-border rounded-xl p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-primary" /> Pending Requests
              <span className="ml-2 bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">
                {pendingRequests}
              </span>
            </h3>
            <Link to="/requests">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </div>
          <div className="space-y-3">
            {requests.filter(r => r.status === "Pending").slice(0, 3).map(r => (
              <div key={r.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-foreground">{r.title}</p>
                  <p className="text-xs text-muted-foreground">{r.userName} • {r.type} • {r.createdAt}</p>
                </div>
                <Link to="/requests">
                  <Button size="sm">Review</Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Driver Overview */}
      <div className="bg-card border border-border rounded-xl p-5 animate-fade-in">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" /> Driver Overview
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {drivers.map(d => (
            <div key={d.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                {d.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{d.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <StatusPill status={d.status} colorClass={getStatusColor(d.status)} />
                  <span className="text-xs text-muted-foreground">Score: {d.safetyScore}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
