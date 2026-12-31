'use client';

import React from 'react';
import { Wifi, WifiOff, Clock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { PublicScreen, PublicTenant } from '@/lib/types';
import type { TvUiPrefs } from '@/features/tv/hooks/useTvControls';

interface TvDockProps {
  tenant: PublicTenant;
  screen: PublicScreen;
  formattedTime: string;
  isOnline: boolean;
  prefs: TvUiPrefs;
  mobileUrl: string;
}

/**
 * Dock inferior unificado optimizado para Smart TVs:
 * - Colores semánticos duales (Claro / Oscuro) sin `!important` ni `backdrop-blur` pesados
 * - QR de 56px en caja blanca de alto contraste (escaneable a 2–3 metros)
 * - Indicador REAL de estado de conectividad (`En línea` / `Offline`)
 */
export const TvDock = React.memo(function TvDock({
  tenant,
  screen,
  formattedTime,
  isOnline,
  prefs,
  mobileUrl,
}: TvDockProps) {
  if (prefs.hideAll) return null;

  const showBrand = !prefs.hideBrand;
  const showTicker = !prefs.hideTicker && screen.tickerEnabled && Boolean(screen.tickerText?.trim());
  const showWifi = !prefs.hideWifi;
  const showClock = !prefs.hideClock;
  const showQr = !prefs.hideQr && screen.qrEnabled;

  if (!showBrand && !showTicker && !showWifi && !showClock && !showQr) return null;

  return (
    <footer className="h-[72px] shrink-0 w-full bg-white/95 dark:bg-[#141418]/95 border-t border-slate-200 dark:border-zinc-800 px-5 flex items-center justify-between gap-4 z-20">
      {/* Marca */}
      {showBrand && (
        <div className="flex items-center gap-3 shrink-0 max-w-[260px]">
          {tenant.logoUrl ? (
            <img
              src={tenant.logoUrl}
              alt={tenant.businessName}
              className="w-10 h-10 rounded-xl object-contain bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-1"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-bold text-lg flex items-center justify-center shrink-0">
              {tenant.businessName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate leading-tight">
              {tenant.businessName}
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 truncate">
              {screen.screenName}
            </p>
          </div>
        </div>
      )}

      {/* Marquesina continua sin hueco vacío inicial */}
      <div className="flex-1 min-w-0 overflow-hidden mx-2">
        {showTicker && (
          <div className="tv-marquee-container">
            <div className="tv-marquee-track text-base font-semibold text-slate-700 dark:text-zinc-200">
              <span className="pr-10">{screen.tickerText}</span>
              <span className="pr-10 text-blue-600 dark:text-blue-400" aria-hidden="true">•</span>
              <span className="pr-10">{screen.tickerText}</span>
              <span className="pr-10 text-blue-600 dark:text-blue-400" aria-hidden="true">•</span>
            </div>
          </div>
        )}
      </div>

      {/* Utilidades: Red real, Reloj y QR escaneable */}
      <div className="flex items-center gap-3 shrink-0">
        {showWifi && (
          <div
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold ${
              isOnline
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300'
            }`}
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{isOnline ? 'En línea' : 'Offline'}</span>
          </div>
        )}

        {showClock && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white font-mono font-bold text-base tabular-nums">
            <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>{formattedTime}</span>
          </div>
        )}

        {showQr && (
          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-zinc-800">
            <div className="text-right hidden md:block">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 leading-none">
                Catálogo QR
              </p>
              <p className="text-xs font-semibold text-slate-700 dark:text-zinc-200 mt-0.5">
                Escanea aquí
              </p>
            </div>
            <div className="bg-white p-1.5 rounded-xl border border-slate-300 shadow-sm">
              <QRCodeSVG value={mobileUrl} size={52} level="M" />
            </div>
          </div>
        )}
      </div>
    </footer>
  );
});
