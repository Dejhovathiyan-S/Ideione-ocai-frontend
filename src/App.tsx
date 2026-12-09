import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/common/Footer';
import { Navbar } from './components/common/Navbar';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { apiClient } from './services/api';
import { AdminPage } from './pages/AdminPage';
import { AwardsPage } from './pages/AwardsPage';
import { DashboardPage } from './pages/DashboardPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { NominatePage } from './pages/NominatePage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyPage } from './pages/VerifyPage';

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const showFooter = pathname === '/' || pathname === '/home';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    void apiClient.get('/health').catch(() => {
      // Silent pre-warm for serverless cold starts
    });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-obsidian-950 text-slate-100">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Routes>
          {/* Public Landing Page (automatically redirects logged-in users to /home) */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/awards" element={<AwardsPage />} />
          <Route path="/verify/:nominationId" element={<VerifyPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Dedicated Authenticated Home Page (exact luxury 3D look, separated from /) */}
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/nominate"
            element={
              <ProtectedRoute>
                <NominatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {showFooter && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
