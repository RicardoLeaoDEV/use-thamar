import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, Lock } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { STORE_BRAND } from '../config/store';
import { useAuth } from '../context/AuthContext';
import { useNoIndex } from '../hooks/useNoIndex';
import { isSupabaseConfigured } from '../lib/supabase';

export function AdminLoginPage() {
  useNoIndex();
  const navigate = useNavigate();
  const { session, isAdmin, loading, signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!loading && session && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage('Preencha e-mail e senha para continuar.');
      return;
    }

    setSubmitting(true);
    const { error } = await signIn(email, password);
    setSubmitting(false);

    if (error) {
      setErrorMessage(error);
      return;
    }

    navigate('/admin', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo size="lg" />
          <h1 className="mt-4 font-serif text-3xl font-semibold tracking-wide text-olive">
            Painel {STORE_BRAND.name}
          </h1>
          <p className="mt-1 text-sm text-olive-muted">
            Acesso restrito para gerenciamento do catálogo
          </p>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
          {!isSupabaseConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-gold/50 bg-gold-soft p-3.5 text-xs leading-relaxed text-olive">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                strokeWidth={2}
              />
              <span>
                Configure <code className="font-semibold">VITE_SUPABASE_URL</code> e{' '}
                <code className="font-semibold">VITE_SUPABASE_ANON_KEY</code> no
                arquivo <code className="font-semibold">.env</code> para habilitar o
                login administrativo.
              </span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-olive"
              >
                E-mail
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="seu-email@exemplo.com"
                className="min-h-[44px] w-full rounded-xl border border-border bg-cream/60 px-3.5 text-base text-olive transition-colors placeholder:text-olive-muted/60 focus:border-gold focus:bg-surface focus:outline-none md:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-olive"
              >
                Senha
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="min-h-[44px] w-full rounded-xl border border-border bg-cream/60 px-3.5 text-base text-olive transition-colors placeholder:text-olive-muted/60 focus:border-gold focus:bg-surface focus:outline-none md:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || loading}
              className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-olive px-5 text-sm font-semibold text-cream transition-all hover:bg-olive-hover disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Entrando...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" strokeWidth={1.8} />
                  <span>Entrar no painel</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-olive-muted transition-colors hover:text-olive"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar para a vitrine</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
