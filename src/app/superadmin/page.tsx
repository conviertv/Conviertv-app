'use client';

import React, { useState, useEffect } from 'react';
import { Tenant } from '@/lib/types';
import {
  ShieldCheck,
  Building,
  CheckCircle,
  Clock,
  Sparkles,
  PlusCircle,
  ExternalLink,
  Tv,
  Smartphone,
  QrCode,
  Calendar,
} from 'lucide-react';
import Link from 'next/link';

export default function SuperAdminPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);

  const loadData = async () => {
    try {
      const res = await fetch('/api/tenants');
      if (res.ok) {
        const data = await res.json();
        setTenants(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error cargando tenants:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleActivateLicense = async (tenantId: string) => {
    if (!confirm('¿Confirmas la activación de la licencia por 365 días ($1,500 MXN)?')) return;
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    const res = await fetch(`/api/tenants/${tenantId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licenseStatus: 'active', licenseExpiresAt: expiresAt }),
    });
    if (res.ok) {
      alert('¡Licencia anual activada con éxito!');
      loadData();
    }
  };

  const handleTogglePremium = async (tenantId: string, current: boolean) => {
    await fetch(`/api/tenants/${tenantId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPremiumEnabled: !current }),
    });
    loadData();
  };

  const handleAddQuota = async (tenantId: string, currentMax: number) => {
    await fetch(`/api/tenants/${tenantId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ maxBanners: currentMax + 5 }),
    });
    alert('¡Se agregaron 5 espacios adicionales de banners a la cuenta!');
    loadData();
  };

  const handleResetDefaults = async () => {
    if (!confirm('¿Restaurar todos los datos a la versión inicial de demostración? Se recargarán platillos, categorías y pantallas demo.')) return;
    const res = await fetch('/api/db/init');
    if (res.ok) {
      alert('¡Datos restaurados a valores iniciales!');
      loadData();
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-16">
      {/* HEADER SUPERADMIN */}
      <header className="bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-black text-white">Panel Maestro de Licencias (SuperAdmin)</h1>
            <p className="text-xs text-zinc-400">Administración de cuentas, suscripciones anuales y add-ons</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleResetDefaults}
            className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-bold border border-zinc-700 transition"
            title="Recargar datos demo"
          >
            Restaurar Datos Demo
          </button>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            PostgreSQL: Activo
          </span>
        </div>
      </header>

      {/* CONTENIDO */}
      <main className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <Building className="w-5 h-5 text-amber-400" /> Clientes y Sucursales ({tenants.length})
          </h2>
        </div>

        <div className="space-y-4">
          {tenants.map((t) => (
            <div
              key={t.id}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-xl hover:border-zinc-700 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-white">{t.businessName}</h3>
                    <span
                      className={`text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                        t.licenseStatus === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {t.licenseStatus === 'active' ? 'Licencia Activa' : 'Prueba 14 Días'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    Slug: <code className="text-amber-400 font-mono">/tv/{t.slug}</code> • Email:{' '}
                    <span className="text-zinc-300">{t.ownerEmail}</span>
                  </p>
                  <p className="text-xs font-mono text-zinc-500 mt-0.5">
                    Clave de Licencia: <span className="text-zinc-300">{t.licenseKey}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/tv/${t.slug}`}
                    target="_blank"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200"
                  >
                    <Tv className="w-3.5 h-3.5 text-amber-400" /> TV
                    <ExternalLink className="w-3 h-3 text-zinc-500" />
                  </Link>

                  <Link
                    href={`/admin/${t.slug}`}
                    target="_blank"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-amber-400" /> Admin
                    <ExternalLink className="w-3 h-3 text-zinc-500" />
                  </Link>

                  <Link
                    href={`/m/${t.slug}`}
                    target="_blank"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200"
                  >
                    <QrCode className="w-3.5 h-3.5 text-amber-400" /> Menú QR
                    <ExternalLink className="w-3 h-3 text-zinc-500" />
                  </Link>
                </div>
              </div>

              {/* PANEL DE CONTROL DE LA CUENTA */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                {/* Control 1: Activar / Renovar 365 días */}
                <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800/90 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" /> Suscripción Anual ($1,500)
                    </span>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      {t.licenseStatus === 'active'
                        ? `Vence: ${new Date(t.licenseExpiresAt || '').toLocaleDateString()}`
                        : `Prueba termina: ${new Date(t.trialEndsAt).toLocaleDateString()}`}
                    </p>
                  </div>
                  <button
                    onClick={() => handleActivateLicense(t.id)}
                    className="mt-3 w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow transition"
                  >
                    Renovar +365 Días
                  </button>
                </div>

                {/* Control 2: Módulo Premium (CADENA y REPRODUCTOR) */}
                <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800/90 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Módulo Premium
                    </span>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Habilita plantillas CADENA (Video en bucle) y REPRODUCTOR (Comedor).
                    </p>
                  </div>
                  <button
                    onClick={() => handleTogglePremium(t.id, t.isPremiumEnabled)}
                    className={`mt-3 w-full py-2 rounded-xl font-extrabold text-xs transition ${
                      t.isPremiumEnabled
                        ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {t.isPremiumEnabled ? 'Premium Habilitado' : 'Activar Premium'}
                  </button>
                </div>

                {/* Control 3: Cupo de Banners */}
                <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800/90 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                      <PlusCircle className="w-3.5 h-3.5 text-amber-400" /> Cupo de Banners ($25 c/u)
                    </span>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Cupo actual: <strong className="text-white font-mono">{t.maxBanners} imágenes</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => handleAddQuota(t.id, t.maxBanners)}
                    className="mt-3 w-full py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-amber-400 border border-amber-500/20 font-extrabold text-xs transition"
                  >
                    +5 Espacios de Banner
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
