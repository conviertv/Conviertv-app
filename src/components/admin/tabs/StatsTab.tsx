'use client';

import React from 'react';
import { Tenant, Screen, Product, Category } from '@/lib/types';
import { checkTenantLicense, getRenewalWhatsAppUrl } from '@/lib/license';
import {
  BarChart3,
  Calendar,
  QrCode,
  TrendingUp,
  Monitor,
  Package,
  Award,
  Store as StoreIcon,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';

interface StatsTabProps {
  currentTenant: Tenant;
  products: Product[];
  categories: Category[];
  screens: Screen[];
  dailyQrScans: { date: string; count: number }[];
  licenseInfo?: ReturnType<typeof checkTenantLicense> | null;
  isLicenseExpired: boolean;
  copiedCode: string | null;
  handleCopyCode: (code: string) => void;
}

export function StatsTab({
  currentTenant,
  products,
  categories,
  screens,
  dailyQrScans,
  licenseInfo,
  isLicenseExpired,
  copiedCode,
  handleCopyCode,
}: StatsTabProps) {
  // ── Preparar datos para gráficas ──────────────────────────────
  const today = new Date();
  const days30: { label: string; dateKey: string }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
    days30.push({ label, dateKey: key });
  }
  const scanMap = Object.fromEntries(dailyQrScans.map((r) => [r.date, r.count]));
  const barValues = days30.map((d) => scanMap[d.dateKey] ?? 0);
  const maxBar = Math.max(...barValues, 1);
  const scans30Total = barValues.reduce((s, c) => s + c, 0);

  // Top 8 productos por visitas
  const topProducts = [...products]
    .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
    .slice(0, 8);
  const maxViews = Math.max(...topProducts.map((p) => p.viewsCount || 0), 1);
  const totalViews = products.reduce((acc, p) => acc + (p.viewsCount || 0), 0);

  // Escaneos en los últimos 7 días
  const last7Keys = days30.slice(-7).map((d) => d.dateKey);
  const scansLast7 = last7Keys.reduce((s, k) => s + (scanMap[k] ?? 0), 0);
  const dailyAvg7 = (scansLast7 / 7).toFixed(1);

  // Días restantes de licencia
  const expDate = licenseInfo?.expiresAt
    ? new Date(licenseInfo.expiresAt)
    : new Date(currentTenant.trialEndsAt);
  const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="space-y-6 pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 lg:hidden">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-500" />
            Métricas & Tráfico de tu Negocio
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Monitoreo en tiempo real de escaneos móviles, popularidad de artículos y estado de pantallas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08] flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-amber-500" />
            Últimos 30 días
          </span>
        </div>
      </div>

      {/* ── KPI CARDS (DISEÑO MODERNO DUAL) ────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* QR total */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:border-amber-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-500">
              <QrCode className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Total
            </span>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-mono leading-none tracking-tight">
            {(currentTenant.totalQrScans || 0).toLocaleString()}
          </p>
          <p className="text-xs text-slate-600 dark:text-zinc-400 mt-2 font-bold">Escaneos QR Totales</p>
          <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-0.5">Acumulado en mostrador y TVs</p>
        </div>

        {/* QR últimos 7 días */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:border-emerald-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-500">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              7 Días
            </span>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-mono leading-none tracking-tight">
            {scansLast7.toLocaleString()}
          </p>
          <p className="text-xs text-slate-600 dark:text-zinc-400 mt-2 font-bold">Escaneos Semanales</p>
          <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-0.5">Promedio de {dailyAvg7} escaneos / día</p>
        </div>

        {/* Smart TVs */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:border-cyan-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center text-cyan-500">
              <Monitor className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
              Hardware
            </span>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-mono leading-none tracking-tight">
            {screens.length}<span className="text-lg text-slate-400 dark:text-zinc-500 font-normal">/{currentTenant.maxScreens}</span>
          </p>
          <p className="text-xs text-slate-600 dark:text-zinc-400 mt-2 font-bold">Smart TVs Conectadas</p>
          <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-0.5">
            {screens.filter((s) => s.isPaired).length} vinculadas y transmitiendo
          </p>
        </div>

        {/* Catálogo de productos */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:border-purple-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-purple-500">
              <Package className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
              Inventario
            </span>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-mono leading-none tracking-tight">
            {products.filter((p) => p.isAvailable).length}
            <span className="text-lg text-slate-400 dark:text-zinc-500 font-normal">/{products.length}</span>
          </p>
          <p className="text-xs text-slate-600 dark:text-zinc-400 mt-2 font-bold">Artículos Disponibles</p>
          <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-0.5">En {categories.length} categorías activas</p>
        </div>
      </div>

      {/* ── GRÁFICAS EN GRID RESPONSIVO (LADO A LADO EN DESKTOP) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* ── GRÁFICA DE BARRAS: escaneos QR últimos 30 días ────── */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <QrCode className="w-4 h-4 text-amber-500" />
                Historial de Escaneos (30 Días)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                {scans30Total} {scans30Total === 1 ? 'escaneo total registrado' : 'escaneos totales registrados'} en este periodo
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Pico: {maxBar} / día
            </span>
          </div>

          {/* Barras interactivas con tooltips */}
          <div className="pt-4">
            <div className="flex items-end gap-1 h-36 w-full border-b border-slate-200 dark:border-white/[0.06] pb-1.5" aria-label="Gráfica de escaneos QR">
              {barValues.map((v, i) => {
                const heightPct = Math.max(4, Math.round((v / maxBar) * 100));
                const isToday = i === 29;
                const isPeak = v === maxBar && v > 0;
                return (
                  <div
                    key={days30[i].dateKey}
                    className="flex-1 flex flex-col items-center justify-end group relative h-full cursor-pointer"
                  >
                    {/* Tooltip flotante */}
                    <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center z-20 pointer-events-none transition-all">
                      <div className="bg-slate-900 dark:bg-zinc-900 border border-slate-700 dark:border-white/20 text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-xl shadow-2xl whitespace-nowrap">
                        <div>{days30[i].label}</div>
                        <div className="text-amber-400">{v} {v === 1 ? 'escaneo' : 'escaneos'}</div>
                      </div>
                      <div className="w-1.5 h-1.5 bg-slate-900 dark:bg-zinc-900 border-r border-b border-slate-700 dark:border-white/20 rotate-45 -mt-1" />
                    </div>

                    <div
                      className={`w-full rounded-t-sm transition-all duration-200 ${
                        isToday
                          ? 'bg-amber-500 shadow-[0_0_10px_rgba(251,191,36,0.5)]'
                          : isPeak
                          ? 'bg-amber-400 group-hover:bg-amber-500'
                          : v > 0
                          ? 'bg-amber-500/60 group-hover:bg-amber-500'
                          : 'bg-slate-200/80 dark:bg-white/[0.04] group-hover:bg-slate-300 dark:group-hover:bg-white/[0.1]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Etiquetas de fecha de referencia */}
            <div className="flex justify-between text-[10px] text-slate-400 dark:text-zinc-500 font-mono px-0.5 mt-2">
              <span>{days30[0].label}</span>
              <span>{days30[9].label}</span>
              <span>{days30[19].label}</span>
              <span className="text-amber-500 dark:text-amber-400 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                Hoy
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-500 pt-2 border-t border-slate-100 dark:border-white/[0.04]">
            <span>Pasa el cursor por las barras para ver detalles por fecha</span>
            {dailyQrScans.length === 0 && (
              <span className="text-amber-500/80 italic">Aún no hay escaneos recientes</span>
            )}
          </div>
        </div>

        {/* ── GRÁFICA HORIZONTAL: top productos por visitas ────── */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                Artículos Más Consultados
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Interés e impresiones registradas en el catálogo digital
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-white/[0.06]">
              {totalViews.toLocaleString()} visitas
            </span>
          </div>

          {topProducts.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] flex items-center justify-center mx-auto text-slate-400 dark:text-zinc-600">
                <Package className="w-5 h-5" />
              </div>
              <p className="text-xs text-slate-700 dark:text-zinc-400 font-bold">Aún no hay visitas registradas</p>
              <p className="text-[11px] text-slate-500 dark:text-zinc-500 max-w-xs mx-auto">
                Cuando tus clientes escaneen el código QR y abran los artículos, aparecerán aquí ordenados por interés.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {topProducts.map((p, idx) => {
                const pct = Math.max(4, Math.round(((p.viewsCount || 0) / maxViews) * 100));
                const cat = categories.find((c) => c.id === p.categoryId);
                return (
                  <div key={p.id} className="group">
                    <div className="flex items-center justify-between mb-1.5 gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`text-[10px] font-mono font-black w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                          idx === 0
                            ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/40'
                            : idx === 1
                            ? 'bg-slate-200 dark:bg-slate-400/20 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-400/30'
                            : idx === 2
                            ? 'bg-amber-700/20 text-amber-700 dark:text-amber-500 border border-amber-700/30'
                            : 'bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-zinc-500 border border-slate-200 dark:border-white/[0.06]'
                        }`}>
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate group-hover:text-slate-950 dark:group-hover:text-white transition">
                          {p.name}
                        </span>
                        {cat && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-white/[0.04] shrink-0 hidden sm:inline">
                            {cat.name}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {p.price > 0 && (
                          <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 font-bold">
                            ${Number(p.price).toFixed(2)}
                          </span>
                        )}
                        <span className="text-xs font-mono font-black text-amber-600 dark:text-amber-400">
                          {(p.viewsCount || 0).toLocaleString()} <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-normal">visitas</span>
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.05] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-300 group-hover:brightness-110"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── TARJETA DE LICENCIA & SUSCRIPCIÓN ──────────────────── */}
      <div className={`p-6 rounded-3xl border shadow-sm transition ${
        isLicenseExpired
          ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-300 dark:border-rose-500/40'
          : 'bg-white dark:bg-zinc-900 border-slate-200/80 dark:border-zinc-800'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 ${
              isLicenseExpired
                ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                : 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30'
            }`}>
              <StoreIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-slate-900 dark:text-white">{currentTenant.businessName}</h3>
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  PLAN TODO INCLUIDO
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                {isLicenseExpired
                  ? 'Tu periodo de servicio ha finalizado. Renueva para continuar transmitiendo.'
                  : 'Suscripción activa con sincronización en la nube y soporte incluido.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs font-black uppercase px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
              isLicenseExpired
                ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30 animate-pulse'
                : currentTenant.licenseStatus === 'active'
                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isLicenseExpired ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              {isLicenseExpired
                ? 'Licencia Vencida'
                : currentTenant.licenseStatus === 'active'
                ? 'Licencia Activa'
                : 'Prueba Gratuita'}
            </span>
            <button
              type="button"
              onClick={() => handleCopyCode(currentTenant.licenseKey)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-slate-700 dark:text-zinc-300 text-xs font-mono font-bold border border-slate-200 dark:border-white/[0.08] transition flex items-center gap-1.5 active:scale-95"
              title="Copiar Clave de Licencia"
            >
              <span>Licencia: {currentTenant.licenseKey}</span>
              {copiedCode === currentTenant.licenseKey ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5 opacity-60" />
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 items-center">
          <div>
            <span className="text-[11px] text-slate-400 dark:text-zinc-500 block">Fecha de Expiración</span>
            <span className={`text-xs font-bold ${isLicenseExpired ? 'text-rose-500 dark:text-rose-400' : 'text-slate-700 dark:text-zinc-200'}`}>
              {expDate.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-slate-400 dark:text-zinc-500 block">Vigencia Restante</span>
            <span className={`text-xs font-bold ${
              isLicenseExpired
                ? 'text-rose-500 dark:text-rose-400'
                : diffDays <= 7
                ? 'text-amber-500 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}>
              {isLicenseExpired
                ? 'Expiró hace tiempo'
                : `${diffDays} días restantes`}
            </span>
          </div>

          <div className="sm:text-right">
            <a
              href={getRenewalWhatsAppUrl(currentTenant.businessName, currentTenant.licenseKey)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs transition shadow-lg shadow-amber-500/20 active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              {isLicenseExpired ? 'Renovar Licencia ($1,500 MXN)' : 'Contactar Asistencia / Renovación'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
