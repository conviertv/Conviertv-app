'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/lib/theme';

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/superadmin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.push('/superadmin');
        router.refresh();
      } else {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? 'Error al iniciar sesión');
      }
    } catch {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white flex items-center justify-center px-4 relative">
      <div className="absolute top-5 right-5">
        <ThemeToggle variant="pill" size="sm" />
      </div>

      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-7 gap-3">
          <div className="w-14 h-14 rounded-2xl bg-blue-600/15 border border-blue-600/30 flex items-center justify-center">
            <ShieldCheck className="w-7 h-7 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-extrabold">Panel Maestro ConvierTV</h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              Acceso exclusivo para administración de cuentas
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl p-6 shadow-xl space-y-4"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="superadmin-password"
              className="text-xs font-semibold text-slate-600 dark:text-zinc-400 flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" /> Contraseña de acceso
            </label>
            <div className="relative">
              <input
                id="superadmin-password"
                name="password"
                autoComplete="current-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoFocus
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white text-sm placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-blue-600 transition pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                aria-label="Mostrar u ocultar contraseña"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm transition shadow-lg shadow-blue-600/20 active:scale-95"
          >
            {loading ? 'Verificando...' : 'Ingresar'}
          </button>

          <div className="pt-1 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Volver al inicio
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
