import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';

import PublicLandingPage from './pages/public/PublicLandingPage';
import PublicRecordPage from './pages/public/PublicRecordPage';
import PublicErrorPage from './pages/public/PublicErrorPage';

import LoginPage from './pages/admin/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import RecordsListPage from './pages/admin/RecordsListPage';
import RecordNewPage from './pages/admin/RecordNewPage';
import RecordEditPage from './pages/admin/RecordEditPage';
import RecordPreviewPage from './pages/admin/RecordPreviewPage';
import RecordQrPage from './pages/admin/RecordQrPage';
import SettingsPage from './pages/admin/SettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Russian-only routes */}
          <Route path="/" element={<PublicLandingPage />} />
          <Route path="/ru/:uniqueId" element={<PublicRecordPage />} />

          {/* Single-admin English-only routes */}
          <Route path="/admin/login" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="records" element={<RecordsListPage />} />
            <Route path="records/new" element={<RecordNewPage />} />
            <Route path="records/:id/edit" element={<RecordEditPage />} />
            <Route path="records/:id/preview" element={<RecordPreviewPage />} />
            <Route path="records/:id/qr" element={<RecordQrPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Fallback clean Russian error page for unknown paths */}
          <Route path="*" element={<PublicErrorPage type="not_found" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
