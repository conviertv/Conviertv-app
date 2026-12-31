'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import type { Product, PromoBanner, PublicScreen } from '@/lib/types';
import { formatCurrency } from '@/features/tv/utils/media';
import { MediaPlayer } from '@/features/tv/components/MediaPlayer';
import { BannerCarousel } from '@/features/tv/components/BannerCarousel';

interface CadenaTemplateProps {
  screen: PublicScreen;
  products: Product[];
  banners: PromoBanner[];
  currency?: string | null;
  pageIndex: number;
  bannerIndex: number;
  isOnline: boolean;
}

export function CadenaTemplate({
  screen,
  products,
  banners,
  currency,
  pageIndex,
  bannerIndex,
  isOnline,
}: CadenaTemplateProps) {
  const isPortrait = screen.orientation === 'portrait';
  const mediaUrl = screen.loopVideoUrl || screen.liveVideoUrl;
  const itemsPerPage = 4;
  const totalPages = Math.max(1, Math.ceil(products.length / itemsPerPage));
  const safePage = pageIndex % totalPages;
  const slice = products.slice(safePage * itemsPerPage, (safePage + 1) * itemsPerPage);

  return (
    <div
      className={`flex-1 min-h-0 flex ${
        isPortrait ? 'flex-col' : 'flex-row'
      } gap-4 p-4`}
    >
      {/* Mitad multimedia (video en bucle o banners) */}
      <div
        className={`${
          isPortrait ? 'h-1/2 w-full' : 'w-1/2 h-full'
        } rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-black relative`}
      >
        {mediaUrl ? (
          <MediaPlayer
            url={mediaUrl}
            isOnline={isOnline}
            fallbackLabel="Agrega un video o enlace en Pantallas → Contenido"
          />
        ) : (
          <BannerCarousel banners={banners} activeIndex={bannerIndex} />
        )}
      </div>

      {/* Mitad catálogo destacado (adaptativo de 1 a 4 tarjetas) */}
      <div
        className={`${
          isPortrait ? 'h-1/2 w-full' : 'w-1/2 h-full'
        } grid ${
          slice.length <= 1
            ? 'grid-cols-1 grid-rows-1'
            : slice.length === 2
              ? 'grid-cols-1 grid-rows-2'
              : 'grid-cols-2 grid-rows-2'
        } gap-3.5 min-h-0`}
      >
        {slice.map((item) => {
          const hasDiscount =
            typeof item.originalPrice === 'number' && item.originalPrice > item.price && item.price > 0;
          return (
            <article
              key={item.id}
              className="rounded-2xl overflow-hidden bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 flex flex-col min-h-0 shadow-sm"
            >
              <div className="relative flex-1 min-h-0 bg-slate-100 dark:bg-zinc-900 overflow-hidden">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-zinc-700">
                    <Sparkles className="w-10 h-10" />
                  </div>
                )}
                {item.badge && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold uppercase shadow">
                    {item.badge}
                  </span>
                )}
              </div>
              <div className="p-3.5 flex items-center justify-between gap-2">
                <p className="text-base font-bold text-slate-900 dark:text-white truncate">{item.name}</p>
                {item.price > 0 && (
                  <div className="text-right shrink-0 tabular-nums">
                    {hasDiscount && (
                      <span className="block text-xs line-through text-slate-500 dark:text-zinc-400">
                        {formatCurrency(item.originalPrice!, currency)}
                      </span>
                    )}
                    <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                      {formatCurrency(item.price, currency)}
                    </span>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
