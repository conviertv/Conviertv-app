'use client';

import React, { useState } from 'react';
import {
  Tv,
  QrCode,
  BarChart3,
  Clock,
  Layers,
  Zap,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  Star,
  Monitor,
  Sparkles,
  Play,
  Plus,
  ShoppingBag,
  Wifi,
  X,
  Check,
} from 'lucide-react';
import { ThemeToggle } from '@/lib/theme';
import { RegisterTrialModal } from '@/components/RegisterTrialModal';
import { AccountLookupModal } from '@/components/AccountLookupModal';

// ─── WhatsApp CTAs por intención ──────────────────────────────────────────────
const WA_NUMBER = '5212281146267';
const waLink = (text: string) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

const WA_DEMO_URL = waLink(
  'Hola ConvierTV, quiero ver una demo en vivo del sistema para mi negocio.',
);
const WA_MONTHLY_URL = waLink(
  'Hola ConvierTV, me interesa activar el Plan Mensual ($249 MXN/mes) con hasta 3 pantallas.',
);
const WA_ANNUAL_URL = waLink(
  'Hola ConvierTV, me interesa contratar el Plan Anual ($2,490 MXN/año) con 2 meses gratis y hasta 3 pantallas.',
);
const WA_EXTRA_SCREEN_URL = waLink(
  'Hola ConvierTV, necesito agregar pantallas adicionales ($89 MXN c/u) a mi plan.',
);
const WA_SUPPORT_URL = waLink(
  'Hola ConvierTV, tengo una duda sobre compatibilidad o planes y me gustaría recibir orientación.',
);

// ─── Datos ────────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: Zap,
    title: 'Tiempo real desde tu celular',
    desc: 'Cambia precios, agrega o pausa artículos y actualiza tus pantallas al instante. Sin USB, sin cables, sin esperar.',
  },
  {
    icon: Layers,
    title: '5 plantillas + Videowall (2 a 4 TVs)',
    desc: 'Catálogo en Tarjetas, Banners Full-Screen, Video + Catálogo, Tablero / Lista, Reproductor / Live y fusión panorámica en hasta 4 pantallas.',
  },
  {
    icon: QrCode,
    title: 'Catálogo QR con pedidos WhatsApp',
    desc: 'Tus clientes escanean el QR en pantalla, exploran tu catálogo con buscador y envían su selección directo a tu WhatsApp.',
  },
  {
    icon: Clock,
    title: 'Programación por horarios',
    desc: 'Define qué secciones aparecen en mañana, tarde o noche (incluye horarios nocturnos). El sistema cambia automáticamente.',
  },
  {
    icon: BarChart3,
    title: 'Métricas reales de impacto',
    desc: 'Visualiza cuántos escaneos QR generan tus pantallas cada día y qué artículos consultan más tus clientes.',
  },
  {
    icon: Monitor,
    title: 'Hasta 8 pantallas por cuenta',
    desc: 'Tu plan incluye 3 pantallas listas para usar y puedes sumar pantallas extra cuando crezcas, hasta 8 pantallas totales.',
  },
];

const USE_CASES = [
  { emoji: '🍽️', label: 'Restaurantes y cafés' },
  { emoji: '🏪', label: 'Tiendas y comercios' },
  { emoji: '🎓', label: 'Escuelas y videowalls' },
  { emoji: '🏥', label: 'Clínicas y consultorios' },
  { emoji: '💇', label: 'Salones y spas' },
  { emoji: '🏨', label: 'Hoteles y recepciones' },
  { emoji: '🎪', label: 'Eventos y auditorios' },
  { emoji: '🏢', label: 'Oficinas y corporativos' },
];

const COMPATIBLE_TVS = [
  { name: 'Samsung Smart TV', note: 'Tizen — compatibilidad nativa excelente' },
  { name: 'LG Smart TV', note: 'webOS — compatibilidad nativa excelente' },
  { name: 'Sony Bravia / TCL / Hisense', note: 'Android TV y Google TV' },
  { name: 'Cualquier TV con navegador web', note: 'o por HDMI con Fire Stick / mini-PC (~$600 MXN)' },
];

const INCOMPATIBLE_TVS = [
  {
    name: 'Roku TV',
    note: 'Sistema cerrado que no incluye navegador web abierto.',
  },
];

