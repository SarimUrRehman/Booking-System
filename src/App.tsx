import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { Layout } from "./components/Layout";
import { LandingPage } from "./pages/LandingPage";
import { ServicesPage } from "./pages/ServicesPage";
import { BarbersPage } from "./pages/BarbersPage";
import { BookingFlow } from "./pages/BookingFlow";
import { AuthPage } from "./pages/AuthPage";
import { CustomerDashboard } from "./pages/CustomerDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";
import { seedDatabaseIfNeeded } from "./utils/dbSeed";
import { Scissors } from "lucide-react";

// Protected Route Component for generic logged-in users
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="bg-white text-black h-screen flex items-center justify-center">
        <Scissors className="w-8 h-8 animate-spin text-black" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth?redirect=dashboard" replace />;
  }

  return <>{children}</>;
};

// Protected Route Component for Admin Console
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="bg-white text-black h-screen flex items-center justify-center">
        <Scissors className="w-8 h-8 animate-spin text-black" />
      </div>
    );
  }

  if (!user || profile?.role !== "admin") {
    return <Navigate to="/auth?redirect=admin" replace />;
  }

  return <>{children}</>;
};

// Seeding orchestrator inside App
const AppContent: React.FC = () => {
  useEffect(() => {
    // Seed initial services & barbers if they do not exist
    seedDatabaseIfNeeded();
  }, []);

  return (
    <Router>
      <Layout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/barbers" element={<BarbersPage />} />
          <Route path="/book" element={<BookingFlow />} />
          <Route path="/auth" element={<AuthPage />} />

          {/* Protected Client Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin console */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ToastProvider>
  );
}
