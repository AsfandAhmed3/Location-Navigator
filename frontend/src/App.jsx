import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import TrackFeedPage from './pages/visitor/TrackFeedPage';
import VisitorInfoPage from './pages/visitor/VisitorInfoPage';
import GpsConsentPage from './pages/visitor/GpsConsentPage';

import LoginPage from './pages/admin/LoginPage';
import AdminLayout from './layouts/AdminLayout';
import OverviewPage from './pages/admin/OverviewPage';
import GenerateLinksPage from './pages/admin/GenerateLinksPage';
import ActiveLinksPage from './pages/admin/ActiveLinksPage';
import VisitorRecordsPage from './pages/admin/VisitorRecordsPage';
import IpIntelligencePage from './pages/admin/IpIntelligencePage';
import GpsRecordsPage from './pages/admin/GpsRecordsPage';
import GeographicMapPage from './pages/admin/GeographicMapPage';
import VpnProxyPage from './pages/admin/VpnProxyPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';
import SettingsPage from './pages/admin/SettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Public Visitor & Educational Routes */}
          <Route path="/watch/:uniqueId" element={<TrackFeedPage />} />
          <Route path="/track/:uniqueId" element={<TrackFeedPage />} />
          <Route path="/visitor-info" element={<VisitorInfoPage />} />
          <Route path="/gps-consent" element={<GpsConsentPage />} />

          {/* Protected Admin Dashboard Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="generate" element={<GenerateLinksPage />} />
            <Route path="links" element={<ActiveLinksPage />} />
            <Route path="visitors" element={<VisitorRecordsPage />} />
            <Route path="ip-intelligence" element={<IpIntelligencePage />} />
            <Route path="gps" element={<GpsRecordsPage />} />
            <Route path="map" element={<GeographicMapPage />} />
            <Route path="vpn-proxy" element={<VpnProxyPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
