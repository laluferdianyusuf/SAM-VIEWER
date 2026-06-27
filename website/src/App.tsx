import { Route, Routes, Navigate } from "react-router-dom";
import Auth from "./pages/Auth";
import { GuestRoute } from "@/components/layout/GuestRoute";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { HomePage } from "./pages/HomePage";
import { DevicesPage } from "./pages/DevicesPage";
import { DataViewerPage } from "./pages/DataViewerPage";
import { UsersPage } from "./pages/UsersPage";
import { LocationsPage } from "./pages/LocationsPage";
import { SchedulePage } from "./pages/SchedulePage";
import { RaspiConfigPage } from "./pages/RaspiConfigPage";

const App = () => {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/" element={<Auth />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<HomePage />} />
          <Route path="devices" element={<DevicesPage />} />
          <Route path="viewer" element={<DataViewerPage />} />
          <Route path="schedule" element={<SchedulePage />} />
          <Route path="raspi" element={<RaspiConfigPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="locations" element={<LocationsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
