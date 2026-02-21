import { useState } from "react";
import { useFleet } from "@/context/FleetContext";
import { PageHeader, StatusPill } from "@/components/FleetUI";
import { getStatusColor, formatNumber } from "@/lib/fleet-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, AlertCircle } from "lucide-react";
import { TripStatus } from "@/types/fleet";

export default function TripsPage() {
  const { trips, vehicles, drivers, addTrip, updateTrip } = useFleet();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ vehicleId: "", driverId: "", origin: "", destination: "", cargoWeight: 0, status: "Draft" as TripStatus });

  const availableVehicles = vehicles.filter(v => v.status === "Available");
  const availableDrivers = drivers.filter(d => d.status === "Available");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = addTrip({ ...form, createdAt: new Date().toISOString() });
    if (result) {
      setError(result);
      return;
    }
    setDialogOpen(false);
    setForm({ vehicleId: "", driverId: "", origin: "", destination: "", cargoWeight: 0, status: "Draft" });
  };

  const selectedVehicle = vehicles.find(v => v.id === form.vehicleId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Trip Dispatcher"
        description="Create and manage trips"
        actions={
          <Button onClick={() => { setDialogOpen(true); setError(""); }} size="sm">
            <Plus className="w-4 h-4 mr-1" /> New Trip
          </Button>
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
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Driver</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Cargo</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {trips.map(t => {
                const vehicle = vehicles.find(v => v.id === t.vehicleId);
                const driver = drivers.find(d => d.id === t.driverId);
                return (
                  <tr key={t.id} className="table-row-hover border-b border-border/50 last:border-0">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">{t.origin}</p>
                      <p className="text-xs text-muted-foreground">→ {t.destination}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground">{vehicle?.name || "—"}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{driver?.name || "—"}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{formatNumber(t.cargoWeight)} kg</td>
                    <td className="px-4 py-3"><StatusPill status={t.status} colorClass={getStatusColor(t.status)} /></td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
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
                  </tr>
                );
              })}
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
    </div>
  );
}
