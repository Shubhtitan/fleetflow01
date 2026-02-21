import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { FleetProvider, useFleet } from "@/context/FleetContext";
import AppLayout from "@/components/AppLayout";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import VehiclesPage from "@/pages/VehiclesPage";
import TripsPage from "@/pages/TripsPage";
import MaintenancePage from "@/pages/MaintenancePage";
import FuelPage from "@/pages/FuelPage";
import DriversPage from "@/pages/DriversPage";
import AnalyticsPage from "@/pages/AnalyticsPage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user } = useFleet();
  if (!user) return <LoginPage />;
  return <AppLayout>{children}</AppLayout>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<AuthGuard><DashboardPage /></AuthGuard>} />
      <Route path="/vehicles" element={<AuthGuard><VehiclesPage /></AuthGuard>} />
      <Route path="/trips" element={<AuthGuard><TripsPage /></AuthGuard>} />
      <Route path="/maintenance" element={<AuthGuard><MaintenancePage /></AuthGuard>} />
      <Route path="/fuel" element={<AuthGuard><FuelPage /></AuthGuard>} />
      <Route path="/drivers" element={<AuthGuard><DriversPage /></AuthGuard>} />
      <Route path="/analytics" element={<AuthGuard><AnalyticsPage /></AuthGuard>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <FleetProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </FleetProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
