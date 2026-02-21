import { useState } from "react";
import { useFleet } from "@/context/FleetContext";
import { PageHeader, StatusPill } from "@/components/FleetUI";
import { getStatusColor, formatNumber } from "@/lib/fleet-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Search, Trash2, Edit2 } from "lucide-react";
import { Vehicle, VehicleType, VehicleStatus } from "@/types/fleet";

export default function VehiclesPage() {
  const { vehicles, addVehicle, updateVehicle, deleteVehicle } = useFleet();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const [form, setForm] = useState({ name: "", model: "", licensePlate: "", type: "Truck" as VehicleType, maxCapacity: 0, odometer: 0, region: "" });

  const resetForm = () => setForm({ name: "", model: "", licensePlate: "", type: "Truck", maxCapacity: 0, odometer: 0, region: "" });

  const filtered = vehicles.filter(v => {
    const matchSearch = v.name.toLowerCase().includes(search.toLowerCase()) || v.licensePlate.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || v.type === filterType;
    const matchStatus = filterStatus === "all" || v.status === filterStatus;
    return matchSearch && matchType && matchStatus;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVehicle) {
      updateVehicle(editingVehicle.id, form);
    } else {
      addVehicle({ ...form, status: "Available" });
    }
    setDialogOpen(false);
    setEditingVehicle(null);
    resetForm();
  };

  const openEdit = (v: Vehicle) => {
    setEditingVehicle(v);
    setForm({ name: v.name, model: v.model, licensePlate: v.licensePlate, type: v.type, maxCapacity: v.maxCapacity, odometer: v.odometer, region: v.region });
    setDialogOpen(true);
  };

  const openAdd = () => {
    setEditingVehicle(null);
    resetForm();
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vehicle Registry"
        description="Manage your fleet assets"
        actions={
          <Button onClick={openAdd} size="sm">
            <Plus className="w-4 h-4 mr-1" /> Add Vehicle
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search vehicles..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-card border-border" />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[140px] bg-card border-border"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Truck">Truck</SelectItem>
            <SelectItem value="Van">Van</SelectItem>
            <SelectItem value="Bike">Bike</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[150px] bg-card border-border"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Available">Available</SelectItem>
            <SelectItem value="On Trip">On Trip</SelectItem>
            <SelectItem value="In Shop">In Shop</SelectItem>
            <SelectItem value="Retired">Retired</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Vehicle</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Plate</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Type</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Capacity</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Odometer</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(v => (
                <tr key={v.id} className="table-row-hover border-b border-border/50 last:border-0">
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{v.name}</p>
                      <p className="text-xs text-muted-foreground">{v.model}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground font-mono">{v.licensePlate}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{v.type}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{formatNumber(v.maxCapacity)} kg</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{formatNumber(v.odometer)} km</td>
                  <td className="px-4 py-3"><StatusPill status={v.status} colorClass={getStatusColor(v.status)} /></td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(v)}><Edit2 className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteVehicle(v.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      {v.status !== "Retired" && (
                        <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => updateVehicle(v.id, { status: "Retired" })}>Retire</Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>{editingVehicle ? "Edit Vehicle" : "Add Vehicle"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Name</label>
                <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Model</label>
                <Input value={form.model} onChange={e => setForm(p => ({ ...p, model: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">License Plate</label>
                <Input value={form.licensePlate} onChange={e => setForm(p => ({ ...p, licensePlate: e.target.value }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Type</label>
                <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v as VehicleType }))}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Truck">Truck</SelectItem>
                    <SelectItem value="Van">Van</SelectItem>
                    <SelectItem value="Bike">Bike</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Max Capacity (kg)</label>
                <Input type="number" value={form.maxCapacity} onChange={e => setForm(p => ({ ...p, maxCapacity: Number(e.target.value) }))} required className="bg-secondary border-border" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground">Odometer (km)</label>
                <Input type="number" value={form.odometer} onChange={e => setForm(p => ({ ...p, odometer: Number(e.target.value) }))} required className="bg-secondary border-border" />
              </div>
              <div className="col-span-2 space-y-1">
                <label className="text-sm font-medium text-foreground">Region</label>
                <Input value={form.region} onChange={e => setForm(p => ({ ...p, region: e.target.value }))} required className="bg-secondary border-border" />
              </div>
            </div>
            <Button type="submit" className="w-full">{editingVehicle ? "Update" : "Add"} Vehicle</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
