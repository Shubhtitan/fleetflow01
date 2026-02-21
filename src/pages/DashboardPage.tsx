import { useFleet } from "@/context/FleetContext";
import { KpiCard, PageHeader } from "@/components/FleetUI";
import { StatusPill } from "@/components/FleetUI";
import { getStatusColor, formatNumber } from "@/lib/fleet-utils";
import { Truck, AlertTriangle, Activity, Package, Clock, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const { vehicles, drivers, trips, maintenanceLogs } = useFleet();

  const activeFleet = vehicles.filter(v => v.status === "On Trip").length;
  const inShop = vehicles.filter(v => v.status === "In Shop").length;
  const available = vehicles.filter(v => v.status === "Available").length;
  const utilizationRate = vehicles.length > 0 ? Math.round((activeFleet / vehicles.filter(v => v.status !== "Retired").length) * 100) : 0;
  const pendingTrips = trips.filter(t => t.status === "Draft").length;

  const recentTrips = [...trips].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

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
