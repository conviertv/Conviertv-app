'use client';

import React, { useMemo, useState } from 'react';
import { QrCode, Eye, Tv, Package, ShieldCheck } from 'lucide-react';
import type { Product, Screen, Tenant } from '@/lib/types';
import type { DailyQrPoint } from '@/features/admin/hooks/useAdminStore';
import { checkTenantLicense } from '@/lib/license';

interface StatsTabProps {
  tenant: Tenant;
  screens: Screen[];
  products: Product[];
  qrHistory: DailyQrPoint[];
}

export function StatsTab({ tenant, screens, products, qrHistory }: StatsTabProps) {
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(29);

  const days30 = useMemo(() => {
    const map = new Map(qrHistory.map((r) => [r.date, r.count]));
    const list: { date: string; label: string; count: number }[] = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
      list.push({ date: iso, label, count: map.get(iso) ?? 0 });
    }
    return list;
  }, [qrHistory]);

  const maxQr = useMemo(() => Math.max(1, ...days30.map((d) => d.count)), [days30]);
  const totalViews = useMemo(() => products.reduce((s, p) => s + (p.viewsCount || 0), 0), [products]);
  const topProducts = useMemo(
    () => [...products].sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0)).slice(0, 8),
    [products],
  );

  const pairedCount = screens.filter((s) => s.isPaired).length;
  const lic = checkTenantLicense(tenant);
  const selectedDay = days30[selectedDayIdx] ?? days30[days30.length - 1];

  const kpis = [
    { label: 'Escaneos QR totales', value: tenant.totalQrScans, icon: QrCode },
    { label: 'Consultas de artículos', value: totalViews, icon: Eye },
    { label: 'TVs vinculadas', value: `${pairedCount}/${tenant.maxScreens}`, icon: Tv },
    { label: 'Elementos activos', value: products.filter((p) => p.isAvailable).length, icon: Package },
  ];

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                  {k.label}
                </span>
                <div className="w-7 h-7 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {k.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Gráfica de 30 días interactiva (funciona en táctil / móvil) */}
      <section className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Escaneos QR — Últimos 30 días
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Toca cualquier barra para ver el detalle del día.
            </p>
          </div>
          {selectedDay && (
            <div className="px-3 py-1.5 rounded-xl bg-blue-600/10 border border-blue-600/20 text-xs font-bold text-blue-700 dark:text-blue-400">
              {selectedDay.label}: {selectedDay.count} {selectedDay.count === 1 ? 'escaneo' : 'escaneos'}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="h-40 flex items-end gap-1 pt-4">
            {days30.map((d, idx) => {
              const pct = d.count > 0 ? Math.max(8, Math.round((d.count / maxQr) * 100)) : 4;
              const active = idx === selectedDayIdx;
              return (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  onMouseEnter={() => setSelectedDayIdx(idx)}
                  className="flex-1 h-full flex items-end group focus:outline-none"
                  aria-label={`${d.label}: ${d.count} ${d.count === 1 ? 'escaneo' : 'escaneos'}`}
                >
                  <span
                    className={`w-full rounded-t-md transition-all ${
                      active
                        ? 'bg-blue-600'
                        : d.count > 0
                          ? 'bg-blue-600/40 group-hover:bg-blue-600/70'
                          : 'bg-slate-200 dark:bg-zinc-800'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[10px] font-medium text-slate-400 dark:text-zinc-500 pt-1 border-t border-slate-100 dark:border-zinc-800/80">
            <span>{days30[0]?.label}</span>
            <span>{days30[14]?.label}</span>
            <span>Hoy ({days30[29]?.label})</span>
          </div>
        </div>
      </section>

      {/* Top artículos + Licencia */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Artículos más consultados en catálogo QR
          </h3>
          {topProducts.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">Aún no hay consultas registradas.</p>
          ) : (
            <div className="space-y-2.5">
              {topProducts.map((p) => {
                const views = p.viewsCount || 0;
                const maxV = Math.max(1, topProducts[0]?.viewsCount || 1);
                const w = views > 0 ? Math.max(6, Math.round((views / maxV) * 100)) : 0;
                return (
                  <div key={p.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-zinc-200 truncate">
                        {p.name}
                      </span>
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400 shrink-0 ml-2 tabular-nums">
                        {views} {views === 1 ? 'vista' : 'vistas'}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-900 overflow-hidden">
                      {w > 0 && (
                        <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${w}%` }} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-4 bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-3 self-start">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Tu plan</h3>
          </div>
          <div className="text-xs space-y-2 text-slate-600 dark:text-zinc-400">
            <p>
              Estado:{' '}
              <strong className="text-slate-900 dark:text-white">{lic.humanStatus}</strong>
            </p>
            <p>
              Licencia: <span className="font-mono">{tenant.licenseKey}</span>
            </p>
            <p>
              Capacidad: <strong>{tenant.maxScreens} TVs</strong> ·{' '}
              <strong>{tenant.maxBanners} banners</strong>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
