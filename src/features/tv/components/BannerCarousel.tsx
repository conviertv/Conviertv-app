'use client';

import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { PromoBanner } from '@/lib/types';

interface BannerCarouselProps {
  banners: PromoBanner[];
  activeIndex: number;
  className?: string;
}

/**
 * Carrusel de banners virtualizado para Smart TVs de baja memoria RAM:
 * Monta ÚNICAMENTE el slide actual y el siguiente (precargado), reduciendo
 * hasta en 80% el consumo de texturas GPU frente a montar 10+ imágenes 1080p a la vez.
 */
export function BannerCarousel({ banners, activeIndex, className = 'w-full h-full' }: BannerCarouselProps) {
  if (banners.length === 0) {
    return (
      <div
        className={`${className} bg-slate-100 dark:bg-zinc-950 flex flex-col items-center justify-center text-slate-400 dark:text-zinc-600 p-8 text-center`}
      >
        <ImageIcon className="w-14 h-14 mb-3 opacity-50" />
        <p className="text-lg font-bold">Sin banners activos</p>
        <p className="text-xs mt-1">Sube imágenes en Marketing → Banners desde tu panel de control.</p>
      </div>
    );
  }

  const safeIdx = activeIndex % banners.length;
  const nextIdx = (safeIdx + 1) % banners.length;
  const current = banners[safeIdx];
  const next = banners.length > 1 ? banners[nextIdx] : null;

  return (
    <div className={`${className} relative overflow-hidden bg-slate-100 dark:bg-black`}>
      {/* Slide actual visible */}
      <img
        key={current.id}
        src={current.imageUrl}
        alt={current.title || 'Banner promocional'}
        className="w-full h-full object-cover transition-opacity duration-700 opacity-100"
      />

      {/* Precarga invisible únicamente del siguiente banner */}
      {next && next.id !== current.id && (
        <img
          key={`preload-${next.id}`}
          src={next.imageUrl}
          alt=""
          aria-hidden="true"
          className="hidden"
          decoding="async"
        />
      )}

      {/* Indicadores de progreso discretos */}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/50 px-3 py-1.5 rounded-full">
          {banners.map((b, idx) => (
            <span
              key={b.id}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === safeIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/40'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
