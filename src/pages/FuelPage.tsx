import { useState } from "react";
import { useFleet } from "@/context/FleetContext";
import { PageHeader } from "@/components/FleetUI";
import { formatCurrency, formatNumber } from "@/lib/fleet-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus } from "lucide-react";

export default function FuelPage() {
  const { fuelLogs, vehicles, trips, addFuelLog } = useFleet();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ vehicleId: "", tripId: "", liters: 0, cost: 0, date: "", odometer: 0 });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addFuelLog({ ...form, tripId: form.tripId || undefined });
    setDialogOpen(false);
    setForm({ vehicleId: "", tripId: "", liters: 0, cost: 0, date: "", odometer: 0 });
  };

  // Compute total costs per vehicle
  const vehicleCosts = vehicles.map(v => {
    const fuel = fuelLogs.filter(f => f.vehicleId === v.id).reduce((s, f) => s + f.cost, 0);
    const maint = 0; // would aggregate from maintenance logs
    return { vehicle: v, fuel, total: fuel };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fuel & Expense Logging"
        description="Track fuel consumption and operational costs"
        actions={<Button onClick={() => setDialogOpen(true)} size="sm"><Plus className="w-4 h-4 mr-1" /> Add Fuel Log</Button>}
      />

      {/* Fuel Logs Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Vehicle</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Liters</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Cost</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Date</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Odometer</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">₹/Liter</th>
              </tr>
            </thead>
            <tbody>
              {fuelLogs.map(f => {
                const vehicle = vehicles.find(v => v.id === f.vehicleId);
                return (
                  <tr key={f.id} className="table-row-hover border-b border-border/50 last:border-0">
                    <td className="px-4 py-3 text-sm font-medium text-foreground">{vehicle?.name || "—"}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{f.liters} L</td>
                    <td className="px-4 py-3 text-sm text-foreground">{formatCurrency(f.cost)}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{f.date}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{formatNumber(f.odometer)} km</td>
                    <td className="px-4 py-3 text-sm text-foreground">{formatCurrency(f.cost / f.liters)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cost Summary */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Cost Summary by Vehicle</h3>
        <div className="space-y-3">
          {vehicleCosts.filter(vc => vc.fuel > 0).map(vc => (
            <div key={vc.vehicle.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
              <div>
                <p className="text-sm font-medium text-foreground">{vc.vehicle.name}</p>
                <p className="text-xs text-muted-foreground">{vc.vehicle.licensePlate}</p>
              </div>
              <p className="text-sm font-semibold text-foreground">{formatCurrency(vc.total)}</p>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle>Add Fuel Log</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Vehicle</label>
                <Select value={form.vehicleId} onValueChange={v => setForm(p => ({ ...p, vehicleId: v }))}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                  <SelectContent>
                    {vehicles.map(v => (
                      <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Liters</label>
                <Input type="number" value={form.liters} onChange={e => setForm(p => ({ ...p, liters: Number(e.target.value) }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Cost (₹)</label>
                <Input type="number" value={form.cost} onChange={e => setForm(p => ({ ...p, cost: Number(e.target.value) }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Date</label>
                <Input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="col-span-2 space-y-1">
                <label className="text-sm font-medium text-foreground">Odometer (km)</label>
                <Input type="number" value={form.odometer} onChange={e => setForm(p => ({ ...p, odometer: Number(e.target.value) }))} required className="bg-secondary border-border" />
              </div>
            </div>
            <Button type="submit" className="w-full">Add Fuel Log</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
