import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useNoindexMeta } from '../../lib/useNoindexMeta';
import { Button, Card, Input } from '../../components/ui';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Halaman login admin juga tidak boleh diindeks.
  useNoindexMeta();
  const from = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        navigate('/admin', { replace: true });
      }
    });
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(error.message || 'Email atau password salah.');
        return;
      }

      navigate(from, { replace: true });
    } catch {
      setErrorMsg('Terjadi kesalahan saat mencoba masuk.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-[480px]">
        <Link
          to="/"
          className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-md text-body-s text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          Kembali ke Halaman Utama
        </Link>

        <Card padding="lg" className="rounded-xl">
          <div className="mb-8">
            <p className="mb-2 text-overline text-primary">Admin Portal</p>
            <h1 className="font-heading text-h3 text-foreground">Masuk ke Dashboard</h1>
            <p className="mt-2 text-body-s text-muted-foreground">
              Kelola paket wisata, pemesanan, testimoni, dan pengaturan situs.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-md border border-danger-border bg-danger-bg px-4 py-3 text-body-s text-danger-fg"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              type="email"
              label="Email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@haditourtravel.id"
              leadingIcon={<Mail aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
            />

            <Input
              type={showPassword ? 'text' : 'password'}
              label="Password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              leadingIcon={<Lock aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
              trailingElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  aria-pressed={showPassword}
                  className="absolute right-0 top-0 inline-flex size-12 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                  ) : (
                    <Eye aria-hidden="true" className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                  )}
                </button>
              }
            />

            <Button type="submit" size="lg" className="w-full" isLoading={loading}>
              {loading ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
};
