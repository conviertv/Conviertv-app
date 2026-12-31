'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  ArrowRight,
  Copy,
  Check,
  Tv,
  KeyRound,
  Mail,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

interface RegisterTrialModalProps {
  open: boolean;
  onClose: () => void;
}

interface SuccessData {
  slug: string;
  businessName: string;
  ownerEmail: string;
  adminPin: string;
  firstScreenCode: string | null;
  emailQueued: boolean;
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 40);
}

export function RegisterTrialModal({ open, onClose }: RegisterTrialModalProps) {
  const [businessName, setBusinessName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEditedManually, setSlugEditedManually] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<SuccessData | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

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
    setBusinessName('');
    setSlug('');
    setSlugEditedManually(false);
    setOwnerEmail('');
    setPhone('');
    setError('');
    setSuccess(null);
    onClose();
  };

  const handleBusinessChange = (val: string) => {
    setBusinessName(val);
    if (!slugEditedManually) {
      setSlug(generateSlug(val));
    }
  };

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const finalSlug = (slug || generateSlug(businessName)).trim().toLowerCase();
    if (finalSlug.length < 2) {
      setError('Ingresa un nombre válido (al menos 2 caracteres).');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: businessName.trim(),
          slug: finalSlug,
          ownerEmail: ownerEmail.trim(),
          phone: phone.trim() || null,
          withDemoData: true,
        }),
      });

      const data = (await res.json()) as {
        slug?: string;
        businessName?: string;
        ownerEmail?: string;
        adminPin?: string;
        firstScreenCode?: string;
        emailQueued?: boolean;
        error?: string;
      };

      if (!res.ok || !data.slug) {
        setError(data.error || 'No pudimos crear tu cuenta. Revisa los datos e intenta de nuevo.');
        return;
      }

      setSuccess({
        slug: data.slug,
        businessName: data.businessName || businessName.trim(),
        ownerEmail: data.ownerEmail || ownerEmail.trim(),
        adminPin: data.adminPin || '000000',
        firstScreenCode: data.firstScreenCode ?? null,
        emailQueued: Boolean(data.emailQueued),
      });
    } catch {
      setError('Error de conexión con el servidor. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://conviertv.vercel.app';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Activa tu prueba gratis de 14 días"
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {!success ? (
          <div className="p-6 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/25">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    Activa tu prueba gratis de 14 días
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    Sin tarjeta · Para comercios, oficinas, escuelas y restaurantes
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="trial-business-name"
                  className="text-xs font-semibold text-slate-700 dark:text-zinc-300"
                >
                  Nombre de tu negocio, escuela u organización *
                </label>
                <input
                  id="trial-business-name"
                  name="businessName"
                  autoComplete="organization"
                  type="text"
                  required
                  autoFocus
                  value={businessName}
                  onChange={(e) => handleBusinessChange(e.target.value)}
                  placeholder="Ej. Café Central, Colegio Horizon o Farmacia Norte"
                  className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="trial-slug"
                  className="text-xs font-semibold text-slate-700 dark:text-zinc-300"
                >
                  Tu enlace personalizado (slug) *
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 overflow-hidden focus-within:border-blue-600 transition">
                  <span className="px-3 py-3 text-xs font-mono text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800 shrink-0">
                    /admin/
                  </span>
                  <input
                    id="trial-slug"
                    name="slug"
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugEditedManually(true);
                      setSlug(generateSlug(e.target.value));
                    }}
                    placeholder="mi-organizacion"
                    className="flex-1 bg-transparent px-3 py-3 text-sm font-mono text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Tus pantallas abrirán en <span className="font-mono text-slate-700 dark:text-zinc-300">/tv/{slug || 'mi-negocio'}</span> y tu QR en <span className="font-mono text-slate-700 dark:text-zinc-300">/m/{slug || 'mi-negocio'}</span>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="trial-owner-email"
                    className="text-xs font-semibold text-slate-700 dark:text-zinc-300"
                  >
                    Correo electrónico *
                  </label>
                  <input
                    id="trial-owner-email"
                    name="ownerEmail"
                    autoComplete="email"
                    type="email"
                    required
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="trial-phone"
                    className="text-xs font-semibold text-slate-700 dark:text-zinc-300"
                  >
                    WhatsApp de contacto (opcional)
                  </label>
                  <input
                    id="trial-phone"
                    name="phone"
                    autoComplete="tel"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="52 228 123 4567"
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600 transition"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !businessName.trim() || !ownerEmail.trim()}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition active:scale-[0.98]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Creando tu espacio...
                  </>
                ) : (
                  <>
                    Crear mi cuenta gratis <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="p-6 sm:p-7 space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    ¡Tu cuenta está lista!
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    {success.businessName} · 14 días de prueba activa
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* PIN de acceso */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-blue-600" /> Tu PIN Admin
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('pin', success.adminPin)}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1"
                  >
                    {copiedField === 'pin' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedField === 'pin' ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <p className="text-2xl font-mono font-black tracking-[0.2em] text-slate-900 dark:text-white">
                  {success.adminPin}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Guárdalo para futuros accesos.
                </p>
              </div>

              {/* Primer código de TV */}
              {success.firstScreenCode && (
                <div className="p-4 rounded-2xl bg-blue-600/5 dark:bg-blue-500/10 border border-blue-600/20 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 flex items-center gap-1">
                      <Tv className="w-3.5 h-3.5" /> Código TV 1
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('tv', success.firstScreenCode!)}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1"
                    >
                      {copiedField === 'tv' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedField === 'tv' ? 'Copiado' : 'Copiar'}
                    </button>
                  </div>
                  <p className="text-2xl font-mono font-black tracking-wider text-blue-600 dark:text-blue-400">
                    {success.firstScreenCode}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-zinc-400">
                    Úsalo en <span className="font-mono">/tv/{success.slug}</span>
                  </p>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs text-slate-600 dark:text-zinc-400 space-y-1">
              <p className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-zinc-200">
                <Mail className="w-3.5 h-3.5 text-blue-600" />
                {success.emailQueued
                  ? `Enviamos tus accesos a ${success.ownerEmail}`
                  : `Guarda tus accesos de ${success.ownerEmail}`}
              </p>
              <p className="font-mono text-[11px] truncate text-slate-500">
                Panel: {origin}/admin/{success.slug}
              </p>
            </div>

            {/* Entra directo al panel YA autenticado (sin pedir PIN otra vez) */}
            <Link
              href={`/admin/${success.slug}`}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition active:scale-[0.98]"
            >
              Entrar a mi panel de control <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
