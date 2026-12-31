'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { Product, PromoBanner, PublicScreen } from '@/lib/types';
import { formatCurrency } from '@/features/tv/utils/media';
import { MediaPlayer } from '@/features/tv/components/MediaPlayer';
import { BannerCarousel } from '@/features/tv/components/BannerCarousel';
import { SuperTemplate } from '@/features/tv/templates/SuperTemplate';

interface ComplementaryLayoutProps {
  screen: PublicScreen;
  products: Product[];
  banners: PromoBanner[];
  currency?: string | null;
  pageIndex: number;
  bannerIndex: number;
  isOnline: boolean;
  mobileUrl: string;
}

/**
 * Fusión Complementaria (2, 3 o 4 pantallas):
 * - Pantalla izquierda: Catálogo principal (`SuperTemplate`)
 * - Pantalla central (trío/cuarteto): Video / Banners promocionales
 * - Pantalla derecha: Destacados / Promos + QR grande escaneable
 */
export function ComplementaryLayout({
  screen,
  products,
  banners,
  currency,
  pageIndex,
  bannerIndex,
  isOnline,
  mobileUrl,
}: ComplementaryLayoutProps) {
  const role = screen.fusionRole;

  // Rol central -> video o banners full screen
  if (role === 'trio_center' || role === 'quad_center_left' || role === 'quad_center_right') {
    const videoUrl = screen.loopVideoUrl || screen.liveVideoUrl;
    return (
      <div className="flex-1 min-h-0 w-full relative overflow-hidden bg-black">
        {videoUrl ? (
          <MediaPlayer url={videoUrl} isOnline={isOnline} />
        ) : (
          <BannerCarousel banners={banners} activeIndex={bannerIndex} />
        )}
      </div>
    );
  }

  // Rol derecho -> Promociones destacadas + QR grande
  if (role === 'duo_right' || role === 'trio_right' || role === 'quad_right') {
    const promos = products.filter((p) => p.isMonthlyPromo || p.isFeatured);
    const list = (promos.length > 0 ? promos : products).slice(0, 4);

    return (
      <div className="flex-1 min-h-0 p-4 md:p-5 grid grid-cols-12 gap-4">
        <div className="col-span-8 grid grid-cols-2 grid-rows-2 gap-3.5 min-h-0">
          {list.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl overflow-hidden bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 flex flex-col min-h-0 shadow-sm"
            >
              <div className="relative flex-1 min-h-0 bg-slate-100 dark:bg-zinc-900">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-zinc-700">
                    <Sparkles className="w-10 h-10" />
                  </div>
                )}
                {item.badge && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-blue-600 text-white text-[10px] font-bold uppercase">
                    {item.badge}
                  </span>
                )}
              </div>
              <div className="p-3 flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {item.name}
                </p>
                {item.price > 0 && (
                  <span className="text-base font-extrabold text-blue-600 dark:text-blue-400 shrink-0">
                    {formatCurrency(item.price, currency)}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>

        <aside className="col-span-4 rounded-2xl bg-blue-600 text-white p-6 flex flex-col items-center justify-center text-center gap-5 shadow-lg">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-100">
              Catálogo Interactivo
            </p>
            <h2 className="text-2xl font-extrabold leading-tight">
              Escanea y consulta desde tu celular
            </h2>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-xl">
            <QRCodeSVG value={mobileUrl} size={172} level="M" />
          </div>
          <p className="text-xs text-blue-100">
            Apunta la cámara de tu teléfono para ver todo el catálogo y promociones.
          </p>
        </aside>
      </div>
    );
  }

  // Rol izquierdo -> Catálogo principal
  return (
    <SuperTemplate
      products={products}
      orientation={screen.orientation}
      currency={currency}
      pageIndex={pageIndex}
    />
  );
}
