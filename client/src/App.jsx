import { Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import Landing from '@/pages/Landing';
import { Login, Register } from '@/pages/Auth';
import Report from '@/pages/Report';
import CitizenDashboard from '@/pages/CitizenDashboard';
import MapPage from '@/pages/MapPage';
import ComplaintDetail from '@/pages/ComplaintDetail';
import OfficerDashboard from '@/pages/OfficerDashboard';
import NotFound from '@/pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="map" element={<MapPage />} />
        <Route path="complaints/:id" element={<ComplaintDetail />} />
        <Route path="report" element={<ProtectedRoute role="citizen"><Report /></ProtectedRoute>} />
        <Route path="dashboard" element={<ProtectedRoute role="citizen"><CitizenDashboard /></ProtectedRoute>} />
        <Route path="officer" element={<ProtectedRoute role="officer"><OfficerDashboard /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
