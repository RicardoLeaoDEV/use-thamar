import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { ProtectedAdminRoute } from './components/ProtectedAdminRoute';
import { AuthProvider } from './context/AuthContext';
import { BagProvider } from './context/BagContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { StoreToastProvider } from './context/StoreToastContext';
import { StorefrontPage } from './pages/StorefrontPage';

const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((mod) => ({
    default: mod.AdminLoginPage,
  }))
);

const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((mod) => ({
    default: mod.AdminDashboardPage,
  }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
      <BrandLogo size="md" />
      <div className="mt-4 flex items-center gap-2 text-sm font-medium text-olive-muted">
        <Loader2 className="h-4 w-4 animate-spin text-gold" />
        <span>Carregando...</span>
      </div>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <StoreToastProvider>
        <FavoritesProvider>
          <BagProvider>
            <BrowserRouter>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<StorefrontPage />} />
                  <Route path="/login" element={<AdminLoginPage />} />
                  <Route
                    path="/admin/login"
                    element={<Navigate to="/login" replace />}
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedAdminRoute>
                        <AdminDashboardPage />
                      </ProtectedAdminRoute>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </BagProvider>
        </FavoritesProvider>
      </StoreToastProvider>
    </AuthProvider>
  );
}

export default App;
