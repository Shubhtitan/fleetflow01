import { useState } from "react";
import { useFleet } from "@/context/FleetContext";
import { PageHeader, StatusPill } from "@/components/FleetUI";
import { getStatusColor, formatCurrency } from "@/lib/fleet-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { MaintenanceStatus } from "@/types/fleet";

export default function MaintenancePage() {
  const { maintenanceLogs, vehicles, addMaintenanceLog, updateMaintenanceLog } = useFleet();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ vehicleId: "", type: "", description: "", cost: 0, date: "", status: "Scheduled" as MaintenanceStatus });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMaintenanceLog(form);
    setDialogOpen(false);
    setForm({ vehicleId: "", type: "", description: "", cost: 0, date: "", status: "Scheduled" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maintenance & Service Logs"
        description="Track vehicle health and service history"
        actions={<Button onClick={() => setDialogOpen(true)} size="sm"><Plus className="w-4 h-4 mr-1" /> Add Log</Button>}
      />

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Vehicle</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Type</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Description</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Cost</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Date</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {maintenanceLogs.map(m => {
                const vehicle = vehicles.find(v => v.id === m.vehicleId);
                return (
                  <tr key={m.id} className="table-row-hover border-b border-border/50 last:border-0">
                    <td className="px-4 py-3 text-sm font-medium text-foreground">{vehicle?.name || "—"}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{m.type}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{m.description}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{formatCurrency(m.cost)}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{m.date}</td>
                    <td className="px-4 py-3"><StatusPill status={m.status} colorClass={getStatusColor(m.status)} /></td>
                    <td className="px-4 py-3 text-right">
                      {m.status !== "Completed" && (
                        <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => updateMaintenanceLog(m.id, { status: "Completed" })}>
                          Mark Complete
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle>Add Maintenance Log</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Vehicle</label>
                <Select value={form.vehicleId} onValueChange={v => setForm(p => ({ ...p, vehicleId: v }))}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                  <SelectContent>
                    {vehicles.filter(v => v.status !== "Retired").map(v => (
                      <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Service Type</label>
                <Input value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} required className="bg-secondary border-border" placeholder="e.g. Oil Change" />
              </div>
              <div className="col-span-2 space-y-1">
                <label className="text-sm font-medium text-foreground">Description</label>
                <Input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Cost (₹)</label>
                <Input type="number" value={form.cost} onChange={e => setForm(p => ({ ...p, cost: Number(e.target.value) }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Date</label>
                <Input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required className="bg-secondary border-border" />
              </div>
            </div>
            <Button type="submit" className="w-full">Add Maintenance Log</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
