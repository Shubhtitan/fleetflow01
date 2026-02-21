import { ReactNode } from "react";

interface StatusPillProps {
  status: string;
  colorClass: string;
}

export function StatusPill({ status, colorClass }: StatusPillProps) {
  return (
    <span className={`status-pill ${colorClass}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 animate-pulse-dot" />
      {status}
    </span>
  );
}

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  color: "blue" | "green" | "amber" | "red";
}

const kpiColorMap = {
  blue: "border-l-kpi-blue",
  green: "border-l-kpi-green",
  amber: "border-l-kpi-amber",
  red: "border-l-kpi-red",
};

const kpiIconBg = {
  blue: "bg-kpi-blue/10 text-kpi-blue",
  green: "bg-kpi-green/10 text-kpi-green",
  amber: "bg-kpi-amber/10 text-kpi-amber",
  red: "bg-kpi-red/10 text-kpi-red",
};

export function KpiCard({ title, value, subtitle, icon, color }: KpiCardProps) {
  return (
    <div className={`kpi-card border-l-4 ${kpiColorMap[color]} animate-fade-in`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${kpiIconBg[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
