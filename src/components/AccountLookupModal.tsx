'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, ArrowRight, Loader2, LogIn, Building2 } from 'lucide-react';

interface AccountLookupModalProps {
  open: boolean;
  onClose: () => void;
}

interface MatchedAccount {
  slug: string;
  businessName: string;
}

export function AccountLookupModal({ open, onClose }: AccountLookupModalProps) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [matches, setMatches] = useState<MatchedAccount[]>([]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    setError('');
    setMatches([]);
    onClose();
  };

  const handleSelectAccount = (slug: string) => {
    handleClose();
    router.push(`/admin/${slug}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = identifier.trim();
    if (!clean) return;

    setLoading(true);
    setError('');
    setMatches([]);
    try {
      const res = await fetch('/api/tenants/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: clean }),
      });
      const data = (await res.json()) as {
        slug?: string;
        accounts?: MatchedAccount[];
        error?: string;
      };
      if (!res.ok || !data.slug) {
        setError(data.error || 'No encontramos una cuenta con esos datos.');
        return;
      }
      if (Array.isArray(data.accounts) && data.accounts.length > 1) {
        setMatches(data.accounts);
        return;
      }
      handleSelectAccount(data.slug);
    } catch {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Entrar a mi panel"
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-600/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <LogIn className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                Entrar a mi panel
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Ingresa tu correo registrado o el enlace (slug) de tu cuenta
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="account-lookup-identifier"
              className="text-xs font-semibold text-slate-700 dark:text-zinc-300"
            >
              Correo electrónico o identificador (slug)
            </label>
            <input
              id="account-lookup-identifier"
              name="identifier"
              autoComplete="email"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="ej. mi-escuela o contacto@minegocio.com"
              autoFocus
              required
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600 transition"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          {matches.length > 1 ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600 dark:text-zinc-300">
                Encontramos {matches.length} cuentas asociadas. Elige cuál abrir:
              </p>
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {matches.map((acc) => (
                  <button
                    key={acc.slug}
                    type="button"
                    onClick={() => handleSelectAccount(acc.slug)}
                    className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 hover:bg-blue-600/10 dark:bg-zinc-950 dark:hover:bg-blue-600/15 border border-slate-200 dark:border-zinc-800 hover:border-blue-600/40 text-left transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {acc.businessName}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 truncate">
                          /{acc.slug}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="submit"
              disabled={loading || !identifier.trim()}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-blue-600/20 transition active:scale-95"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Buscando cuenta...
                </>
              ) : (
                <>
                  Ir a mi panel <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
