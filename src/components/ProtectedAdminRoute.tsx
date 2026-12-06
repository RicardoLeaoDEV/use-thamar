import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNoIndex } from '../hooks/useNoIndex';
import { BrandLogo } from './BrandLogo';

export function ProtectedAdminRoute({ children }: { children: ReactNode }) {
  useNoIndex();
  const { session, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
        <BrandLogo size="md" />
        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-olive-muted">
          <Loader2 className="h-4 w-4 animate-spin text-gold" />
          <span>Verificando sessão...</span>
        </div>
      </div>
    );
  }

  if (!session || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
