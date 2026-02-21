import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useFleet } from "@/context/FleetContext";
import {
  LayoutDashboard, Truck, Route, Wrench, Fuel, Users, BarChart3,
  LogOut, Menu, X, ChevronRight, MessageSquare
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  path: string;
  label: string;
  icon: typeof LayoutDashboard;
  feature: string;
  showBadge?: boolean;
}

const allNavItems: NavItem[] = [
  { path: "/dashboard", label: "Command Center", icon: LayoutDashboard, feature: "dashboard" },
  { path: "/vehicles", label: "Vehicle Registry", icon: Truck, feature: "vehicles" },
  { path: "/trips", label: "Trip Dispatcher", icon: Route, feature: "trips" },
  { path: "/maintenance", label: "Maintenance", icon: Wrench, feature: "maintenance" },
  { path: "/fuel", label: "Fuel & Expenses", icon: Fuel, feature: "fuel" },
  { path: "/drivers", label: "Drivers", icon: Users, feature: "drivers" },
  { path: "/analytics", label: "Analytics", icon: BarChart3, feature: "analytics" },
  { path: "/requests", label: "Requests", icon: MessageSquare, feature: "requests", showBadge: true },
];

// Special nav items for drivers
const driverNavItems: NavItem[] = [
  { path: "/dashboard", label: "My Dashboard", icon: LayoutDashboard, feature: "dashboard" },
  { path: "/trips", label: "My Trips", icon: Route, feature: "my-trips" },
  { path: "/requests", label: "My Requests", icon: MessageSquare, feature: "my-requests" },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout, canAccess, requests } = useFleet();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Get nav items based on user role
  const navItems = user?.role === "Driver" 
    ? driverNavItems 
    : allNavItems.filter(item => canAccess(item.feature));

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-200 lg:translate-x-0 lg:static ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Truck className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground tracking-tight">FleetFlow</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Fleet Management</p>
            </div>
            <button className="ml-auto lg:hidden text-muted-foreground" onClick={() => setSidebarOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map(item => {
              const active = location.pathname === item.path;
              const pendingRequests = item.showBadge && (user?.role === "Admin" || user?.role === "Manager") 
                ? requests.filter(r => r.status === "Pending").length 
                : 0;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${
                    active
                      ? "bg-sidebar-accent text-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
                  }`}
                >
                  <item.icon className={`w-4.5 h-4.5 ${active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                  {item.label}
                  {pendingRequests > 0 && (
                    <Badge variant="destructive" className="ml-auto text-[10px] h-5 px-1.5">
                      {pendingRequests}
                    </Badge>
                  )}
                  {active && !pendingRequests && <ChevronRight className="w-3.5 h-3.5 ml-auto text-muted-foreground" />}
                </Link>
              );
            })}
          </nav>

          {/* User */}
          <div className="border-t border-sidebar-border p-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                {user?.name?.charAt(0) || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.role}</p>
              </div>
              <button onClick={logout} className="text-muted-foreground hover:text-destructive transition-colors" title="Logout">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-4 px-4 lg:px-6 py-3 border-b border-border bg-card/30">
          <button className="lg:hidden text-muted-foreground" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <span className="text-xs text-muted-foreground">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
