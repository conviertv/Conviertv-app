'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Tv,
  Smartphone,
  QrCode,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Layers,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { Store } from '@/lib/store';

export default function HomePage() {
  const router = useRouter();
  const [pinCode, setPinCode] = useState('');
  const [pinError, setPinError] = useState('');

  const handlePairByPin = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    const screen = Store.getScreenByPairingCode(pinCode);
    if (screen) {
      const tenant = Store.getTenants().find((t) => t.id === screen.tenantId);
      if (tenant) {
        router.push(`/tv/${tenant.slug}`);
        return;
      }
    }
    setPinError('Código PIN no encontrado o expirado. Prueba con TV-8421');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans flex flex-col justify-between selection:bg-amber-500 selection:text-zinc-950">
      {/* HEADER */}
      <header className="border-b border-zinc-800/80 px-6 py-4 flex items-center justify-between bg-zinc-900/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-zinc-950 shadow-lg shadow-amber-500/20">
            <Tv className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight">Pantalla TV & Cartelera Digital</h1>
            <p className="text-[11px] text-zinc-400">Plataforma Low-Cost para Smart TVs y Restaurantes</p>
          </div>
        </div>

        <Link
          href="/superadmin"
          className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-amber-400 transition bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-xl shadow"
        >
          <ShieldCheck className="w-4 h-4 text-amber-500" /> SuperAdmin
        </Link>
      </header>

      {/* HERO & VINCULACIÓN POR PIN */}
      <main className="max-w-5xl mx-auto px-6 py-12 w-full space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Modelo 100% Sin Costos Fijos
          </div>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Digital Signage y Menús en Vivo para Smart TV
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
            Sincronización en tiempo real desde el celular, 4 plantillas dinámicas y menú interactivo por código QR.
          </p>
        </div>

        {/* MÓDULO DE VINCULACIÓN POR PIN (SIMULACIÓN SMART TV) */}
        <div className="max-w-md mx-auto bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 shadow-2xl">
          <div className="flex items-center gap-2 text-sm font-black text-amber-400 mb-1">
            <KeyRound className="w-4 h-4" /> Vincular Smart TV mediante PIN
          </div>
          <p className="text-xs text-zinc-400 mb-4">
            Ingresa el código que aparece en tu pantalla (Código demo: <strong className="text-white font-mono">TV-8421</strong>):
          </p>
          <form onSubmit={handlePairByPin} className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.toUpperCase())}
                placeholder="Ej. TV-8421"
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-sm font-mono text-center tracking-widest text-amber-400 placeholder-zinc-600 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow-lg transition"
              >
                Conectar
              </button>
            </div>
            {pinError && <p className="text-xs text-rose-400 font-medium">{pinError}</p>}
          </form>
        </div>

        {/* ACCESOS DIRECTOS A LOS 4 ROLES DEL SISTEMA */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tarjeta 1: Vista TV */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex flex-col justify-between hover:border-zinc-700 transition group shadow-xl">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 transition-transform">
                <Tv className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white">1. Vista Smart TV</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Pantalla en vivo con las 4 plantillas maestras: <strong>SUPER</strong> (cinta dinámica), <strong>BANNERS</strong> (1080p), <strong>CADENA</strong> (video 50/50) y <strong>REPRODUCTOR</strong> (comedor).
              </p>
            </div>
            <Link
              href="/tv/tacos-el-guero"
              className="mt-6 inline-flex items-center justify-between w-full px-4 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-amber-400 border border-zinc-700 shadow"
            >
              Abrir Pantalla TV <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Tarjeta 2: Panel Admin Móvil */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex flex-col justify-between hover:border-zinc-700 transition group shadow-xl">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white">2. Panel Dueño (PWA)</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Control móvil táctil para pausar productos ("Agotado" en 1 toque), editar precios numéricos, cambiar de plantilla y actualizar la marquesina.
              </p>
            </div>
            <Link
              href="/admin"
              className="mt-6 inline-flex items-center justify-between w-full px-4 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-emerald-400 border border-zinc-700 shadow"
            >
              Abrir Panel Móvil <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Tarjeta 3: Menú Móvil QR */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex flex-col justify-between hover:border-zinc-700 transition group shadow-xl">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4 group-hover:scale-110 transition-transform">
                <QrCode className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white">3. Menú Cliente (QR)</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Catálogo móvil extendido de solo lectura: buscador en vivo, popup de bienvenida, ofertas del mes y cero enredos con comandas.
              </p>
            </div>
            <Link
              href="/m/tacos-el-guero"
              className="mt-6 inline-flex items-center justify-between w-full px-4 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-rose-400 border border-zinc-700 shadow"
            >
              Abrir Menú QR <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-zinc-900 py-6 px-6 text-center text-xs text-zinc-500">
        <p>Sistema de Cartelera Digital & Menú Board • Arquitectura Serverless / Cero Costo Fijo</p>
      </footer>
    </div>
  );
}
