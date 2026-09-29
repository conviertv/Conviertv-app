'use client';

import React from 'react';
import { Tenant, Screen, Product, PromoBanner } from '@/lib/types';
import { checkTenantLicense, getRenewalWhatsAppUrl } from '@/lib/license';
import {
  Settings,
  Lock,
  Store as StoreIcon,
  ShieldCheck,
  Mail,
  ExternalLink,
  Sparkles,
  UploadCloud,
  AlertTriangle,
  ImageIcon,
  Trash2,
  Save,
  QrCode,
  Tv,
  Smartphone,
  Eye,
  EyeOff,
  Copy,
  Check,
  Pencil,
  Zap,
  Tag,
  Package,
  MessageCircle,
} from 'lucide-react';
import Link from 'next/link';

interface SettingsTabProps {
  currentTenant: Tenant;
  screens: Screen[];
  banners: PromoBanner[];
  products: Product[];
  logoInput: string;
  setLogoInput: (val: string) => void;
  logoPreviewTheme: 'dark' | 'light';
  setLogoPreviewTheme: (val: 'dark' | 'light') => void;
  isSavingLogo: boolean;
  isUploadingLogo: boolean;
  logoUploadError: string | null;
  setLogoUploadError: (val: string | null) => void;
  logoDimensions: { width: number; height: number; isSquare: boolean } | null;
  handleLogoFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSaveLogo: (url: string) => void;
  showAdminPin: boolean;
  setShowAdminPin: (val: boolean) => void;
  newPinInput: string;
  setNewPinInput: (val: string) => void;
  isChangingPin: boolean;
  pinChangeOpen: boolean;
  setPinChangeOpen: (val: boolean) => void;
  pinError: string;
  setPinError: (val: string) => void;
  handleUpdatePin: () => void;
  copiedCode: string | null;
  handleCopyCode: (code: string) => void;
  onLock: () => void;
}

