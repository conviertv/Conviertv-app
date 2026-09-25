'use client';

import React, { useState, useEffect } from 'react';
import {
  Tv,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Lock,
  ArrowRight,
  X,
  Loader2,
  RefreshCw,
  Mail,
  Phone,
  Store,
  Globe,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

interface RegisterTrialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SuccessData {
  businessName: string;
  slug: string;
  adminPin: string;
  ownerEmail: string;
  firstScreenCode?: string;
  emailSent?: boolean;
}

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

function generateRandomPin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function RegisterTrialModal({ isOpen, onClose }: RegisterTrialModalProps) {
  const [businessName, setBusinessName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [adminPin, setAdminPin] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<SuccessData | null>(null);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Inicializar PIN aleatorio una sola vez al abrir el modal
  useEffect(() => {
    if (isOpen) {
      // Si el campo aún no tiene valor al abrir, generamos uno por defecto
      setAdminPin((prev) => (prev ? prev : generateRandomPin()));
    } else {
      // Reset al cerrar si no hubo éxito
      if (!successData) {
        setErrorMsg('');
      }
    }
  }, [isOpen, successData]);

  // Actualizar slug automáticamente al escribir el nombre si no ha sido editado a mano
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setBusinessName(val);
    if (!slugManuallyEdited) {
      setSlug(generateSlug(val));
    }
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlugManuallyEdited(true);
    setSlug(generateSlug(e.target.value));
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!businessName.trim()) {
      setErrorMsg('Indica el nombre de tu negocio');
      return;
    }

    const cleanSlug = generateSlug(slug || businessName);
    if (!cleanSlug || cleanSlug.length < 3) {
      setErrorMsg('El enlace de tu negocio debe tener al menos 3 caracteres');
      return;
    }

    if (!ownerEmail.trim() || !ownerEmail.includes('@')) {
      setErrorMsg('Ingresa un correo electrónico válido para recibir tus credenciales');
      return;
    }

    if (!adminPin || adminPin.length !== 6 || !/^\d{6}$/.test(adminPin)) {
      setErrorMsg('El PIN de acceso debe tener exactamente 6 dígitos numéricos');
      return;
    }

    setIsLoading(true);

    try {
      // 1. Crear el tenant con prueba de 14 días y sin datos demo (comienza 100% de cero)
      const res = await fetch('/api/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: businessName.trim(),
          slug: cleanSlug,
          ownerEmail: ownerEmail.trim(),
          phone: phone.trim() || null,
          adminPin,
          licenseStatus: 'active',
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          maxScreens: 3,
          maxBanners: 10,
          isPremiumEnabled: true,
          withDemoData: false, // 100% desde cero sin productos ni datos de muestra
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Ocurrió un error al crear tu negocio. Intenta con otro enlace.');
        setIsLoading(false);
        return;
      }

      // 2. Intentar enviar correo de bienvenida con credenciales (no bloqueante)
      let emailSent = false;
      try {
        const emailRes = await fetch('/api/tenants/send-welcome', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tenantId: data.id }),
        });
        emailSent = emailRes.ok;
      } catch {
        // En caso de que Resend no esté configurado en local, no bloquea el flujo
      }

      // Obtener el código de la primera pantalla si viene en la respuesta o asignar el predeterminado
      setSuccessData({
        businessName: data.businessName,
        slug: data.slug,
        adminPin: data.adminPin || adminPin,
        ownerEmail: data.ownerEmail,
        emailSent,
      });
    } catch {
      setErrorMsg('Error de conexión con el servidor. Verifica tu conexión e intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setSuccessData(null);
    setBusinessName('');
    setSlug('');
    setSlugManuallyEdited(false);
    setOwnerEmail('');
    setPhone('');
    setAdminPin(generateRandomPin());
    setErrorMsg('');
    onClose();
  };

  if (!isOpen) return null;

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://convierte.tv';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) {
          handleResetAndClose();
        }
      }}
    >
      <div className="bg-[#14161f] border border-white/[0.1] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 text-white my-8 animate-in fade-in zoom-in-95 duration-200 relative">
        {/* Botón cerrar */}
        <button
          type="button"
          onClick={handleResetAndClose}
          disabled={isLoading}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white flex items-center justify-center transition"
          title="Cerrar"
        >
          <X className="w-4 h-4" />
        </button>

        {/* ── ESTADO 1: FORMULARIO DE REGISTRO ──────────────────────────────── */}
        {!successData ? (
          <div>
            {/* Header del modal */}
            <div className="text-left space-y-1.5 pr-8">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" /> 14 Días Gratis · Sin Tarjeta
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                Activa tu Pantalla Inteligente
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Ingresa los datos de tu negocio para generar tu panel de control y conectar tus Smart TVs en segundos.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-start gap-2.5 text-rose-300 text-xs mt-4">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <p className="leading-snug">{errorMsg}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              {/* 1. Nombre del Negocio */}
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1.5 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-amber-400" /> Nombre de tu Negocio:
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={handleNameChange}
                  placeholder="Ej. Tacos El Pastorcito / Café Roma / Zapatería Nova"
                  disabled={isLoading}
                  className="w-full bg-[#10121a] border border-white/[0.08] rounded-2xl px-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition"
                />
              </div>

              {/* 2. Enlace / Slug personalizado */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-amber-400" /> Enlace web de tu negocio:
                  </label>
                  <span className="text-[10px] text-zinc-500">Puedes editarlo</span>
                </div>
                <div className="flex items-center bg-[#10121a] border border-white/[0.08] rounded-2xl px-3 py-1.5 focus-within:border-amber-400 transition">
                  <span className="text-xs text-zinc-500 font-mono select-none pr-1">
                    convierte.tv/
                  </span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={handleSlugChange}
                    placeholder="mi-negocio"
                    disabled={isLoading}
                    className="w-full bg-transparent text-xs text-amber-300 font-mono font-bold focus:outline-none"
                  />
                </div>
                <p className="text-[10px] text-zinc-500 mt-1">
                  Tu panel estará en:{' '}
                  <span className="text-zinc-400 font-mono">
                    /admin/{slug || 'tu-negocio'}
                  </span>
                </p>
              </div>

              {/* 3. Correo del Dueño */}
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-400" /> Correo electrónico:
                </label>
                <input
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  disabled={isLoading}
                  className="w-full bg-[#10121a] border border-white/[0.08] rounded-2xl px-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition"
                />
                <p className="text-[10px] text-zinc-500 mt-1">
                  Te enviaremos aquí tus credenciales y enlaces directos.
                </p>
              </div>

              {/* 4. Teléfono / WhatsApp y PIN de 6 dígitos en 2 columnas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-amber-400" /> WhatsApp / Teléfono:
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej. 228 114 6267"
                    disabled={isLoading}
                    className="w-full bg-[#10121a] border border-white/[0.08] rounded-2xl px-3.5 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition font-mono"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-amber-400" /> PIN de Acceso:
                    </label>
                    <button
                      type="button"
                      onClick={() => setAdminPin(generateRandomPin())}
                      className="text-[10px] text-amber-400 hover:text-amber-300 flex items-center gap-0.5 transition"
                      title="Generar otro PIN"
                    >
                      <RefreshCw className="w-2.5 h-2.5" /> Nuevo
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={adminPin}
                    onChange={(e) => setAdminPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    disabled={isLoading}
                    className="w-full bg-[#10121a] border border-white/[0.08] rounded-2xl px-3.5 py-3 text-xs text-amber-400 font-mono font-black text-center tracking-widest focus:outline-none focus:border-amber-400 transition"
                  />
                </div>
              </div>

              {/* Botón de envío */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-zinc-950 font-black text-sm transition shadow-xl shadow-amber-500/25 active:scale-95 flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Creando tu cuenta y pantallas...</span>
                  </>
                ) : (
                  <>
                    <span>Activar Prueba Gratuita (14 Días)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-4 text-[11px] text-zinc-500 pt-1">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Sin tarjeta de crédito
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> 3 pantallas incluidas
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Cancela cuando quieras
                </span>
              </div>
            </form>
          </div>
        ) : (
          /* ── ESTADO 2: PANTALLA DE ÉXITO CON CREDENCIALES ────────────────── */
          <div className="text-center space-y-5 animate-in fade-in duration-300">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/10">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                14 Días de Prueba Activos
              </span>
              <h3 className="text-2xl font-black text-white">¡Tu negocio está listo!</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                Hemos activado ConvierTV para <strong className="text-white">{successData.businessName}</strong> con 3 pantallas listas para transmitir.
              </p>
            </div>

            {/* Tarjeta de accesos */}
            <div className="p-4 rounded-2xl bg-[#10121a] border border-white/[0.08] text-left space-y-3.5">
              {/* 1. Panel de Administración */}
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400 block">
                    Panel de Administración:
                  </span>
                  <span className="text-xs font-mono font-bold text-white">
                    /admin/{successData.slug}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy('adminUrl', `${currentOrigin}/admin/${successData.slug}`)}
                    className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 text-xs transition"
                    title="Copiar URL del panel"
                  >
                    {copiedKey === 'adminUrl' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <Link
                    href={`/admin/${successData.slug}`}
                    target="_blank"
                    className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 text-xs transition"
                    title="Abrir panel"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* 2. PIN de Seguridad */}
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400 block">
                    PIN de Acceso (6 dígitos):
                  </span>
                  <span className="text-sm font-mono font-black text-amber-400 tracking-wider">
                    {successData.adminPin}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('pin', successData.adminPin)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 text-xs transition font-bold"
                >
                  {copiedKey === 'pin' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar PIN</span>
                    </>
                  )}
                </button>
              </div>

              {/* 3. Tu Pantalla Smart TV */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400 block">
                    Abre en tu Smart TV:
                  </span>
                  <span className="text-xs font-mono font-bold text-zinc-300">
                    /tv/{successData.slug}
                  </span>
                </div>
                <Link
                  href={`/tv/${successData.slug}`}
                  target="_blank"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 text-xs transition font-bold"
                >
                  <Tv className="w-3.5 h-3.5 text-amber-400" />
                  <span>Probar TV</span>
                </Link>
              </div>
            </div>

            {successData.emailSent ? (
              <p className="text-[11px] text-emerald-400 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Te enviamos tus credenciales a{' '}
                <strong className="text-white">{successData.ownerEmail}</strong>
              </p>
            ) : (
              <p className="text-[11px] text-zinc-400">
                Guarda tu PIN <strong className="text-amber-400 font-mono">{successData.adminPin}</strong> para iniciar sesión.
              </p>
            )}

            {/* Botón principal para ir al panel */}
            <div className="space-y-2 pt-2">
              <Link
                href={`/admin/${successData.slug}`}
                className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-sm transition shadow-xl shadow-amber-500/25 active:scale-95 flex items-center justify-center gap-2"
              >
                <span>Entrar a mi Panel de Control</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-2.5 rounded-xl text-zinc-400 hover:text-white text-xs font-bold transition"
              >
                Cerrar ventana
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
