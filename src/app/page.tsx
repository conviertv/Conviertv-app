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
  Play,
  ChevronRight,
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
    <div
      className="min-h-screen bg-white text-black selection:bg-[#0d44e8] selection:text-white"
      style={{ fontFamily: 'var(--font-inter), ui-sans-serif, system-ui, -apple-system, sans-serif' }}
    >

      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/90 backdrop-blur-md px-6"
        style={{ height: '60px', display: 'flex', alignItems: 'center' }}
      >
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between">
          {/* Wordmark */}
          <div className="flex items-center gap-2.5">
            <div
              className="flex items-center justify-center text-white"
              style={{
                width: 36,
                height: 36,
                borderRadius: 9,
                background: 'linear-gradient(135deg, #0d44e8 0%, #174ef2 100%)',
                boxShadow: 'rgba(13,68,232,0.25) 0px 4px 12px -2px',
              }}
            >
              <Tv className="w-4 h-4" />
            </div>
            <span
              className="text-[#161618]"
              style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.2px' }}
            >
              ConvierTV
            </span>
          </div>

          {/* Nav CTA */}
          <button
            type="button"
            onClick={() => setIsTrialOpen(true)}
            className="inline-flex items-center gap-1.5 text-white transition active:scale-95 cursor-pointer"
            style={{
              background: '#0d44e8',
              borderRadius: 14,
              paddingInline: 16,
              paddingBlock: 8,
              fontSize: 14,
              fontWeight: 550,
              border: '1px solid rgba(255,255,255,0.18)',
              boxShadow: 'rgba(4,24,85,0.28) 0px 2px 6px -1px, rgba(66,174,247,0.48) 0px 6px 14px 0px inset',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Prueba gratis 14 días
          </button>
        </div>
      </header>

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center relative">
        {/* Atmospheric blue glow behind hero */}
        <div
          className="absolute inset-x-0 top-0 pointer-events-none"
          style={{
            height: 520,
            background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(13,68,232,0.07) 0%, transparent 70%)',
          }}
          aria-hidden="true"
        />

        {/* Announcement badge */}
        <div
          className="inline-flex items-center gap-2 text-white mb-8"
          style={{
            background: '#0f0f12',
            borderRadius: 14,
            paddingBlock: 8,
            paddingLeft: 8,
            paddingRight: 13,
            fontSize: 14,
            fontWeight: 550,
            letterSpacing: '0.14px',
          }}
        >
          <Star className="w-3.5 h-3.5 text-[#174ef2]" />
          14 días gratis · sin tarjeta · sin complicaciones
        </div>

        {/* Display headline */}
        <h1
          className="text-[#000000] mx-auto mb-6"
          style={{
            fontSize: 'clamp(40px, 6vw, 60px)',
            fontWeight: 600,
            lineHeight: 1.1,
            letterSpacing: '-1.2px',
            maxWidth: 760,
          }}
        >
          Tus pantallas,{' '}
          <span
            style={{
              backgroundImage: 'linear-gradient(90deg, #161618 0%, #161618 60%, #174ef2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            trabajando por ti
          </span>
        </h1>

        {/* Supporting copy */}
        <p
          className="mx-auto mb-10"
          style={{
            color: '#6a6a6b',
            fontSize: 18,
            fontWeight: 450,
            lineHeight: 1.67,
            maxWidth: 560,
          }}
        >
          ConvierTV convierte cualquier Smart TV en una pantalla de comunicación profesional:
          menú digital, promociones, videos y catálogo QR interactivo.
          Todo desde tu celular, en tiempo real, sin técnicos.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          {/* Primary — Electric Capture Blue */}
          <button
            type="button"
            onClick={() => setIsTrialOpen(true)}
            className="inline-flex items-center justify-center gap-2 text-white transition active:scale-95 cursor-pointer"
            style={{
              background: '#0d44e8',
              borderRadius: 14,
              paddingInline: 24,
              paddingBlock: 14,
              fontSize: 15,
              fontWeight: 550,
              border: '1px solid rgba(255,255,255,0.18)',
              boxShadow: 'rgba(4,24,85,0.28) 0px 2px 6px -1px, rgba(66,174,247,0.48) 0px 6px 14px 0px inset',
              minWidth: 220,
            }}
          >
            <Sparkles className="w-4 h-4" />
            Comenzar prueba gratis (14 días)
          </button>

          {/* Secondary — White Outline */}
          <a
            href={WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 transition hover:border-[#161618]/40 active:scale-95"
            style={{
              background: '#ffffff',
              color: '#161618',
              border: '1px solid #161618',
              borderRadius: 14,
              paddingInline: 20,
              paddingBlock: 14,
              fontSize: 15,
              fontWeight: 450,
              minWidth: 190,
            }}
          >
            <Play className="w-4 h-4" strokeWidth={1.5} />
            Ver demo por WhatsApp
          </a>
        </div>

        {/* Guarantee line */}
        <p
          className="mt-6"
          style={{ color: '#6a6a6b', fontSize: 13, fontWeight: 450 }}
        >
          Sin tarjeta de crédito · Cancela cuando quieras · Soporte incluido
        </p>
      </section>

      {/* ── TRUST LOGO STRIP ───────────────────────────────────────────────── */}
      <div className="border-y border-black/[0.06]">
        <div className="max-w-4xl mx-auto px-6 py-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {USE_CASES.map((u) => (
            <span
              key={u.label}
              style={{ color: '#6a6a6b', fontSize: 13, fontWeight: 550 }}
            >
              {u.emoji} {u.label}
            </span>
          ))}
        </div>
      </div>

      {/* ── PROBLEMA → SOLUCIÓN ────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="grid sm:grid-cols-2 gap-10 items-start">
          {/* Problema */}
          <div
            className="p-7"
            style={{
              background: '#ffffff',
              borderRadius: 20,
              boxShadow: 'rgba(22,22,24,0.02) 0px 7px 20px -8px, rgba(22,22,24,0.02) 0px 29px 33px -4px, rgba(22,22,24,0.05) 0px 22px 30px -8px, rgba(22,22,24,0.06) 0px 0px 0px 1px',
            }}
          >
            <p
              className="mb-3 uppercase tracking-widest"
              style={{ color: '#ef4444', fontSize: 13, fontWeight: 550 }}
            >
              El problema
            </p>
            <h2
              className="mb-5 text-[#000000]"
              style={{ fontSize: 'clamp(22px,3vw,26px)', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.4px' }}
            >
              ¿Sigues con una USB reproduciendo lo mismo en bucle?
            </h2>
            <ul className="space-y-3">
              {PROBLEMS.map((item) => (
                <li key={item} className="flex gap-3" style={{ fontSize: 15, fontWeight: 450, color: '#6a6a6b', lineHeight: 1.5 }}>
                  <span style={{ color: '#ef4444', fontWeight: 600, flexShrink: 0, marginTop: 2 }}>✕</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Solución */}
          <div
            className="p-7"
            style={{
              background: '#ffffff',
              borderRadius: 20,
              boxShadow: 'rgba(22,22,24,0.02) 0px 7px 20px -8px, rgba(22,22,24,0.02) 0px 29px 33px -4px, rgba(22,22,24,0.05) 0px 22px 30px -8px, rgba(22,22,24,0.06) 0px 0px 0px 1px',
            }}
          >
            <p
              className="mb-3 uppercase tracking-widest"
              style={{ color: '#059669', fontSize: 13, fontWeight: 550 }}
            >
              La solución
            </p>
            <h2
              className="mb-5 text-[#000000]"
              style={{ fontSize: 'clamp(22px,3vw,26px)', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.4px' }}
            >
              Con ConvierTV lo cambias todo en segundos, desde donde estés.
            </h2>
            <ul className="space-y-3">
              {SOLUTIONS.map((item) => (
                <li key={item} className="flex gap-3" style={{ fontSize: 15, fontWeight: 450, color: '#6a6a6b', lineHeight: 1.5 }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#059669', marginTop: 2 }} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        {/* Section heading */}
        <p
          className="text-center uppercase tracking-widest mb-2"
          style={{ color: '#0d44e8', fontSize: 13, fontWeight: 550 }}
        >
          Qué incluye
        </p>
        <h2
          className="text-center text-[#000000] mb-12"
          style={{ fontSize: 'clamp(28px,4vw,40px)', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.8px' }}
        >
          Todo lo que necesitas en un sistema
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="group transition-all hover:-translate-y-0.5"
                style={{
                  background: '#ffffff',
                  borderRadius: 20,
                  padding: 24,
                  boxShadow: 'rgba(22,22,24,0.02) 0px 7px 20px -8px, rgba(22,22,24,0.02) 0px 29px 33px -4px, rgba(22,22,24,0.05) 0px 22px 30px -8px, rgba(22,22,24,0.06) 0px 0px 0px 1px',
                }}
              >
                {/* Icon container */}
                <div
                  className="flex items-center justify-center mb-4"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 9999,
                    background: 'rgba(13,68,232,0.06)',
                    border: '1px solid rgba(13,68,232,0.12)',
                  }}
                >
                  <Icon className="w-5 h-5" style={{ color: '#0d44e8' }} />
                </div>
                <h3
                  className="mb-2 text-[#161618]"
                  style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.4 }}
                >
                  {f.title}
                </h3>
                <p
                  style={{ fontSize: 14, fontWeight: 450, color: '#6a6a6b', lineHeight: 1.6 }}
                >
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── TV COMPATIBILITY ───────────────────────────────────────────────── */}
      <section className="bg-[#f9f9fb] border-y border-black/[0.06] py-20">
        <div className="max-w-4xl mx-auto px-6">
          <p
            className="text-center uppercase tracking-widest mb-2"
            style={{ color: '#0d44e8', fontSize: 13, fontWeight: 550 }}
          >
            Compatibilidad
          </p>
          <h2
            className="text-center text-[#000000] mb-4"
            style={{ fontSize: 'clamp(28px,4vw,40px)', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.8px' }}
          >
            ¿Con qué TVs funciona?
          </h2>
          <p
            className="text-center mx-auto mb-12"
            style={{ color: '#6a6a6b', fontSize: 16, fontWeight: 450, lineHeight: 1.6, maxWidth: 500 }}
          >
            ConvierTV corre directamente en el navegador web integrado de tu Smart TV.
            La gran mayoría de las marcas populares son compatibles.
          </p>

          <div className="grid sm:grid-cols-2 gap-5">
            {/* Compatible */}
            <div
              style={{
                background: '#ffffff',
                borderRadius: 20,
                padding: 28,
                boxShadow: 'rgba(22,22,24,0.02) 0px 7px 20px -8px, rgba(22,22,24,0.02) 0px 29px 33px -4px, rgba(22,22,24,0.05) 0px 22px 30px -8px, rgba(22,22,24,0.06) 0px 0px 0px 1px',
              }}
            >
              <p
                className="mb-5 flex items-center gap-2 uppercase tracking-widest"
                style={{ color: '#059669', fontSize: 13, fontWeight: 550 }}
              >
                <CheckCircle2 className="w-4 h-4" />
                Compatible
              </p>
              <ul className="space-y-3">
                {COMPATIBLE_TVS.map((tv) => (
                  <li key={tv.name} className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#059669' }} />
                    <div>
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#161618' }}>{tv.name}</span>
                      {tv.note && (
                        <span style={{ color: '#6a6a6b', fontSize: 13, display: 'block', marginTop: 2 }}>
                          {tv.note}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* No compatible */}
            <div
              style={{
                background: '#ffffff',
                borderRadius: 20,
                padding: 28,
                boxShadow: 'rgba(22,22,24,0.02) 0px 7px 20px -8px, rgba(22,22,24,0.02) 0px 29px 33px -4px, rgba(22,22,24,0.05) 0px 22px 30px -8px, rgba(22,22,24,0.06) 0px 0px 0px 1px',
              }}
            >
              <p
                className="mb-5 flex items-center gap-2 uppercase tracking-widest"
                style={{ color: '#ef4444', fontSize: 13, fontWeight: 550 }}
              >
                <span style={{ fontWeight: 700 }}>✕</span> No compatible
              </p>
              <ul className="space-y-3">
                {INCOMPATIBLE_TVS.map((tv) => (
                  <li key={tv.name} className="flex items-start gap-3">
                    <span style={{ color: '#ef4444', fontWeight: 700, flexShrink: 0, marginTop: 2 }}>✕</span>
                    <div>
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#161618' }}>{tv.name}</span>
                      {tv.note && (
                        <span style={{ color: '#6a6a6b', fontSize: 13, display: 'block', marginTop: 2 }}>
                          {tv.note}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <div
                className="mt-6 p-4"
                style={{
                  background: '#f9f9fb',
                  borderRadius: 14,
                  border: '1px solid rgba(22,22,24,0.08)',
                }}
              >
                <p style={{ fontSize: 13, color: '#6a6a6b', lineHeight: 1.6 }}>
                  <span style={{ color: '#0d44e8', fontWeight: 600 }}>¿No tienes Smart TV compatible?</span>{' '}
                  No hay problema. Un Amazon Fire Stick, Google Chromecast o mini-PC conectado
                  por HDMI lo resuelve desde ~$600 MXN. Pregúntanos y te orientamos.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRICING ────────────────────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <p
          className="text-center uppercase tracking-widest mb-2"
          style={{ color: '#0d44e8', fontSize: 13, fontWeight: 550 }}
        >
          Planes
        </p>
        <h2
          className="text-center text-[#000000] mb-3"
          style={{ fontSize: 'clamp(28px,4vw,40px)', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.8px' }}
        >
          Simple y transparente
        </h2>
        <p
          className="text-center mx-auto mb-12"
          style={{ color: '#6a6a6b', fontSize: 16, fontWeight: 450, lineHeight: 1.6, maxWidth: 380 }}
        >
          Empieza gratis, sin compromisos. Cuando veas el resultado, el plan anual se paga solo.
        </p>

        <div className="grid sm:grid-cols-2 gap-5 max-w-2xl mx-auto">
          {/* Prueba gratuita */}
          <div
            className="flex flex-col"
            style={{
              background: '#ffffff',
              borderRadius: 20,
              padding: 28,
              boxShadow: 'rgba(22,22,24,0.02) 0px 7px 20px -8px, rgba(22,22,24,0.02) 0px 29px 33px -4px, rgba(22,22,24,0.05) 0px 22px 30px -8px, rgba(22,22,24,0.06) 0px 0px 0px 1px',
            }}
          >
            <p
              className="uppercase tracking-widest mb-1"
              style={{ color: '#6a6a6b', fontSize: 13, fontWeight: 550 }}
            >
              Prueba gratuita
            </p>
            <div className="flex items-end gap-1 mt-1 mb-1">
              <span style={{ fontSize: 40, fontWeight: 600, color: '#000000', lineHeight: 1 }}>$0</span>
            </div>
            <p style={{ fontSize: 13, color: '#6a6a6b', marginBottom: 24 }}>14 días · sin tarjeta</p>
            <ul className="space-y-2.5 flex-1">
              {TRIAL_FEATURES.map((f) => (
                <li key={f} className="flex gap-2.5" style={{ fontSize: 14, color: '#161618' }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#6a6a6b' }} />
                  {f}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setIsTrialOpen(true)}
              className="mt-7 w-full flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer"
              style={{
                paddingBlock: 12,
                borderRadius: 14,
                background: '#f4f4f5',
                border: '1px solid #e4e4e7',
                color: '#161618',
                fontSize: 14,
                fontWeight: 550,
              }}
            >
              Comenzar prueba gratis
            </button>
          </div>

          {/* Plan Anual */}
          <div
            className="flex flex-col relative overflow-hidden"
            style={{
              background: '#ffffff',
              borderRadius: 20,
              padding: 28,
              border: '2px solid #0d44e8',
              boxShadow: 'rgba(13,68,232,0.12) 0px 8px 32px -4px, rgba(22,22,24,0.06) 0px 0px 0px 1px',
            }}
          >
            {/* Popular badge */}
            <div
              className="absolute top-4 right-4 text-white"
              style={{
                background: '#0d44e8',
                borderRadius: 14,
                paddingBlock: 4,
                paddingInline: 10,
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
              }}
            >
              Más popular
            </div>

            <p
              className="uppercase tracking-widest mb-1"
              style={{ color: '#0d44e8', fontSize: 13, fontWeight: 550 }}
            >
              Plan Anual
            </p>
            <div className="flex items-end gap-1 mt-1 mb-1">
              <span style={{ fontSize: 40, fontWeight: 600, color: '#000000', lineHeight: 1 }}>$1,500</span>
              <span style={{ fontSize: 14, color: '#6a6a6b', marginBottom: 4 }}>MXN</span>
            </div>
            <p style={{ fontSize: 13, color: '#6a6a6b', marginBottom: 24 }}>al año · ~$125/mes</p>
            <ul className="space-y-2.5 flex-1">
              {ANNUAL_FEATURES.map((f) => (
                <li key={f} className="flex gap-2.5" style={{ fontSize: 14, color: '#161618' }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#0d44e8' }} />
                  {f}
                </li>
              ))}
            </ul>
            <a
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 flex items-center justify-center gap-2 text-white transition active:scale-95"
              style={{
                paddingBlock: 12,
                borderRadius: 14,
                background: '#0d44e8',
                border: '1px solid rgba(255,255,255,0.18)',
                fontSize: 14,
                fontWeight: 550,
                boxShadow: 'rgba(4,24,85,0.28) 0px 2px 6px -1px, rgba(66,174,247,0.48) 0px 6px 14px 0px inset',
              }}
            >
              <MessageCircle className="w-4 h-4" />
              Quiero el plan anual — WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ── STUDIO BLACK BAND ──────────────────────────────────────────────── */}
      <section
        style={{
          background: '#0f0f12',
          backgroundImage: 'linear-gradient(90deg, #0f0f12 0%, #0f0f12 60%, #174ef2 100%)',
        }}
      >
        <div className="max-w-3xl mx-auto px-6 py-24 text-center">
          <h2
            className="text-white mx-auto mb-4"
            style={{
              fontSize: 'clamp(28px,4vw,40px)',
              fontWeight: 600,
              lineHeight: 1.2,
              letterSpacing: '-0.8px',
              maxWidth: 640,
            }}
          >
            ¿Listo para que tus pantallas trabajen por ti?
          </h2>
          <p
            className="mx-auto mb-10"
            style={{
              color: 'rgba(255,255,255,0.55)',
              fontSize: 16,
              fontWeight: 450,
              lineHeight: 1.6,
              maxWidth: 460,
            }}
          >
            Empieza hoy sin costo. En menos de 2 minutos tu negocio estará creado
            y listo para mostrar tu menú o tus promos en tiempo real.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <button
              type="button"
              onClick={() => setIsTrialOpen(true)}
              className="inline-flex items-center justify-center gap-2 text-white transition active:scale-95 cursor-pointer"
              style={{
                background: '#0d44e8',
                borderRadius: 14,
                paddingInline: 28,
                paddingBlock: 14,
                fontSize: 15,
                fontWeight: 550,
                border: '1px solid rgba(255,255,255,0.18)',
                boxShadow: 'rgba(4,24,85,0.28) 0px 2px 6px -1px, rgba(66,174,247,0.48) 0px 6px 14px 0px inset',
                minWidth: 240,
              }}
            >
              <Sparkles className="w-4 h-4" />
              Crear mi cuenta gratis ahora
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 transition active:scale-95"
              style={{
                background: 'transparent',
                color: 'rgba(255,255,255,0.75)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 14,
                paddingInline: 20,
                paddingBlock: 14,
                fontSize: 15,
                fontWeight: 450,
                minWidth: 190,
              }}
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              Atención por WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ── MODAL DE AUTO-REGISTRO ──────────────────────────────────────────── */}
      <RegisterTrialModal
        isOpen={isTrialOpen}
        onClose={() => setIsTrialOpen(false)}
      />

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer
        className="border-t border-black/[0.06] py-8 px-6 text-center"
        style={{ color: '#6a6a6b', fontSize: 13, fontWeight: 450 }}
      >
        <p>
          © {new Date().getFullYear()} ConvierTV · Digital Signage &amp; Menú Interactivo ·
          Todos los derechos reservados
        </p>
      </footer>
    </div>
  );
}
