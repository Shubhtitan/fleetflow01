import { useState } from "react";
import { useFleet } from "@/context/FleetContext";
import { PageHeader, StatusPill } from "@/components/FleetUI";
import { getStatusColor, isLicenseExpired } from "@/lib/fleet-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, AlertTriangle, Shield } from "lucide-react";
import { DriverStatus } from "@/types/fleet";

export default function DriversPage() {
  const { drivers, addDriver, updateDriver } = useFleet();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ name: "", licenseNumber: "", licenseExpiry: "", category: "Truck", status: "Available" as DriverStatus, safetyScore: 80, tripsCompleted: 0, phone: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addDriver(form);
    setDialogOpen(false);
    setForm({ name: "", licenseNumber: "", licenseExpiry: "", category: "Truck", status: "Available", safetyScore: 80, tripsCompleted: 0, phone: "" });
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-status-available";
    if (score >= 60) return "text-status-in-shop";
    return "text-status-retired";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Driver Performance & Safety"
        description="Monitor compliance and driver profiles"
        actions={<Button onClick={() => setDialogOpen(true)} size="sm"><Plus className="w-4 h-4 mr-1" /> Add Driver</Button>}
      />

      {/* Driver Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {drivers.map(d => {
          const expired = isLicenseExpired(d.licenseExpiry);
          return (
            <div key={d.id} className="bg-card border border-border rounded-xl p-5 animate-fade-in">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-primary/20 flex items-center justify-center text-lg font-bold text-primary">
                    {d.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{d.category} Driver</p>
                  </div>
                </div>
                <StatusPill status={d.status} colorClass={getStatusColor(d.status)} />
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">License</span>
                  <span className="text-foreground font-mono text-xs">{d.licenseNumber}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">License Expiry</span>
                  <span className={`flex items-center gap-1 ${expired ? "text-destructive" : "text-foreground"}`}>
                    {expired && <AlertTriangle className="w-3 h-3" />}
                    {d.licenseExpiry}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Safety Score</span>
                  <span className={`font-bold flex items-center gap-1 ${getScoreColor(d.safetyScore)}`}>
                    <Shield className="w-3.5 h-3.5" /> {d.safetyScore}/100
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Trips Completed</span>
                  <span className="text-foreground">{d.tripsCompleted}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone</span>
                  <span className="text-foreground">{d.phone}</span>
                </div>
              </div>

              {/* Status toggle */}
              <div className="flex gap-2 mt-4 pt-3 border-t border-border/50">
                {d.status !== "Suspended" && (
                  <Button variant="ghost" size="sm" className="flex-1 h-8 text-xs text-destructive" onClick={() => updateDriver(d.id, { status: "Suspended" })}>Suspend</Button>
                )}
                {d.status === "Suspended" && (
                  <Button variant="ghost" size="sm" className="flex-1 h-8 text-xs" onClick={() => updateDriver(d.id, { status: "Available" })}>Reinstate</Button>
                )}
                {d.status === "Available" && (
                  <Button variant="ghost" size="sm" className="flex-1 h-8 text-xs" onClick={() => updateDriver(d.id, { status: "Off Duty" })}>Set Off Duty</Button>
                )}
                {d.status === "Off Duty" && (
                  <Button variant="ghost" size="sm" className="flex-1 h-8 text-xs" onClick={() => updateDriver(d.id, { status: "Available" })}>Set Available</Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle>Add Driver</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Name</label>
                <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Phone</label>
                <Input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">License Number</label>
                <Input value={form.licenseNumber} onChange={e => setForm(p => ({ ...p, licenseNumber: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">License Expiry</label>
                <Input type="date" value={form.licenseExpiry} onChange={e => setForm(p => ({ ...p, licenseExpiry: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Category</label>
                <Select value={form.category} onValueChange={v => setForm(p => ({ ...p, category: v }))}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Truck">Truck</SelectItem>
                    <SelectItem value="Van">Van</SelectItem>
                    <SelectItem value="Bike">Bike</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Safety Score</label>
                <Input type="number" min={0} max={100} value={form.safetyScore} onChange={e => setForm(p => ({ ...p, safetyScore: Number(e.target.value) }))} required className="bg-secondary border-border" />
              </div>
            </div>
            <Button type="submit" className="w-full">Add Driver</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
