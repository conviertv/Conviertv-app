'use client';

import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { FusionRole, PromoBanner, PublicScreen } from '@/lib/types';
import { MediaPlayer } from '@/features/tv/components/MediaPlayer';

interface PanoramicLayoutProps {
  screen: PublicScreen;
  banners: PromoBanner[];
  bannerIndex: number;
  isOnline: boolean;
}

interface SliceMetrics {
  totalScreens: number;
  index: number;
}

function getPanoramicSlice(role?: FusionRole): SliceMetrics {
  switch (role) {
    case 'duo_left':
      return { totalScreens: 2, index: 0 };
    case 'duo_right':
      return { totalScreens: 2, index: 1 };
    case 'trio_left':
      return { totalScreens: 3, index: 0 };
    case 'trio_center':
      return { totalScreens: 3, index: 1 };
    case 'trio_right':
      return { totalScreens: 3, index: 2 };
    case 'quad_left':
      return { totalScreens: 4, index: 0 };
    case 'quad_center_left':
      return { totalScreens: 4, index: 1 };
    case 'quad_center_right':
      return { totalScreens: 4, index: 2 };
    case 'quad_right':
      return { totalScreens: 4, index: 3 };
    default:
      return { totalScreens: 1, index: 0 };
  }
}

/**
 * Videowall Panorámico continuo para 2, 3 o 4 pantallas en línea (escuelas, comercios, auditorios).
 * Recorta un solo lienzo ultrawide (200% / 300% / 400%) según la posición física de cada TV.
 */
export function PanoramicLayout({
  screen,
  banners,
  bannerIndex,
  isOnline,
}: PanoramicLayoutProps) {
  const { totalScreens, index } = getPanoramicSlice(screen.fusionRole);
  const videoUrl = screen.loopVideoUrl || screen.liveVideoUrl;
  const activeBanner = banners.length > 0 ? banners[bannerIndex % banners.length] : null;
  const nextBanner = banners.length > 1 ? banners[(bannerIndex + 1) % banners.length] : null;

  const widthPct = `${totalScreens * 100}%`;
  const shiftPct = -(index * (100 / totalScreens));

  if (!videoUrl && !activeBanner) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-100 dark:bg-zinc-950 text-slate-400 dark:text-zinc-500 p-8 text-center">
        <ImageIcon className="w-14 h-14 mb-3 opacity-50" />
        <p className="text-lg font-bold">Videowall Panorámico ({totalScreens} pantallas)</p>
        <p className="text-xs mt-1">
          Sube banners panorámicos o un video en bucle para proyectar en todo el muro.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 w-full relative overflow-hidden bg-black">
      <div
        className="h-full relative"
        style={{
          width: widthPct,
          transform: `translate3d(${shiftPct}%, 0, 0)`,
          willChange: 'transform',
        }}
      >
        {videoUrl ? (
          <MediaPlayer url={videoUrl} isOnline={isOnline} className="w-full h-full" />
        ) : (
          activeBanner && (
            <>
              <img
                key={activeBanner.id}
                src={activeBanner.imageUrl}
                alt={activeBanner.title || 'Videowall'}
                className="w-full h-full object-cover"
              />
              {nextBanner && nextBanner.id !== activeBanner.id && (
                <img
                  key={`preload-${nextBanner.id}`}
                  src={nextBanner.imageUrl}
                  alt=""
                  aria-hidden="true"
                  className="hidden"
                />
              )}
            </>
          )
        )}
      </div>

      {/* Etiqueta discreta de posición de muro para mantenimiento */}
      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/60 text-white/75 text-[10px] font-mono font-bold">
        Muro {index + 1}/{totalScreens}
      </div>
    </div>
  );
}
