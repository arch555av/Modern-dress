import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryProvider } from './lib/query';
import { AuthProvider, useAuth } from './stores/auth';
import { StudioToaster } from './components/ui/Toast';

// Layouts
import { AppLayout } from './components/layout/AppLayout';
import { AuthLayout } from './components/layout/AuthLayout';

// Pages
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Onboarding } from './pages/Onboarding';
import { Home } from './pages/Home';
import { Catalog } from './pages/Catalog';
import { GarmentDetail } from './pages/GarmentDetail';
import { TryOnStudio } from './pages/TryOnStudio';
import { ThreeDViewer } from './pages/ThreeDViewer';
import { LiveCamera } from './pages/LiveCamera';
import { OutfitBuilder } from './pages/OutfitBuilder';
import { SavedLooks } from './pages/SavedLooks';
import { History } from './pages/History';
import { Recommendations } from './pages/Recommendations';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#C9A96E]/20 border-t-[#C9A96E] animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <QueryProvider>
      <AuthProvider>
        <StudioToaster />
        <BrowserRouter>
          <Routes>
            {/* Public Landing */}
            <Route path="/" element={<Landing />} />

            {/* Auth Layout Pages */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Guided Onboarding */}
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <Onboarding />
                </ProtectedRoute>
              }
            />

            {/* App Layout (Core Studio Workspace) */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/home" element={<Home />} />
              <Route path="/catalog" element={<Catalog />} />
              <Route path="/catalog/:id" element={<GarmentDetail />} />
              <Route path="/studio" element={<TryOnStudio />} />
              <Route path="/three-d" element={<ThreeDViewer />} />
              <Route path="/live-camera" element={<LiveCamera />} />
              <Route path="/outfits" element={<OutfitBuilder />} />
              <Route path="/saved-looks" element={<SavedLooks />} />
              <Route path="/history" element={<History />} />
              <Route path="/recommendations" element={<Recommendations />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            {/* 404 Catch-All */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryProvider>
  );
};

export default App;
