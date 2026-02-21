import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { FleetProvider, useFleet } from "@/context/FleetContext";
import AppLayout from "@/components/AppLayout";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import DashboardPage from "@/pages/DashboardPage";
import VehiclesPage from "@/pages/VehiclesPage";
import TripsPage from "@/pages/TripsPage";
import MaintenancePage from "@/pages/MaintenancePage";
import FuelPage from "@/pages/FuelPage";
import DriversPage from "@/pages/DriversPage";
import AnalyticsPage from "@/pages/AnalyticsPage";
import RequestsPage from "@/pages/RequestsPage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function AuthGuard({ children, requiredFeature }: { children: React.ReactNode; requiredFeature?: string }) {
  const { user, canAccess } = useFleet();
  if (!user) return <Navigate to="/login" replace />;
  if (requiredFeature && !canAccess(requiredFeature)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <AppLayout>{children}</AppLayout>;
}

function GuestGuard({ children }: { children: React.ReactNode }) {
  const { user } = useFleet();
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<GuestGuard><LoginPage /></GuestGuard>} />
      <Route path="/signup" element={<GuestGuard><SignupPage /></GuestGuard>} />
      <Route path="/dashboard" element={<AuthGuard requiredFeature="dashboard"><DashboardPage /></AuthGuard>} />
      <Route path="/vehicles" element={<AuthGuard requiredFeature="vehicles"><VehiclesPage /></AuthGuard>} />
      <Route path="/trips" element={<AuthGuard requiredFeature="trips"><TripsPage /></AuthGuard>} />
      <Route path="/maintenance" element={<AuthGuard requiredFeature="maintenance"><MaintenancePage /></AuthGuard>} />
      <Route path="/fuel" element={<AuthGuard requiredFeature="fuel"><FuelPage /></AuthGuard>} />
      <Route path="/drivers" element={<AuthGuard requiredFeature="drivers"><DriversPage /></AuthGuard>} />
      <Route path="/analytics" element={<AuthGuard requiredFeature="analytics"><AnalyticsPage /></AuthGuard>} />
      <Route path="/requests" element={<AuthGuard><RequestsPage /></AuthGuard>} />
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
