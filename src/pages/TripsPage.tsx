import { useState } from "react";
import { useFleet } from "@/context/FleetContext";
import { PageHeader, StatusPill } from "@/components/FleetUI";
import { getStatusColor, formatNumber } from "@/lib/fleet-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, AlertCircle, UserPlus } from "lucide-react";
import { TripStatus } from "@/types/fleet";

export default function TripsPage() {
  const { user, trips, vehicles, drivers, addTrip, updateTrip, getMyTrips } = useFleet();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [assignUsername, setAssignUsername] = useState("");
  const [error, setError] = useState("");
  const [assignError, setAssignError] = useState("");
  const [form, setForm] = useState({ vehicleId: "", driverId: "", assignedUsername: "", origin: "", destination: "", cargoWeight: 0, status: "Draft" as TripStatus });

  const isDriver = user?.role === "Driver";
  const isManager = user?.role === "Admin" || user?.role === "Manager";
  const canCreateTrips = user?.role === "Admin" || user?.role === "Manager" || user?.role === "Dispatcher";
  
  // Get trips based on user role
  const displayTrips = isDriver ? getMyTrips() : trips;
  
  const availableVehicles = vehicles.filter(v => v.status === "Available");
  const availableDrivers = drivers.filter(d => d.status === "Available");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    const tripData: any = { 
      ...form, 
      createdAt: new Date().toISOString() 
    };
    
    // If a username is provided, add it to the trip
    if (form.assignedUsername.trim()) {
      tripData.assignedUserName = form.assignedUsername.trim();
    }
    
    const result = await addTrip(tripData);
    if (result) {
      setError(result);
      return;
    }
    setDialogOpen(false);
    setForm({ vehicleId: "", driverId: "", assignedUsername: "", origin: "", destination: "", cargoWeight: 0, status: "Draft" });
  };

  const handleAssignUser = async () => {
    if (!selectedTripId || !assignUsername.trim()) {
      setAssignError("Please enter a username");
      return;
    }
    
    await updateTrip(selectedTripId, { 
      assignedUserName: assignUsername.trim() 
    });
    
    setAssignDialogOpen(false);
    setSelectedTripId(null);
    setAssignUsername("");
    setAssignError("");
  };

  const openAssignDialog = (tripId: string, currentUsername?: string) => {
    setSelectedTripId(tripId);
    setAssignUsername(currentUsername || "");
    setAssignError("");
    setAssignDialogOpen(true);
  };

  const selectedVehicle = vehicles.find(v => v.id === form.vehicleId);

  return (
    <div className="space-y-6">
      <PageHeader
        title={isDriver ? "My Trips" : "Trip Dispatcher"}
        description={isDriver ? "View your assigned trips" : "Create and manage trips"}
        actions={
          canCreateTrips ? (
            <Button onClick={() => { setDialogOpen(true); setError(""); }} size="sm">
              <Plus className="w-4 h-4 mr-1" /> New Trip
            </Button>
          ) : undefined
        }
      />

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Route</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Vehicle</th>
                {!isDriver && <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Driver</th>}
                {!isDriver && <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Assigned To</th>}
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Cargo</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Status</th>
                {canCreateTrips && <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {displayTrips.length === 0 ? (
                <tr>
                  <td colSpan={isDriver ? 4 : 7} className="px-4 py-8 text-center text-muted-foreground">
                    {isDriver ? "No trips assigned to you yet" : "No trips found"}
                  </td>
                </tr>
              ) : (
                displayTrips.map(t => {
                  const vehicle = vehicles.find(v => v.id === t.vehicleId);
                  const driver = drivers.find(d => d.id === t.driverId);
                  return (
                    <tr key={t.id} className="table-row-hover border-b border-border/50 last:border-0">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-foreground">{t.origin}</p>
                        <p className="text-xs text-muted-foreground">→ {t.destination}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground">{vehicle?.name || "—"}</td>
                      {!isDriver && <td className="px-4 py-3 text-sm text-foreground">{driver?.name || "—"}</td>}
                      {!isDriver && (
                        <td className="px-4 py-3">
                          {t.assignedUserName ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                              {t.assignedUserName}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">Not assigned</span>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-3 text-sm text-foreground">{formatNumber(t.cargoWeight)} kg</td>
                      <td className="px-4 py-3"><StatusPill status={t.status} colorClass={getStatusColor(t.status)} /></td>
                      {canCreateTrips && (
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {isManager && (t.status === "Draft" || t.status === "Dispatched") && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 text-xs"
                                onClick={() => openAssignDialog(t.id, t.assignedUserName)}
                              >
                                <UserPlus className="w-3 h-3 mr-1" />
                                {t.assignedUserName ? "Reassign" : "Assign"}
                              </Button>
                            )}
                            {t.status === "Draft" && (
                              <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => updateTrip(t.id, { status: "Dispatched" })}>Dispatch</Button>
                            )}
                            {t.status === "Dispatched" && (
                              <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => updateTrip(t.id, { status: "Completed", completedAt: new Date().toISOString() })}>Complete</Button>
                            )}
                            {(t.status === "Draft" || t.status === "Dispatched") && (
                              <Button variant="ghost" size="sm" className="h-8 text-xs text-destructive" onClick={() => updateTrip(t.id, { status: "Cancelled" })}>Cancel</Button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Trip Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Create New Trip</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Vehicle</label>
                <Select value={form.vehicleId} onValueChange={v => setForm(p => ({ ...p, vehicleId: v }))}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                  <SelectContent>
                    {availableVehicles.map(v => (
                      <SelectItem key={v.id} value={v.id}>{v.name} ({formatNumber(v.maxCapacity)}kg)</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Driver</label>
                <Select value={form.driverId} onValueChange={v => setForm(p => ({ ...p, driverId: v }))}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select driver" /></SelectTrigger>
                  <SelectContent>
                    {availableDrivers.map(d => (
                      <SelectItem key={d.id} value={d.id}>{d.name} ({d.category})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {isManager && (
                <div className="space-y-1 col-span-2">
                  <label className="text-sm font-medium text-foreground">Assign to User (Username)</label>
                  <Input 
                    value={form.assignedUsername} 
                    onChange={e => setForm(p => ({ ...p, assignedUsername: e.target.value }))} 
                    placeholder="Enter username to assign this trip"
                    className="bg-secondary border-border" 
                  />
                  <p className="text-xs text-muted-foreground">Optional: Enter the username of the driver account to assign this trip</p>
                </div>
              )}
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Origin</label>
                <Input value={form.origin} onChange={e => setForm(p => ({ ...p, origin: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Destination</label>
                <Input value={form.destination} onChange={e => setForm(p => ({ ...p, destination: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Cargo Weight (kg)</label>
                <Input type="number" value={form.cargoWeight} onChange={e => setForm(p => ({ ...p, cargoWeight: Number(e.target.value) }))} required className="bg-secondary border-border" />
                {selectedVehicle && <p className="text-xs text-muted-foreground">Max: {formatNumber(selectedVehicle.maxCapacity)} kg</p>}
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Initial Status</label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v as TripStatus }))}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Dispatched">Dispatched</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" className="w-full">Create Trip</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assign User Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Trip to User</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {assignError && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0" /> {assignError}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Username</label>
              <Input 
                value={assignUsername} 
                onChange={e => setAssignUsername(e.target.value)} 
                placeholder="Enter username (e.g., john.driver)"
                className="bg-secondary border-border" 
              />
              <p className="text-xs text-muted-foreground">
                Enter the username of the driver account to assign this trip. 
                The user will see this trip in their dashboard.
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAssignUser} className="flex-1">
                <UserPlus className="w-4 h-4 mr-2" />
                Assign Trip
              </Button>
              <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