const ALL_INCLUDED_FEATURES = [
  'Todas las herramientas incluidas (sin funciones bloqueadas)',
  'Hasta 3 pantallas incluidas de base',
  'Las 5 plantillas + Videowall sincronizado (2 a 4 TVs)',
  'Videos MP4/YouTube y banners en alta resolución',
  'Catálogo QR interactivo con carrito a WhatsApp',
  'Programación automática por horarios (dayparting)',
  'Métricas diarias de escaneos QR y vistas',
  'Soporte directo por WhatsApp y actualizaciones',
];

const PROBLEMS = [
  'Para cambiar un precio tienes que reeditar un video o imagen desde cero.',
  'Dependes de memorias USB que se pierden o fallan en el peor momento.',
  'No sabes cuántas personas realmente interactúan con tus pantallas.',
  'Tu imagen visual en tienda no refleja la calidad de tu negocio.',
];

const SOLUTIONS = [
  'Actualiza precios, promos y disponibilidad desde tu celular en segundos.',
  'Sincronización instantánea en la nube para 1 o hasta 8 pantallas.',
  'Mide escaneos QR y artículos más vistos en tiempo real.',
  'Diseño limpio, claro y moderno listo para cualquier giro.',
];

const MOCKUP_ITEMS = [
  { name: 'Matcha Latte Ceremonial', badge: 'NUEVO', price: '$85', orig: '$105', desc: 'Té verde ceremonial batido a mano con leche cremosa.' },
  { name: 'Croissant de Almendra', badge: 'POPULAR', price: '$65', orig: null, desc: 'Horneado diario con crema de almendra tostada.' },
  { name: 'Combo Mañana Studio', badge: '-20%', price: '$129', orig: '$160', desc: 'Bebida artesanal grande + pieza de repostería.' },
];

