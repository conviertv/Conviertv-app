'use client';

import React, { useState } from 'react';
import Link from 'next/link';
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
} from 'lucide-react';
import { RegisterTrialModal } from '@/components/RegisterTrialModal';

// ─── WhatsApp CTA ─────────────────────────────────────────────────────────────
const WA_NUMBER = '5212281146267';
const WA_MESSAGE = encodeURIComponent(
  'Hola, quiero conocer más sobre ConvierTV y activar mi prueba gratuita de 14 días para mi negocio.'
);
const WA_URL = `https://wa.me/${WA_NUMBER}?text=${WA_MESSAGE}`;

// ─── Data ─────────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: Zap,
    title: 'Tiempo real desde tu celular',
    desc: 'Cambia precios, agrega o pausa productos y actualiza tu pantalla al instante. Sin USB, sin cables, sin esperar.',
  },
  {
    icon: Layers,
    title: '4 plantillas de display',
    desc: 'SUPER (carrusel de productos), BANNERS (imágenes full-screen), CADENA (video + menú) y REPRODUCTOR (pantalla de comedor).',
  },
  {
    icon: QrCode,
    title: 'Catálogo QR interactivo',
    desc: 'Tus clientes escanean el QR y acceden a tu catálogo completo con buscador en vivo. Tu portal, tu imagen.',
  },
  {
    icon: Clock,
    title: 'Programación por horarios',
    desc: 'Configura qué categorías y plantillas aparecen en desayuno, comida y cena. El sistema lo cambia solo.',
  },
  {
    icon: BarChart3,
    title: 'Métricas reales',
    desc: 'Cuántas personas escanearon tu QR, qué productos visitan más. Datos para saber qué te genera más ventas.',
  },
  {
    icon: Monitor,
    title: 'Múltiples pantallas',
    desc: 'Controla varias TVs con distintas configuraciones desde el mismo panel. Ideal para sucursales o eventos.',
  },
];

const USE_CASES = [
  { emoji: '🍽️', label: 'Restaurantes y cafeterías' },
  { emoji: '🏪', label: 'Tiendas y abarrotes' },
  { emoji: '🍺', label: 'Bares y antros' },
  { emoji: '🏨', label: 'Hoteles y lobbies' },
  { emoji: '🎪', label: 'Eventos y exposiciones' },
  { emoji: '🏢', label: 'Corporativos y oficinas' },
  { emoji: '💇', label: 'Salones de belleza y spas' },
  { emoji: '🏥', label: 'Clínicas y consultorios' },
];

const COMPATIBLE_TVS = [
  { name: 'Samsung Smart TV', note: 'Tizen — excelente compatibilidad' },
  { name: 'LG Smart TV', note: 'webOS — excelente compatibilidad' },
  { name: 'Sony Bravia', note: 'Android TV / Google TV' },
  { name: 'TCL', note: 'Android TV / Google TV' },
  { name: 'Hisense', note: 'Android TV / Google TV' },
  { name: 'Cualquier TV con navegador web', note: 'o con HDMI + Fire Stick / mini-PC (~$600 MXN)' },
];

const INCOMPATIBLE_TVS = [
  {
    name: 'Roku',
    note: 'sistema cerrado, no permite apps web externas',
  },
];

const TRIAL_FEATURES = [
  'Todas las funciones incluidas',
  'Hasta 3 pantallas conectadas',
  'Panel admin completo',
  'Catálogo QR para tus clientes',
  'Sin tarjeta de crédito',
];

const ANNUAL_FEATURES = [
  'Todo lo de la prueba gratuita',
  'Pantallas ilimitadas del plan',
  'Módulo premium (video en bucle)',
  'Programación de horarios (dayparting)',
  'Métricas de escaneos y productos',
  'Soporte directo por WhatsApp',
  'Actualizaciones incluidas',
];

const PROBLEMS = [
  'Para cambiar un precio tienes que reeditar el video completo.',
  'No sabes cuántas personas realmente miran tus pantallas.',
  'No puedes actualizarlo de noche desde tu casa.',
  'Tu imagen visual no refleja lo profesional que es tu negocio.',
];