export function SettingsTab({
  currentTenant,
  screens,
  banners,
  products,
  logoInput,
  logoPreviewTheme,
  setLogoPreviewTheme,
  isSavingLogo,
  isUploadingLogo,
  logoUploadError,
  setLogoUploadError,
  logoDimensions,
  handleLogoFileChange,
  handleSaveLogo,
  showAdminPin,
  setShowAdminPin,
  newPinInput,
  setNewPinInput,
  isChangingPin,
  pinChangeOpen,
  setPinChangeOpen,
  pinError,
  setPinError,
  handleUpdatePin,
  copiedCode,
  handleCopyCode,
  onLock,
}: SettingsTabProps) {
  const lic = checkTenantLicense(currentTenant);
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Encabezado contextual móvil */}
      <div className="lg:hidden flex items-center justify-between gap-3 p-4 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">Configuración</h2>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">Identidad, logotipo y accesos</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLock}
          className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30 text-xs font-bold transition flex items-center gap-1.5"
        >
          <Lock className="w-3.5 h-3.5" /> Salir
        </button>
      </div>

      {/* Grid principal de configuración: 2 columnas en desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── COLUMNA IZQUIERDA (2 COLS): IDENTIDAD Y LOGOTIPO ── */}
        <div className="lg:col-span-2 space-y-6">

          {/* 1. NOMBRE DEL NEGOCIO (PROTEGIDO) */}
          <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                  <StoreIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">Nombre Comercial del Negocio</h3>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">Identificador público oficial de tu establecimiento</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                <Lock className="w-3 h-3 text-amber-500" /> Nombre Protegido
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="relative">
                <input
                  type="text"
                  readOnly
                  value={currentTenant.businessName}
                  className="w-full bg-slate-100/80 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl px-4 py-3 text-sm font-black text-slate-900 dark:text-white cursor-not-allowed select-all focus:outline-none"
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500">
                  <Lock className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Banner explicativo de protección */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950/70 border border-slate-200 dark:border-zinc-800/80 space-y-2.5 text-xs text-slate-600 dark:text-zinc-400">
              <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-zinc-200">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>¿Por qué no es editable directamente?</span>
              </div>
              <p className="leading-relaxed text-[11px]">
                El nombre comercial está vinculado a tus licencias de Smart TV, enlaces permanentes y certificados de transmisión. Para proteger tu cuenta contra accesos no autorizados y prevenir la transferencia indebida de licencias a terceros, los cambios de nombre requieren validación del titular.
              </p>
              <div className="pt-2 border-t border-slate-200/80 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium">
                  Válido únicamente para <strong>rebranding oficial</strong> o corrección de <strong>errores tipográficos</strong> (no transferible a terceros).
                </p>
                <a
                  href={`mailto:soporte@conviertv.com?subject=${encodeURIComponent(
                    `[Solicitud Rebranding / Corrección] - ${currentTenant.businessName} (${currentTenant.slug})`
                  )}&body=${encodeURIComponent(
                    `Estimado equipo de ConvierTV,\n\nSolicito la actualización del nombre comercial de mi negocio bajo los siguientes datos:\n\n• Nombre actual registrado: ${currentTenant.businessName}\n• Identificador (slug): ${currentTenant.slug}\n• Nuevo nombre solicitado: \n• Motivo del cambio: [Rebranding oficial / Corrección ortográfica]\n• Correo del titular registrado: ${currentTenant.ownerEmail || ''}\n• Teléfono registrado: ${currentTenant.phone || ''}\n\nNota: Confirmo que soy el titular legítimo de esta cuenta y que esta solicitud no corresponde a una venta o cesión de licencia a terceros.\n\nSaludos,\n${currentTenant.businessName}`
                  )}`}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 font-bold text-xs border border-slate-300 dark:border-transparent transition shadow-sm shrink-0 active:scale-95"
                >
                  <Mail className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Solicitar Cambio por Correo</span>
                  <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                </a>
              </div>
            </div>
          </div>

          {/* 2. LOGOTIPO OFICIAL DEL NEGOCIO */}
          <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">Logotipo Oficial del Negocio</h3>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">Se proyectará en tus Smart TVs, Catálogo QR y panel admin</p>
                </div>
              </div>
              {currentTenant.logoUrl && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                  <Check className="w-3 h-3 text-emerald-500" /> Logotipo Activo
                </span>
              )}
            </div>

            {/* Banner de REQUISITOS OBLIGATORIOS (1:1, PNG transparente, calidad) */}
            <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 space-y-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <h4 className="text-xs font-black text-amber-900 dark:text-amber-300">
                  Requisitos Clave para Transmisión en Pantallas
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-white/90 dark:bg-zinc-950/80 border border-amber-200/70 dark:border-amber-500/20 shadow-sm space-y-1">
                  <span className="font-black text-amber-700 dark:text-amber-400 text-xs block">
                    📐 Formato 1:1 Cuadrado
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-snug">
                    Debe tener la misma anchura y altura (ej: 512×512 px) para que encaje a la perfección sin recortarse ni estirarse.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/90 dark:bg-zinc-950/80 border border-amber-200/70 dark:border-amber-500/20 shadow-sm space-y-1">
                  <span className="font-black text-amber-700 dark:text-amber-400 text-xs block">
                    ✨ Formato PNG Transparente
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-snug">
                    Guarda tu archivo como <strong>PNG sin fondo</strong> para evitar recuadros o parches blancos sobre el fondo de la TV.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/90 dark:bg-zinc-950/80 border border-amber-200/70 dark:border-amber-500/20 shadow-sm space-y-1">
                  <span className="font-black text-amber-700 dark:text-amber-400 text-xs block">
                    🖥️ Nitidez & Calidad (≥ 512px)
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-snug">
                    Usa una resolución mínima de <strong>512×512 píxeles</strong> en alta calidad para verse nítido en pantallas 1080p y 4K.
                  </p>
                </div>
              </div>
            </div>

            {/* Zona de subida y previsualización */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
              {/* Lado A: Selector de archivo */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 block">
                  Cargar Archivo del Logo
                </label>
                <label className="border-2 border-dashed border-slate-300 dark:border-zinc-700 hover:border-amber-500 dark:hover:border-amber-400 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-50/50 hover:bg-amber-50/30 dark:bg-zinc-950/40 dark:hover:bg-zinc-950/80 group">
                  <input
                    type="file"
                    accept="image/png,image/webp,image/svg+xml,image/jpeg"
                    onChange={handleLogoFileChange}
                    disabled={isUploadingLogo || isSavingLogo}
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 group-hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2 transition">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                    {isUploadingLogo ? 'Subiendo archivo...' : 'Haz clic o arrastra tu PNG aquí'}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-zinc-500 mt-1">
                    PNG recomendado (fondo transparente), WebP o SVG (máx. 10MB)
                  </p>
                </label>

                {logoUploadError && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-[11px] font-bold text-amber-800 dark:text-amber-300 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                    <span>{logoUploadError}</span>
                  </div>
                )}
              </div>

              {/* Lado B: Previsualizador interactivo dual */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                    Previsualización en Pantalla
                  </label>
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setLogoPreviewTheme('dark')}
                      className={`px-2 py-0.5 rounded-lg font-bold transition ${
                        logoPreviewTheme === 'dark'
                          ? 'bg-zinc-950 text-amber-400 shadow-sm'
                          : 'text-slate-600 dark:text-zinc-400'
                      }`}
                    >
                      📺 Fondo TV
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogoPreviewTheme('light')}
                      className={`px-2 py-0.5 rounded-lg font-bold transition ${
                        logoPreviewTheme === 'light'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 dark:text-zinc-400'
                      }`}
                    >
                      📱 Fondo Claro
                    </button>
                  </div>
                </div>

                {/* Caja del preview */}
                <div
                  className={`rounded-2xl p-5 border flex flex-col items-center justify-center text-center min-h-[180px] transition-colors relative ${
                    logoPreviewTheme === 'dark'
                      ? 'bg-zinc-950 border-zinc-800 text-white'
                      : 'bg-slate-100 border-slate-200 text-slate-900'
                  }`}
                >
                  {logoInput.trim() ? (
                    <div className="space-y-3 flex flex-col items-center">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center p-1.5 border border-white/10 shadow-lg bg-black/10 backdrop-blur-sm overflow-hidden">
                        <img
                          src={logoInput.trim()}
                          alt="Logo preview"
                          className="w-full h-full object-contain"
                          onError={() => setLogoUploadError('No se pudo cargar la imagen desde la URL especificada.')}
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-black truncate max-w-[200px]">
                          {currentTenant.businessName}
                        </p>
                        {logoDimensions && (
                          <div className="flex items-center justify-center gap-1.5 mt-1 text-[10px]">
                            <span className="font-mono text-zinc-400">
                              {logoDimensions.width} × {logoDimensions.height} px
                            </span>
                            {logoDimensions.isSquare ? (
                              <span className="font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.2 rounded">
                                1:1 ✓
                              </span>
                            ) : (
                              <span className="font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.2 rounded">
                                No es 1:1
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 text-center text-slate-400 dark:text-zinc-500">
                      <div className="w-12 h-12 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 flex items-center justify-center mx-auto text-slate-400">
                        <ImageIcon className="w-5 h-5 opacity-50" />
                      </div>
                      <p className="text-xs font-bold">Sin logotipo configurado</p>
                      <p className="text-[10px]">Las Smart TVs mostrarán la inicial de tu negocio</p>
                    </div>
                  )}
                </div>

                {/* Botones de acción */}
                <div className="flex items-center gap-2 pt-1">
                  {currentTenant.logoUrl && (
                    <button
                      type="button"
                      onClick={() => handleSaveLogo('')}
                      disabled={isSavingLogo}
                      className="px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30 text-xs font-bold transition flex items-center gap-1.5 active:scale-95 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSaveLogo(logoInput.trim())}
                    disabled={isSavingLogo || isUploadingLogo || logoInput.trim() === (currentTenant.logoUrl || '')}
                    className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 font-black text-xs transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSavingLogo ? 'Guardando...' : 'Guardar Logotipo'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── COLUMNA DERECHA (1 COL): ACCESOS, SUSCRIPCIÓN Y SEGURIDAD ── */}
        <div className="space-y-6">

          {/* 3. ENLACES DIRECTOS DEL NEGOCIO */}
          <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                <QrCode className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">Accesos Directos</h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">Tus direcciones de transmisión</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              {/* URL Smart TV */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                    <Tv className="w-3 h-3 text-amber-500" /> Pantalla Smart TV
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopyCode(`${currentOrigin}/tv/${currentTenant.slug}`)}
                      className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline"
                    >
                      {copiedCode === `${currentOrigin}/tv/${currentTenant.slug}` ? '¡Copiado!' : 'Copiar'}
                    </button>
                    <span className="text-slate-300 dark:text-zinc-700">•</span>
                    <Link
                      href={`/tv/${currentTenant.slug}`}
                      target="_blank"
                      className="text-[10px] font-bold text-slate-600 dark:text-zinc-400 hover:text-amber-500 flex items-center gap-0.5"
                    >
                      Abrir <ExternalLink className="w-2.5 h-2.5" />
                    </Link>
                  </div>
                </div>
                <p className="font-mono font-bold text-slate-800 dark:text-zinc-200 truncate text-[11px]">
                  /tv/{currentTenant.slug}
                </p>
              </div>

              {/* URL Menú QR */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-emerald-500" /> Catálogo QR Móvil
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopyCode(`${currentOrigin}/m/${currentTenant.slug}`)}
                      className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline"
                    >
                      {copiedCode === `${currentOrigin}/m/${currentTenant.slug}` ? '¡Copiado!' : 'Copiar'}
                    </button>
                    <span className="text-slate-300 dark:text-zinc-700">•</span>
                    <Link
                      href={`/m/${currentTenant.slug}`}
                      target="_blank"
                      className="text-[10px] font-bold text-slate-600 dark:text-zinc-400 hover:text-amber-500 flex items-center gap-0.5"
                    >
                      Abrir <ExternalLink className="w-2.5 h-2.5" />
                    </Link>
                  </div>
                </div>
                <p className="font-mono font-bold text-slate-800 dark:text-zinc-200 truncate text-[11px]">
                  /m/{currentTenant.slug}
                </p>
              </div>
            </div>
          </div>

          {/* 4. CREDENCIALES & PIN DE ACCESO */}
          <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">PIN de Administrador</h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">Protege el acceso a este panel</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
                  PIN de 6 dígitos
                </span>
                <span className="text-xl font-mono font-black tracking-widest text-amber-600 dark:text-amber-400">
                  {showAdminPin ? (currentTenant.adminPin || '••••••') : '••••••'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowAdminPin(!showAdminPin)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition"
                  title={showAdminPin ? 'Ocultar PIN' : 'Mostrar PIN'}
                >
                  {showAdminPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                {currentTenant.adminPin && (
                  <button
                    type="button"
                    onClick={() => handleCopyCode(currentTenant.adminPin!)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-bold border border-amber-500/25 transition active:scale-95"
                  >
                    {copiedCode === currentTenant.adminPin ? (
                      <><Check className="w-3.5 h-3.5" /> Copiado</>
                    ) : (
                      <><Copy className="w-3.5 h-3.5" /> Copiar</>
                    )}
                  </button>
                )}
              </div>
            </div>

            {!pinChangeOpen ? (
              <button
                type="button"
                onClick={() => { setPinChangeOpen(true); setNewPinInput(''); setPinError(''); }}
                className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                <Pencil className="w-3.5 h-3.5" /> Cambiar mi PIN
              </button>
            ) : (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2.5">
                <label className="text-xs font-bold text-amber-900 dark:text-amber-300 block">
                  Ingresa tu nuevo PIN (6 dígitos):
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={newPinInput}
                  onChange={(e) => {
                    setNewPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setPinError('');
                  }}
                  placeholder="••••••"
                  className="w-full bg-white dark:bg-zinc-950 border border-amber-400 rounded-xl px-3 py-2 text-base font-mono font-bold tracking-widest text-center focus:outline-none"
                  autoFocus
                />
                {pinError && (
                  <p className="text-[11px] font-bold text-rose-500">{pinError}</p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setPinChangeOpen(false); setNewPinInput(''); }}
                    className="flex-1 py-1.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-zinc-800 text-xs font-bold transition text-slate-700 dark:text-zinc-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleUpdatePin}
                    disabled={isChangingPin || newPinInput.length !== 6}
                    className="flex-1 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 text-xs font-black transition shadow-sm"
                  >
                    {isChangingPin ? 'Actualizando...' : 'Guardar PIN'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 5. SUSCRIPCIÓN & RECURSOS ASIGNADOS */}
          <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">Suscripción & Capacidad</h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">Recursos autorizados para tu negocio</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-zinc-400 font-medium">Estado de membresía</span>
                <span className={`font-black uppercase text-[10px] px-2 py-0.5 rounded-full border ${
                  lic.isExpired
                    ? 'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-500/10 dark:text-rose-400'
                    : lic.isPaused
                    ? 'bg-sky-50 text-sky-700 border-sky-300 dark:bg-sky-500/10 dark:text-sky-400'
                    : currentTenant.licenseStatus === 'active'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-400'
                    : 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-500/10 dark:text-amber-400'
                }`}>
                  {lic.isExpired ? 'Vencida' : lic.isPaused ? 'Pausada' : currentTenant.licenseStatus === 'active' ? 'Activa' : `Prueba (${lic.daysRemaining}d)`}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-zinc-400 font-medium flex items-center gap-1.5">
                  <Tv className="w-3.5 h-3.5 text-blue-500" /> Pantallas Smart TV
                </span>
                <span className="font-mono font-black text-slate-900 dark:text-white">
                  {screens.length} / {currentTenant.maxScreens || 3} autorizadas
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-zinc-400 font-medium flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-amber-500" /> Cupo de Banners
                </span>
                <span className="font-mono font-black text-slate-900 dark:text-white">
                  {banners.length} / {currentTenant.maxBanners || 5} asignados
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-zinc-400 font-medium flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-emerald-500" /> Catálogo Digital
                </span>
                <span className="font-mono font-black text-slate-900 dark:text-white">
                  {products.length} productos activos
                </span>
              </div>
            </div>

            <a
              href={getRenewalWhatsAppUrl(currentTenant.businessName, currentTenant.licenseKey)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-95"
            >
              <MessageCircle className="w-4 h-4" /> Solicitar Banners o Pantallas Extra
            </a>
          </div>

          {/* 6. BLOQUEAR PANEL */}
          <div className="bg-white dark:bg-zinc-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-700 dark:text-zinc-300 shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">Seguridad de la Sesión</h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">Control de acceso del navegador</p>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">
              Si compartes este dispositivo o terminaste de editar tu catálogo, bloquea el panel para exigir el PIN de acceso.
            </p>

            <button
              type="button"
              onClick={onLock}
              className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-bold text-xs transition flex items-center justify-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" /> Bloquear Panel Ahora
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
