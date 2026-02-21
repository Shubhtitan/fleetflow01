import { VehicleStatus, DriverStatus, TripStatus, MaintenanceStatus } from "@/types/fleet";

export function getStatusColor(status: VehicleStatus | DriverStatus | TripStatus | MaintenanceStatus | string): string {
  switch (status) {
    case "Available": return "bg-status-available/15 text-status-available";
    case "On Trip": case "On Duty": case "Dispatched": return "bg-status-on-trip/15 text-status-on-trip";
    case "In Shop": case "In Progress": case "Scheduled": return "bg-status-in-shop/15 text-status-in-shop";
    case "Retired": case "Suspended": case "Cancelled": return "bg-status-retired/15 text-status-retired";
    case "Off Duty": case "Draft": return "bg-muted text-muted-foreground";
    case "Completed": return "bg-status-available/15 text-status-available";
    default: return "bg-muted text-muted-foreground";
  }
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-IN").format(n);
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(n);
}

export function isLicenseExpired(expiryDate: string): boolean {
  return new Date(expiryDate) < new Date();
}