const SOLUTIONS = [
  'Edita precios, productos y promos desde tu teléfono en segundos.',
  'Ve cuántos escaneos QR generó tu pantalla hoy.',
  'Actualiza y programa tu contenido desde donde estés, cuando quieras.',
  'Imagen profesional que conecta con el cliente desde el primer vistazo.',
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [isTrialOpen, setIsTrialOpen] = useState(false);

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-amber-500 selection:text-zinc-950">

      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-zinc-950 shadow-lg shadow-amber-500/20">
              <Tv className="w-5 h-5" />
            </div>
            <span className="text-base font-black tracking-tight">ConvierTV</span>
          </div>

          <button
            type="button"
            onClick={() => setIsTrialOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black transition shadow-lg shadow-amber-500/20 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Prueba gratis 14 días
          </button>
        </div>
      </header>

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-6">
          <Star className="w-3 h-3" /> 14 días gratis · sin tarjeta · sin complicaciones
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight mb-6">
          Tus pantallas,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">
            trabajando por ti
          </span>
        </h1>

        <p className="text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-10">
          ConvierTV convierte cualquier Smart TV en una pantalla de comunicación profesional:
          menú digital, promociones, videos y catálogo QR interactivo.
          Todo desde tu celular, en tiempo real, sin técnicos.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            type="button"
            onClick={() => setIsTrialOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-sm transition shadow-2xl shadow-amber-500/30 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            Comenzar prueba gratis (14 días)
          </button>

          <a
            href={WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white font-bold text-sm transition"
          >
            <MessageCircle className="w-5 h-5 text-emerald-400" />
            Dudas por WhatsApp
          </a>

          <Link
            href="/tv/tacos-el-guero"
            target="_blank"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white font-bold text-sm transition"
          >
            <Tv className="w-4 h-4 text-amber-400" />
            Ver demo
          </Link>
        </div>
      </section>

      {/* ── PROBLEMA → SOLUCIÓN ────────────────────────────────────────────── */}
      <section className="border-y border-zinc-800/60 bg-zinc-900/40 py-16">
        <div className="max-w-5xl mx-auto px-6 grid sm:grid-cols-2 gap-12 items-start">
          {/* Problema */}
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-rose-400 mb-3">
              El problema
            </p>
            <h2 className="text-2xl font-black text-white mb-5">
              ¿Sigues con una USB reproduciendo lo mismo en bucle?
            </h2>
            <ul className="space-y-3">
              {PROBLEMS.map((item) => (
                <li key={item} className="flex gap-3 text-sm text-zinc-400">
                  <span className="mt-0.5 text-rose-500 shrink-0 font-bold">✕</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Solución */}
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-emerald-400 mb-3">
              La solución
            </p>
            <h2 className="text-2xl font-black text-white mb-5">
              Con ConvierTV lo cambias todo en segundos, desde donde estés.
            </h2>
            <ul className="space-y-3">
              {SOLUTIONS.map((item) => (
                <li key={item} className="flex gap-3 text-sm text-zinc-400">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <p className="text-center text-xs font-black uppercase tracking-widest text-amber-400 mb-2">
          Qué incluye
        </p>
        <h2 className="text-center text-3xl font-black text-white mb-12">
          Todo lo que necesitas en un sistema
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-zinc-900 border border-zinc-800 hover:border-amber-500/30 rounded-3xl p-6 transition group"
              >
                <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-black text-white mb-1.5">{f.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── PARA QUIÉN ES ──────────────────────────────────────────────────── */}
      <section className="border-y border-zinc-800/60 bg-zinc-900/40 py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-xs font-black uppercase tracking-widest text-amber-400 mb-2">
            Para quién es
          </p>
          <h2 className="text-3xl font-black text-white mb-4">
            Si tienes una pantalla, ConvierTV es para ti
          </h2>
          <p className="text-zinc-400 text-sm max-w-2xl mx-auto mb-10">
            Cualquier negocio o espacio donde la comunicación visual importe: desde un restaurante
            familiar hasta una cadena corporativa, un evento o una organización.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {USE_CASES.map((u) => (
              <div
                key={u.label}
                className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-4 flex flex-col items-center gap-2 transition"
              >
                <span className="text-2xl">{u.emoji}</span>
                <p className="text-xs font-bold text-zinc-300 text-center leading-tight">{u.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TV COMPATIBILITY ───────────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <p className="text-center text-xs font-black uppercase tracking-widest text-amber-400 mb-2">
          Compatibilidad
        </p>
        <h2 className="text-center text-3xl font-black text-white mb-4">
          ¿Con qué TVs funciona?
        </h2>
        <p className="text-center text-sm text-zinc-400 max-w-xl mx-auto mb-10">
          ConvierTV corre directamente en el navegador web integrado de tu Smart TV.
          La gran mayoría de las marcas populares son compatibles.
        </p>
        <div className="grid sm:grid-cols-2 gap-5">
          {/* Compatible */}
          <div className="bg-zinc-900 border border-emerald-500/20 rounded-3xl p-6">
            <p className="text-xs font-black uppercase tracking-widest text-emerald-400 mb-5 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Compatible
            </p>
            <ul className="space-y-3">
              {COMPATIBLE_TVS.map((tv) => (
                <li key={tv.name} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-sm font-bold text-white">{tv.name}</span>
                    {tv.note && (
                      <span className="text-zinc-400 text-xs block leading-tight mt-0.5">
                        {tv.note}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* No compatible */}
          <div className="bg-zinc-900 border border-rose-500/20 rounded-3xl p-6">
            <p className="text-xs font-black uppercase tracking-widest text-rose-400 mb-5 flex items-center gap-2">
              <span className="font-bold">✕</span> No compatible
            </p>
            <ul className="space-y-3">
              {INCOMPATIBLE_TVS.map((tv) => (
                <li key={tv.name} className="flex items-start gap-3">
                  <span className="text-rose-500 shrink-0 mt-0.5 font-bold">✕</span>
                  <div>
                    <span className="text-sm font-bold text-white">{tv.name}</span>
                    {tv.note && (
                      <span className="text-zinc-400 text-xs block leading-tight mt-0.5">
                        {tv.note}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 p-4 rounded-2xl bg-zinc-800/60 border border-zinc-700">
              <p className="text-xs text-zinc-400 leading-relaxed">
                <span className="text-amber-400 font-bold">¿No tienes Smart TV compatible?</span>{' '}
                No hay problema. Un Amazon Fire Stick, Google Chromecast o mini-PC conectado
                por HDMI lo resuelve desde ~$600 MXN. Pregúntanos y te orientamos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRICING ────────────────────────────────────────────────────────── */}
      <section className="border-y border-zinc-800/60 bg-zinc-900/40 py-20">
        <div className="max-w-4xl mx-auto px-6">
          <p className="text-center text-xs font-black uppercase tracking-widest text-amber-400 mb-2">
            Planes
          </p>
          <h2 className="text-center text-3xl font-black text-white mb-3">
            Simple y transparente
          </h2>
          <p className="text-center text-sm text-zinc-400 mb-12 max-w-md mx-auto">
            Empieza gratis, sin compromisos. Cuando veas el resultado, el plan anual se paga solo.
          </p>

          <div className="grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {/* Prueba gratuita */}
            <div className="bg-zinc-900 border border-zinc-700 rounded-3xl p-7 flex flex-col">
              <p className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-1">
                Prueba gratuita
              </p>
              <div className="flex items-end gap-1 mt-1 mb-1">
                <span className="text-4xl font-black text-white">$0</span>
              </div>
              <p className="text-xs text-zinc-500 mb-7">14 días · sin tarjeta</p>
              <ul className="space-y-2.5 flex-1">
                {TRIAL_FEATURES.map((f) => (
                  <li key={f} className="flex gap-2.5 text-xs text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setIsTrialOpen(true)}
                className="mt-7 w-full py-3.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-black text-xs transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                Comenzar prueba gratis
              </button>
            </div>

            {/* Plan Anual */}
            <div className="bg-zinc-900 border-2 border-amber-500/60 rounded-3xl p-7 flex flex-col relative overflow-hidden shadow-2xl shadow-amber-500/10">
              <div className="absolute top-4 right-4 text-[10px] font-black bg-amber-500 text-zinc-950 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Más popular
              </div>
              <p className="text-xs font-black uppercase tracking-widest text-amber-400 mb-1">
                Plan Anual
              </p>
              <div className="flex items-end gap-1 mt-1 mb-1">
                <span className="text-4xl font-black text-white">$1,500</span>
                <span className="text-sm text-zinc-400 mb-1">MXN</span>
              </div>
              <p className="text-xs text-zinc-500 mb-7">al año · ~$125/mes</p>
              <ul className="space-y-2.5 flex-1">
                {ANNUAL_FEATURES.map((f) => (
                  <li key={f} className="flex gap-2.5 text-xs text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href={WA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 block text-center py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs transition shadow-lg shadow-amber-500/20 active:scale-95"
              >
                Quiero el plan anual — WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ──────────────────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
          ¿Listo para que tus pantallas trabajen por ti?
        </h2>
        <p className="text-zinc-400 text-sm mb-10 max-w-xl mx-auto leading-relaxed">
          Empieza hoy sin costo. En menos de 2 minutos tu negocio estará creado
          y listo para mostrar tu menú o tus promos en tiempo real.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            type="button"
            onClick={() => setIsTrialOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-base transition shadow-2xl shadow-amber-500/30 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            Crear mi cuenta gratis ahora
            <ArrowRight className="w-5 h-5" />
          </button>

          <a
            href={WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white font-bold text-sm transition"
          >
            <MessageCircle className="w-5 h-5 text-emerald-400" />
            Atención por WhatsApp
          </a>
        </div>
      </section>

      {/* ── MODAL DE AUTO-REGISTRO ──────────────────────────────────────────── */}
      <RegisterTrialModal
        isOpen={isTrialOpen}
        onClose={() => setIsTrialOpen(false)}
      />

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-zinc-900 py-8 px-6 text-center text-xs text-zinc-600">
        <p>
          © {new Date().getFullYear()} ConvierTV · Digital Signage &amp; Menú Interactivo ·
          Todos los derechos reservados
        </p>
      </footer>
    </div>
  );
}
