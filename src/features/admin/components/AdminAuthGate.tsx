'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Lock, Clipboard, Delete, Loader2, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/lib/theme';

interface AdminAuthGateProps {
  slug: string;
  onAuthenticated: () => void;
}

export function AdminAuthGate({ slug, onAuthenticated }: AdminAuthGateProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const pinRef = useRef('');
  const submittingRef = useRef(false);

  const submitPin = useCallback(
    async (code: string) => {
      if (code.length !== 6 || submittingRef.current) return;
      submittingRef.current = true;
      setLoading(true);
      setError('');
      try {
        const res = await fetch('/api/auth/admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug, pin: code }),
        });
        if (res.ok) {
          onAuthenticated();
        } else {
          const data = (await res.json()) as { error?: string };
          setError(data.error || 'PIN incorrecto');
          pinRef.current = '';
          setPin('');
        }
      } catch {
        setError('Error de conexión con el servidor.');
        pinRef.current = '';
        setPin('');
      } finally {
        submittingRef.current = false;
        setLoading(false);
      }
    },
    [slug, onAuthenticated],
  );

  const handleDigit = useCallback(
    (d: string) => {
      if (submittingRef.current || pinRef.current.length >= 6) return;
      setError('');
      const next = pinRef.current + d;
      pinRef.current = next;
      setPin(next);
      if (next.length === 6) {
        void submitPin(next);
      }
    },
    [submitPin],
  );

  const handleBackspace = useCallback(() => {
    if (submittingRef.current) return;
    const next = pinRef.current.slice(0, -1);
    pinRef.current = next;
    setPin(next);
  }, []);

  // Soporte completo de teclado físico en computadora
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (submittingRef.current) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace]);

  const handlePaste = async () => {
    if (submittingRef.current) return;
    try {
      const text = await navigator.clipboard.readText();
      const cleaned = text.replace(/\D/g, '').slice(0, 6);
      if (cleaned.length === 6) {
        pinRef.current = cleaned;
        setPin(cleaned);
        setError('');
        void submitPin(cleaned);
      } else if (cleaned.length > 0) {
        pinRef.current = cleaned;
        setPin(cleaned);
      } else {
        setError('No hay un PIN de 6 dígitos en el portapapeles.');
      }
    } catch {
      setError('No se pudo leer el portapapeles.');
    }
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white flex flex-col items-center justify-center p-4 relative">
      <div className="absolute top-5 right-5">
        <ThemeToggle variant="pill" size="sm" />
      </div>

      <div className="w-full max-w-xs bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl p-6 shadow-xl space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-600/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-extrabold">Panel de Control</h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
            Ingresa el PIN de 6 dígitos de{' '}
            <span className="font-mono font-bold text-slate-700 dark:text-zinc-200 whitespace-nowrap">
              /{slug}
            </span>
          </p>
        </div>

        {/* 6 puntos de PIN */}
        <div className="flex items-center justify-center gap-2.5 py-1" aria-label={`PIN ingresado: ${pin.length} de 6 dígitos`}>
          {Array.from({ length: 6 }).map((_, idx) => (
            <span
              key={idx}
              className={`w-3.5 h-3.5 rounded-full transition-all ${
                idx < pin.length
                  ? 'bg-blue-600 scale-110'
                  : 'bg-slate-200 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-center text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        {/* Teclado numérico */}
        <div className="grid grid-cols-3 gap-2">
          {keys.map((k, idx) =>
            k === '' ? (
              <div key={idx} />
            ) : k === '⌫' ? (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={handleBackspace}
                className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 flex items-center justify-center transition active:scale-95"
                aria-label="Borrar dígito"
              >
                <Delete className="w-4 h-4" />
              </button>
            ) : (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => handleDigit(k)}
                className="h-12 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-zinc-900 dark:hover:bg-blue-600 text-slate-900 dark:text-white font-bold text-base transition active:scale-95"
              >
                {k}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handlePaste}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-700 dark:text-blue-400 text-xs font-bold transition"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Verificando...
            </>
          ) : (
            <>
              <Clipboard className="w-4 h-4" /> Pegar PIN del portapapeles
            </>
          )}
        </button>

        <div className="pt-2 border-t border-slate-200/80 dark:border-zinc-800 text-center space-y-1.5">
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            ¿Olvidaste tu PIN? Revisa tu correo de bienvenida.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
