import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout.jsx';
import ProtectedLayout from '../layouts/ProtectedLayout.jsx';
import LoginPage from '../../features/auth/pages/LoginPage.jsx';
import RegisterPage from '../../features/auth/pages/RegisterPage.jsx';
import DashboardPage from '../../features/events/pages/DashboardPage.jsx';
import EventsPage from '../../features/events/pages/EventsPage.jsx';
import RegistrationsPage from '../../features/registrations/pages/RegistrationsPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/registrations" element={<RegistrationsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
