import { useFleet } from "@/context/FleetContext";
import { PageHeader, KpiCard } from "@/components/FleetUI";
import { formatCurrency, formatNumber } from "@/lib/fleet-utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Fuel, DollarSign, Gauge } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AnalyticsPage() {
  const { vehicles, fuelLogs, maintenanceLogs, trips } = useFleet();

  // Fuel costs per vehicle
  const fuelByVehicle = vehicles.map(v => {
    const logs = fuelLogs.filter(f => f.vehicleId === v.id);
    const totalFuel = logs.reduce((s, f) => s + f.cost, 0);
    const totalLiters = logs.reduce((s, f) => s + f.liters, 0);
    return { name: v.name, fuel: totalFuel, liters: totalLiters };
  }).filter(x => x.fuel > 0);

  // Maintenance costs per vehicle
  const maintByVehicle = vehicles.map(v => {
    const logs = maintenanceLogs.filter(m => m.vehicleId === v.id);
    const total = logs.reduce((s, m) => s + m.cost, 0);
    return { name: v.name, maintenance: total };
  }).filter(x => x.maintenance > 0);

  // Trip status distribution
  const tripStatusData = [
    { name: "Completed", value: trips.filter(t => t.status === "Completed").length, color: "hsl(142, 71%, 45%)" },
    { name: "Dispatched", value: trips.filter(t => t.status === "Dispatched").length, color: "hsl(217, 91%, 60%)" },
    { name: "Draft", value: trips.filter(t => t.status === "Draft").length, color: "hsl(215, 20%, 55%)" },
    { name: "Cancelled", value: trips.filter(t => t.status === "Cancelled").length, color: "hsl(0, 72%, 51%)" },
  ].filter(x => x.value > 0);

  const totalFuelCost = fuelLogs.reduce((s, f) => s + f.cost, 0);
  const totalMaintCost = maintenanceLogs.reduce((s, m) => s + m.cost, 0);
  const totalLiters = fuelLogs.reduce((s, f) => s + f.liters, 0);
  const avgCostPerLiter = totalLiters > 0 ? totalFuelCost / totalLiters : 0;

  const exportCSV = () => {
    const rows = [["Vehicle", "Fuel Cost", "Maintenance Cost", "Total"]];
    vehicles.forEach(v => {
      const fc = fuelLogs.filter(f => f.vehicleId === v.id).reduce((s, f) => s + f.cost, 0);
      const mc = maintenanceLogs.filter(m => m.vehicleId === v.id).reduce((s, m) => s + m.cost, 0);
      if (fc > 0 || mc > 0) rows.push([v.name, String(fc), String(mc), String(fc + mc)]);
    });
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fleet-report.csv";
    a.click();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operational Analytics"
        description="Data-driven fleet performance insights"
        actions={<Button onClick={exportCSV} variant="outline" size="sm">Export CSV</Button>}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Fuel Cost" value={formatCurrency(totalFuelCost)} icon={<Fuel className="w-5 h-5" />} color="blue" />
        <KpiCard title="Total Maintenance" value={formatCurrency(totalMaintCost)} icon={<DollarSign className="w-5 h-5" />} color="amber" />
        <KpiCard title="Avg ₹/Liter" value={formatCurrency(avgCostPerLiter)} icon={<Gauge className="w-5 h-5" />} color="green" />
        <KpiCard title="Total Trips" value={trips.length} subtitle={`${trips.filter(t => t.status === "Completed").length} completed`} icon={<TrendingUp className="w-5 h-5" />} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fuel Cost Chart */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Fuel Cost by Vehicle</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={fuelByVehicle}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} />
              <Tooltip contentStyle={{ backgroundColor: "hsl(222, 47%, 9%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)" }} />
              <Bar dataKey="fuel" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Trip Status Pie */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Trip Status Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={tripStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={4}>
                {tripStatusData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: "hsl(222, 47%, 9%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {tripStatusData.map(d => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name} ({d.value})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Maintenance Costs */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Maintenance Cost by Vehicle</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={maintByVehicle}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} />
            <YAxis tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} />
            <Tooltip contentStyle={{ backgroundColor: "hsl(222, 47%, 9%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)" }} />
            <Bar dataKey="maintenance" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
