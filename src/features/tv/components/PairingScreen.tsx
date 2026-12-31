'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { Tv, CheckCircle2, Clipboard, Loader2, ShieldCheck, Smartphone } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ThemeToggle } from '@/lib/theme';

interface PairingScreenProps {
  slug: string;
  initialCode?: string;
  onPaired: (screenId: string) => void;
}

const emptySubscribe = () => () => {};

export function PairingScreen({ slug, initialCode = '', onPaired }: PairingScreenProps) {
  const [code, setCode] = useState(initialCode.toUpperCase());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => '',
  );

  const adminUrl = origin ? `${origin}/admin/${slug}` : `/admin/${slug}`;

  const submitCode = async (rawCode: string) => {
    const cleaned = rawCode.trim().toUpperCase();
    if (cleaned.length < 4) {
      setError('Ingresa el código de vinculación completo (ej. TV-123456).');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/screens/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pairingCode: cleaned, slug }),
      });
      const data = (await res.json()) as { screen?: { id: string }; error?: string };
      if (!res.ok || !data.screen) {
        setError(data.error || 'Código inválido o pantalla ya vinculada.');
        return;
      }
      try {
        localStorage.setItem(`ptv_assigned_screen_${slug}`, data.screen.id);
      } catch {
        // ignore
      }
      onPaired(data.screen.id);
    } catch {
      setError('Error de conexión. Verifica que la pantalla tenga acceso a internet.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const cleaned = text.trim().toUpperCase();
      if (cleaned) {
        setCode(cleaned);
        void submitCode(cleaned);
      }
    } catch {
      setError('No se pudo leer el portapapeles. Escribe el código manualmente.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white flex flex-col items-center justify-center p-6 relative">
      <div className="absolute top-6 right-6">
        <ThemeToggle variant="labeled" size="md" />
      </div>

      <div className="w-full max-w-2xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl p-8 md:p-10 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/25">
            <Tv className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              ConvierTV · Vinculación de Pantalla
            </p>
            <h1 className="text-2xl font-bold tracking-tight">Conectar esta Smart TV</h1>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-center">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitCode(code);
            }}
            className="md:col-span-3 space-y-4"
          >
            <div>
              <label
                htmlFor="pairing-code-input"
                className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 mb-2"
              >
                Ingresa el código de tu panel de control (ej. TV-482910)
              </label>
              <input
                id="pairing-code-input"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="TV-000000"
                autoFocus
                disabled={loading}
                className="w-full bg-slate-50 dark:bg-zinc-950 border-2 border-slate-300 dark:border-zinc-700 focus:border-blue-600 rounded-2xl px-5 py-4 text-2xl font-mono font-bold tracking-[0.18em] text-center uppercase outline-none transition"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="submit"
                disabled={loading || !code.trim()}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm py-3.5 px-5 rounded-xl transition active:scale-95"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Vinculando...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Activar Pantalla
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePaste}
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 font-semibold text-sm py-3.5 px-4 rounded-xl transition"
              >
                <Clipboard className="w-4 h-4" />
                Pegar
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-zinc-500 flex items-center gap-1.5 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              Cuenta: <span className="font-mono font-semibold text-slate-700 dark:text-zinc-300">{slug}</span>
            </p>
          </form>

          <div className="md:col-span-2 flex flex-col items-center text-center bg-slate-50 dark:bg-zinc-950/70 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5">
            <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 mb-3 w-[156px] h-[156px] flex items-center justify-center">
              {origin ? (
                <QRCodeSVG value={adminUrl} size={132} level="M" />
              ) : (
                <div className="w-[132px] h-[132px] rounded-lg bg-slate-100 animate-pulse" />
              )}
            </div>
            <p className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              ¿Dónde está mi código?
            </p>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Escanea desde tu celular para abrir tu panel y copiar el código en{' '}
              <strong className="text-slate-700 dark:text-zinc-200">Pantallas → Dispositivo y Código</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