type PreviewMode = 'cards' | 'board' | 'video';

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [isTrialOpen, setIsTrialOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<PreviewMode>('cards');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white selection:bg-blue-600 selection:text-white">
      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-[#141418]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-2">
          {/* Wordmark */}
          <a href="#" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0d44e8] to-[#174ef2] text-white flex items-center justify-center shadow-md shadow-blue-600/25">
              <Tv className="w-4 h-4" />
            </div>
            <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              ConvierTV
            </span>
          </a>

          {/* Enlaces de navegación desktop */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-zinc-400">
            <a href="#funciones" className="hover:text-slate-900 dark:hover:text-white transition">
              Funciones
            </a>
            <a href="#compatibilidad" className="hover:text-slate-900 dark:hover:text-white transition">
              Compatibilidad
            </a>
            <a href="#planes" className="hover:text-slate-900 dark:hover:text-white transition">
              Planes
            </a>
          </nav>

          {/* Nav CTAs */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <ThemeToggle variant="icon" size="sm" />
            <button
              type="button"
              onClick={() => setIsLoginOpen(true)}
              className="inline-flex items-center justify-center text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition active:scale-95 cursor-pointer px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap"
            >
              <span className="sm:hidden">Entrar</span>
              <span className="hidden sm:inline">Iniciar sesión</span>
            </button>
            <button
              type="button"
              onClick={() => setIsTrialOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white transition active:scale-95 cursor-pointer px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-blue-600/25 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Probar gratis</span>
              <span className="hidden sm:inline">Prueba gratis 14 días</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-x-0 top-0 h-[540px] pointer-events-none bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(23,78,242,0.12),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(37,99,235,0.22),transparent_70%)]"
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-16 sm:pb-20 text-center relative">
          {/* Announcement badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 dark:bg-zinc-900 border border-slate-800 dark:border-zinc-700 text-white px-3.5 py-1.5 text-xs sm:text-sm font-semibold mb-7 shadow-sm">
            <Star className="w-3.5 h-3.5 text-blue-400 fill-blue-400 shrink-0" />
            <span>14 días gratis · sin tarjeta · todas las funciones</span>
          </div>

          {/* Display headline */}
          <h1 className="mx-auto max-w-3xl text-4xl sm:text-5xl lg:text-[60px] font-bold tracking-tight leading-[1.08] text-slate-950 dark:text-white mb-6">
            Tus pantallas,
            <br />
            <span className="inline-block bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 dark:from-blue-400 dark:via-blue-500 dark:to-sky-400 bg-clip-text text-transparent">
              trabajando por ti
            </span>
          </h1>

          {/* Supporting copy */}
          <p className="mx-auto max-w-xl text-base sm:text-lg text-slate-600 dark:text-zinc-400 leading-relaxed mb-9">
            Convierte cualquier Smart TV en cartelería digital profesional: catálogo dinámico,
            videos, videowalls de hasta 4 pantallas y menú QR con pedidos por WhatsApp. Todo desde
            tu celular, en segundos.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center max-w-md sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={() => setIsTrialOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-[15px] px-6 py-3.5 rounded-2xl shadow-lg shadow-blue-600/25 transition active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              Comenzar prueba gratis (14 días)
            </button>

            <a
              href={WA_DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white dark:bg-[#161618] hover:bg-slate-100 dark:hover:bg-zinc-900 text-slate-900 dark:text-white border border-slate-300 dark:border-zinc-700 font-semibold text-sm sm:text-[15px] px-6 py-3.5 rounded-2xl transition active:scale-95"
            >
              <Play className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              Ver demo por WhatsApp
            </a>
          </div>

          <p className="mt-5 text-xs sm:text-[13px] text-slate-500 dark:text-zinc-400">
            Desde $249 MXN/mes · Sin tarjeta de crédito · Cancela cuando quieras
          </p>

          {/* ── PRODUCT SHOWCASE VISUAL (Smart TV + Smartphone QR) ── */}
          <div className="mt-12 sm:mt-14 max-w-5xl mx-auto text-left">
            {/* Selector de vista interactiva */}
            <div className="flex items-center justify-center gap-1.5 mb-4 flex-wrap">
              {(
                [
                  { id: 'cards', label: 'Catálogo en Tarjetas' },
                  { id: 'board', label: 'Tablero / Lista' },
                  { id: 'video', label: 'Video + Catálogo' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setPreviewMode(mode.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    previewMode === mode.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
              {/* Smart TV Frame */}
              <div className="lg:col-span-9 rounded-3xl bg-zinc-950 p-2.5 sm:p-3.5 shadow-2xl border border-zinc-800">
                <div className="rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#0f0f12] border border-slate-200 dark:border-zinc-800">
                  {/* Contenido de pantalla simulada */}
                  <div className="p-3.5 sm:p-5 min-h-[240px] sm:min-h-[300px] flex flex-col justify-between gap-3">
                    {previewMode === 'cards' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                        {MOCKUP_ITEMS.map((item) => (
                          <div
                            key={item.name}
                            className="rounded-2xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col shadow-sm"
                          >
                            <div className="h-24 sm:h-28 bg-gradient-to-br from-blue-600/15 via-sky-500/10 to-slate-200/60 dark:from-blue-600/25 dark:via-indigo-900/30 dark:to-zinc-900 relative p-2.5 flex items-start justify-between">
                              <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold uppercase">
                                {item.badge}
                              </span>
                              <Sparkles className="w-5 h-5 text-blue-600/40 dark:text-blue-400/50 self-center mx-auto" />
                            </div>
                            <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                              <div>
                                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                                  {item.name}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
                                  {item.desc}
                                </p>
                              </div>
                              <div className="flex items-baseline gap-1.5 tabular-nums">
                                <span className="text-base font-black text-blue-600 dark:text-blue-400">
                                  {item.price}
                                </span>
                                {item.orig && (
                                  <span className="text-[11px] line-through text-slate-400">
                                    {item.orig}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {previewMode === 'board' && (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1">
                        <div className="sm:col-span-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-4 flex flex-col justify-between">
                          <span className="self-start px-2.5 py-0.5 rounded-lg bg-white/20 text-[10px] font-bold uppercase">
                            Destacado del día
                          </span>
                          <div className="mt-6">
                            <p className="text-lg font-extrabold leading-tight">Combo Mañana Studio</p>
                            <p className="text-xs text-blue-100 mt-1">
                              Bebida artesanal grande + pieza de repostería recién horneada.
                            </p>
                            <p className="text-2xl font-black mt-2 tabular-nums">$129 MXN</p>
                          </div>
                        </div>
                        <div className="sm:col-span-7 rounded-2xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 p-4 space-y-2.5">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400 border-b border-slate-200 dark:border-zinc-800 pb-2">
                            Bebidas y Repostería
                          </p>
                          {MOCKUP_ITEMS.map((item) => (
                            <div
                              key={item.name}
                              className="flex items-center justify-between gap-2 text-xs sm:text-sm pb-2 border-b border-dashed border-slate-200 dark:border-zinc-800 last:border-0 last:pb-0"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 dark:text-white truncate">
                                  {item.name}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                                  {item.desc}
                                </p>
                              </div>
                              <span className="font-extrabold text-blue-600 dark:text-blue-400 shrink-0 tabular-nums">
                                {item.price}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {previewMode === 'video' && (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1">
                        <div className="sm:col-span-7 rounded-2xl bg-gradient-to-br from-slate-900 via-[#152042] to-blue-700 text-white p-5 flex flex-col justify-between min-h-[180px]">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-bold">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                              Video 1080p en bucle
                            </span>
                            <Play className="w-4 h-4 text-blue-300" />
                          </div>
                          <div>
                            <p className="text-base sm:text-lg font-extrabold">
                              Tu marca en movimiento 24/7
                            </p>
                            <p className="text-xs text-blue-100/80 mt-1">
                              Sube videos MP4/WebM o reproduce enlaces de YouTube junto a tu catálogo.
                            </p>
                          </div>
                        </div>
                        <div className="sm:col-span-5 grid grid-cols-1 gap-2.5">
                          {MOCKUP_ITEMS.slice(0, 2).map((item) => (
                            <div
                              key={item.name}
                              className="rounded-xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 p-3 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase">
                                  {item.badge}
                                </span>
                                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                  {item.name}
                                </p>
                              </div>
                              <span className="text-sm font-black text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
                                {item.price}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Dock TV simulado */}
                  <div className="px-3.5 sm:px-5 py-2.5 bg-white dark:bg-[#141418] border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        A
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          Aura Café &amp; Studio
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                          Pantalla 1 · En vivo
                        </p>
                      </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-zinc-300 truncate">
                      <span>¡20% OFF en bebidas artesanales hoy!</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                        <Wifi className="w-3 h-3" /> En línea
                      </span>
                      <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-zinc-900 text-slate-900 dark:text-white font-mono text-xs font-bold tabular-nums">
                        13:45
                      </span>
                      <div className="w-7 h-7 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-slate-900">
                        <QrCode className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Smartphone QR Companion Frame */}
              <div className="lg:col-span-3 rounded-3xl bg-zinc-950 p-2 shadow-2xl border border-zinc-800 max-w-xs mx-auto w-full">
                <div className="rounded-2xl overflow-hidden bg-slate-50 dark:bg-[#0f0f12] border border-slate-200 dark:border-zinc-800 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                        A
                      </div>
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                        Catálogo QR
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                      Sincronizado
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {MOCKUP_ITEMS.slice(0, 2).map((item) => (
                      <div
                        key={item.name}
                        className="p-2 rounded-xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">
                            {item.price}
                          </p>
                        </div>
                        <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                          <Plus className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-blue-600 text-white px-3 py-2 flex items-center justify-between text-[11px] font-bold shadow-sm">
                    <span className="flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5" /> Mi selección (2)
                    </span>
                    <span className="tabular-nums">$150</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── GIROS COMPATIBLES (CHIPS COMPACTOS EN MÓVIL Y DESKTOP) ─────────── */}
      <div className="border-y border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#141418]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {USE_CASES.map((u) => (
            <span
              key={u.label}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300"
            >
              <span>{u.emoji}</span>
              <span>{u.label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── PROBLEMA → SOLUCIÓN ────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="grid sm:grid-cols-2 gap-6 items-stretch">
          {/* Problema */}
          <div className="h-full flex flex-col p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 shadow-sm">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400">
              El problema
            </p>
            <h2 className="mb-5 text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white leading-snug">
              ¿Sigues con una USB reproduciendo lo mismo en bucle?
            </h2>
            <ul className="space-y-3 flex-1">
              {PROBLEMS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm sm:text-[15px] text-slate-600 dark:text-zinc-400 leading-relaxed"
                >
                  <X className="w-4 h-4 text-rose-500 shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Solución */}
          <div className="h-full flex flex-col p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#161618] border border-blue-600/30 dark:border-blue-500/30 shadow-sm">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              La solución
            </p>
            <h2 className="mb-5 text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white leading-snug">
              Con ConvierTV lo cambias todo en segundos, desde donde estés.
            </h2>
            <ul className="space-y-3 flex-1">
              {SOLUTIONS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm sm:text-[15px] text-slate-600 dark:text-zinc-300 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────────────────── */}
      <section id="funciones" className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20 scroll-mt-20">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2">
          Qué incluye
        </p>
        <h2 className="text-center text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white mb-10 sm:mb-12">
          Todo lo que necesitas en un solo sistema
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="p-6 rounded-3xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 shadow-sm hover:border-blue-500/40 hover:-translate-y-0.5 transition-all"
              >
                <div className="w-11 h-11 rounded-2xl bg-blue-600/10 border border-blue-600/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-950 dark:text-white mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── TV COMPATIBILITY ───────────────────────────────────────────────── */}
      <section
        id="compatibilidad"
        className="bg-white dark:bg-[#141418] border-y border-slate-200 dark:border-zinc-800 py-16 sm:py-20 scroll-mt-20"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2">
            Compatibilidad
          </p>
          <h2 className="text-center text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white mb-3">
            ¿Con qué pantallas funciona?
          </h2>
          <p className="text-center mx-auto max-w-lg text-sm sm:text-base text-slate-600 dark:text-zinc-400 mb-10">
            ConvierTV corre directamente en el navegador web integrado de tu Smart TV, sin instalar
            software complicado ni comprar cajas costosas.
          </p>

          <div className="grid sm:grid-cols-2 gap-5 items-stretch">
            {/* Compatible */}
            <div className="h-full flex flex-col p-6 sm:p-7 rounded-3xl bg-slate-50 dark:bg-[#161618] border border-slate-200 dark:border-zinc-800">
              <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Compatible
              </p>
              <ul className="space-y-3.5 flex-1">
                {COMPATIBLE_TVS.map((tv) => (
                  <li key={tv.name} className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-sm font-bold text-slate-900 dark:text-white block">
                        {tv.name}
                      </span>
                      <span className="text-xs text-slate-600 dark:text-zinc-400">
                        {tv.note}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* No compatible + alternativa económica */}
            <div className="h-full flex flex-col justify-between p-6 sm:p-7 rounded-3xl bg-slate-50 dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 gap-6">
              <div>
                <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400">
                  <X className="w-4 h-4" /> No compatible directo
                </p>
                <ul className="space-y-3">
                  {INCOMPATIBLE_TVS.map((tv) => (
                    <li key={tv.name} className="flex items-start gap-3">
                      <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-sm font-bold text-slate-900 dark:text-white block">
                          {tv.name}
                        </span>
                        <span className="text-xs text-slate-600 dark:text-zinc-400">
                          {tv.note}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-zinc-300 leading-relaxed">
                  <strong className="text-blue-600 dark:text-blue-400">
                    ¿Tu pantalla no tiene navegador compatible?
                  </strong>{' '}
                  Con un Amazon Fire Stick, Chromecast con Google TV o mini-PC por HDMI (desde ~$600
                  MXN) funciona perfecto. Escríbenos y te orientamos.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRICING (MENSUAL $249 · ANUAL $2,490 · PANTALLA EXTRA $89 HASTA 8) ── */}
      <section id="planes" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 scroll-mt-20">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2">
          Planes simples y transparentes
        </p>
        <h2 className="text-center text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white mb-3">
          Todas las herramientas incluidas en ambos planes
        </h2>
        <p className="text-center mx-auto max-w-xl text-sm sm:text-base text-slate-600 dark:text-zinc-400 mb-10 sm:mb-12">
          Sin funciones ocultas ni módulos exclusivos. Empieza con 14 días gratis y luego elige
          pagar mensual o ahorrar 2 meses con el plan anual.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {/* 1. Prueba gratuita */}
          <div className="flex flex-col p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400 mb-2">
              Prueba gratuita
            </p>
            <div className="flex items-baseline gap-1.5 mb-1 tabular-nums">
              <span className="text-4xl font-extrabold text-slate-950 dark:text-white">$0</span>
              <span className="text-sm font-semibold text-slate-500 dark:text-zinc-400">MXN</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-6">
              14 días completos · sin tarjeta
            </p>

            <ul className="space-y-2.5 flex-1">
              {ALL_INCLUDED_FEATURES.slice(0, 6).map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-zinc-300"
                >
                  <Check className="w-4 h-4 text-slate-400 dark:text-zinc-500 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setIsTrialOpen(true)}
              className="mt-7 w-full py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-900 dark:text-white font-bold text-sm transition active:scale-95 cursor-pointer"
            >
              Comenzar prueba gratis
            </button>
          </div>

          {/* 2. Plan Mensual — $249 MXN */}
          <div className="flex flex-col p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2">
              Plan Mensual
            </p>
            <div className="flex items-baseline gap-1.5 mb-1 tabular-nums">
              <span className="text-4xl font-extrabold text-slate-950 dark:text-white">$249</span>
              <span className="text-sm font-semibold text-slate-500 dark:text-zinc-400">
                MXN / mes
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-6">
              Flexible mes a mes · incluye hasta 3 pantallas
            </p>

            <ul className="space-y-2.5 flex-1">
              {ALL_INCLUDED_FEATURES.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-zinc-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <a
              href={WA_MONTHLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 w-full py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              Activar Plan Mensual
            </a>
          </div>

          {/* 3. Plan Anual — $2,490 MXN (2 meses gratis) */}
          <div className="flex flex-col relative p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#161618] border-2 border-blue-600 shadow-xl shadow-blue-600/10">
            <div className="absolute -top-3.5 right-6 px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold uppercase tracking-wider shadow-md">
              Ahorra 2 meses · Popular
            </div>

            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2">
              Plan Anual
            </p>
            <div className="flex items-baseline gap-1.5 mb-1 tabular-nums">
              <span className="text-4xl font-extrabold text-slate-950 dark:text-white">$2,490</span>
              <span className="text-sm font-semibold text-slate-500 dark:text-zinc-400">
                MXN / año
              </span>
            </div>
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-6">
              Equivale a $207.50/mes · mismo acceso total + 3 pantallas
            </p>

            <ul className="space-y-2.5 flex-1">
              {ALL_INCLUDED_FEATURES.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-zinc-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <a
              href={WA_ANNUAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 w-full py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              Contratar Plan Anual
            </a>
          </div>
        </div>

        {/* Add-on transparente de pantallas adicionales */}
        <div className="mt-6 p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-blue-600/10 border border-blue-600/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-950 dark:text-white">
                ¿Necesitas más de 3 pantallas?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-0.5">
                Agrega cada pantalla extra por solo{' '}
                <strong className="text-slate-900 dark:text-white">$89 MXN</strong> adicionales,
                hasta un límite máximo de{' '}
                <strong className="text-slate-900 dark:text-white">8 pantallas totales</strong> en
                tu cuenta.
              </p>
            </div>
          </div>

          <a
            href={WA_EXTRA_SCREEN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-700 dark:text-blue-400 font-bold text-xs sm:text-sm whitespace-nowrap transition shrink-0"
          >
            <Plus className="w-4 h-4" /> Solicitar pantalla extra
          </a>
        </div>
      </section>

      {/* ── STUDIO BLACK CTA BAND ──────────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#0f0f12] via-[#121629] to-[#174ef2] text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4">
            ¿Listo para que tus pantallas trabajen por ti?
          </h2>
          <p className="mx-auto max-w-md text-sm sm:text-base text-slate-300 leading-relaxed mb-9">
            Empieza hoy sin costo. En menos de 2 minutos tu cuenta estará lista para proyectar tu
            catálogo, promos o avisos en tiempo real.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center max-w-md sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={() => setIsTrialOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-950 font-bold text-sm sm:text-[15px] px-7 py-3.5 rounded-2xl shadow-lg transition active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-blue-600" />
              Crear mi cuenta gratis ahora
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={WA_SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-sm sm:text-[15px] px-6 py-3.5 rounded-2xl transition active:scale-95"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              Atención por WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ── MODALES DE REGISTRO Y ACCESO ────────────────────────────────────── */}
      <RegisterTrialModal open={isTrialOpen} onClose={() => setIsTrialOpen(false)} />
      <AccountLookupModal open={isLoginOpen} onClose={() => setIsLoginOpen(false)} />

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#141418] py-8 px-4 sm:px-6 text-center text-xs text-slate-500 dark:text-zinc-400">
        <p>
          © {new Date().getFullYear()} ConvierTV · Cartelería Digital Inteligente y Catálogo QR ·
          Todos los derechos reservados
        </p>
      </footer>
    </div>
  );
}
