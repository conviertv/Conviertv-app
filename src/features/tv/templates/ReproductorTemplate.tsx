'use client';

import React from 'react';
import { Clock, Film, WifiOff } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { PromoBanner, PublicScreen, PublicTenant } from '@/lib/types';
import type { TvUiPrefs } from '@/features/tv/hooks/useTvControls';
import { MediaPlayer } from '@/features/tv/components/MediaPlayer';
import { BannerCarousel } from '@/features/tv/components/BannerCarousel';

interface ReproductorTemplateProps {
  tenant: PublicTenant;
  screen: PublicScreen;
  banners: PromoBanner[];
  bannerIndex: number;
  formattedTime: string;
  isOnline: boolean;
  prefs: TvUiPrefs;
  mobileUrl: string;
}

/**
 * Plantilla Reproductor / Live: Video o stream a pantalla completa edge-to-edge
 * con cápsulas flotantes ligeras (sin `backdrop-blur` pesados que alenten WebOS/Tizen).
 */
export function ReproductorTemplate({
  tenant,
  screen,
  banners,
  bannerIndex,
  formattedTime,
  isOnline,
  prefs,
  mobileUrl,
}: ReproductorTemplateProps) {
  const mediaUrl = screen.liveVideoUrl || screen.loopVideoUrl;
  const hasActiveBanners = banners.some((b) => b.isActive);

  return (
    <div className="relative flex-1 min-h-0 w-full bg-black overflow-hidden">
      {mediaUrl ? (
        <MediaPlayer
          url={mediaUrl}
          isOnline={isOnline}
          fallbackLabel="Agrega un video MP4/WebM o enlace de YouTube en tu panel"
        />
      ) : hasActiveBanners ? (
        <BannerCarousel banners={banners} activeIndex={bannerIndex} />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#0f0f12] via-[#141722] to-[#0f0f12] text-zinc-300">
          <div className="w-20 h-20 rounded-3xl bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center mb-5">
            <Film className="w-10 h-10" />
          </div>
          <p className="text-2xl font-extrabold text-white tracking-tight">
            Reproductor listo para transmitir
          </p>
          <p className="text-base text-zinc-400 mt-2 max-w-md leading-relaxed">
            Sube un video MP4/WebM o pega un enlace de YouTube en{' '}
            <strong className="text-zinc-200">Pantallas → Contenido</strong> para iniciar la reproducción en bucle.
          </p>
        </div>
      )}

      {/* HUD Superior */}
      {!prefs.hideAll && (
        <>
          {!prefs.hideBrand && (
            <div className="absolute top-5 left-5 z-20 flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-black/75 border border-white/15 text-white shadow-lg">
              {tenant.logoUrl ? (
                <img
                  src={tenant.logoUrl}
                  alt={tenant.businessName}
                  className="w-8 h-8 rounded-lg object-contain bg-white/10 p-0.5"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-blue-600 font-bold text-sm flex items-center justify-center">
                  {tenant.businessName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-sm font-bold tracking-tight">{tenant.businessName}</span>
            </div>
          )}

          <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
            {!prefs.hideWifi && !isOnline && (
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-500/90 text-slate-950 text-xs font-bold shadow-lg">
                <WifiOff className="w-3.5 h-3.5" />
                Offline
              </div>
            )}
            {!prefs.hideClock && (
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-black/75 border border-white/15 text-white font-mono font-bold text-base tabular-nums shadow-lg">
                <Clock className="w-4 h-4 text-blue-400" />
                <span>{formattedTime}</span>
              </div>
            )}
          </div>

          {/* Cintillo inferior flotante continuo */}
          {!prefs.hideTicker && screen.tickerEnabled && screen.tickerText?.trim() && (
            <div className="absolute bottom-5 left-5 right-44 z-20 rounded-2xl bg-black/75 border border-white/15 px-4 py-3 overflow-hidden shadow-lg">
              <div className="tv-marquee-container">
                <div className="tv-marquee-track text-base font-semibold text-white">
                  <span className="pr-10">{screen.tickerText}</span>
                  <span className="pr-10 text-blue-400" aria-hidden="true">•</span>
                  <span className="pr-10">{screen.tickerText}</span>
                  <span className="pr-10 text-blue-400" aria-hidden="true">•</span>
                </div>
              </div>
            </div>
          )}

          {/* Tarjeta QR escaneable */}
          {!prefs.hideQr && screen.qrEnabled && (
            <div className="absolute bottom-5 right-5 z-20 bg-white rounded-2xl p-2.5 shadow-2xl border border-slate-200 flex flex-col items-center">
              <QRCodeSVG value={mobileUrl} size={84} level="M" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-900 mt-1">
                Escanea QR
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
