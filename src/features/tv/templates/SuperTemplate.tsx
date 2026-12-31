'use client';

import React from 'react';
import { Package, Sparkles } from 'lucide-react';
import type { Product, ScreenOrientation } from '@/lib/types';
import { formatCurrency } from '@/features/tv/utils/media';

interface SuperTemplateProps {
  products: Product[];
  orientation: ScreenOrientation;
  currency?: string | null;
  pageIndex: number;
}

export function SuperTemplate({
  products,
  orientation,
  currency,
  pageIndex,
}: SuperTemplateProps) {
  const isPortrait = orientation === 'portrait';
  const itemsPerPage = isPortrait ? 4 : 6;
  const totalPages = Math.max(1, Math.ceil(products.length / itemsPerPage));
  const safePage = pageIndex % totalPages;
  const slice = products.slice(safePage * itemsPerPage, (safePage + 1) * itemsPerPage);

  if (products.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-slate-400 dark:text-zinc-500">
        <Package className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-xl font-bold text-slate-700 dark:text-zinc-300">Catálogo sin artículos activos</p>
        <p className="text-sm mt-1">Agrega elementos en tu panel de control para proyectarlos al instante.</p>
      </div>
    );
  }

  const count = slice.length;
  const isHeroScale = count <= 3;

  const gridClass = isPortrait
    ? count === 1
      ? 'grid-cols-1 grid-rows-1'
      : count === 2
        ? 'grid-cols-1 grid-rows-2'
        : 'grid-cols-2 grid-rows-2'
    : count === 1
      ? 'grid-cols-1 grid-rows-1 max-w-4xl mx-auto w-full'
      : count === 2
        ? 'grid-cols-2 grid-rows-1'
        : count === 3
          ? 'grid-cols-3 grid-rows-1'
          : count === 4
            ? 'grid-cols-2 grid-rows-2'
            : 'grid-cols-3 grid-rows-2';

  return (
    <div className="flex-1 min-h-0 flex flex-col p-4 md:p-5 gap-3">
      <div className={`flex-1 min-h-0 grid gap-4 ${gridClass}`}>
        {slice.map((item) => {
          const hasDiscount =
            typeof item.originalPrice === 'number' && item.originalPrice > item.price && item.price > 0;
          const pctOff = hasDiscount
            ? Math.round(((item.originalPrice! - item.price) / item.originalPrice!) * 100)
            : 0;

          return (
            <article
              key={item.id}
              className="relative rounded-2xl overflow-hidden bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col min-h-0"
            >
              <div className="relative flex-1 min-h-0 bg-slate-100 dark:bg-zinc-900 overflow-hidden">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-zinc-700">
                    <Sparkles className={isHeroScale ? 'w-20 h-20' : 'w-12 h-12'} />
                  </div>
                )}

                <div className="absolute top-3.5 left-3.5 flex items-center gap-2 flex-wrap">
                  {item.badge && (
                    <span
                      className={`px-3 py-1 rounded-lg bg-blue-600 text-white font-bold uppercase tracking-wide shadow ${
                        isHeroScale ? 'text-xs' : 'text-[11px]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {pctOff >= 5 && (
                    <span
                      className={`px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold shadow ${
                        isHeroScale ? 'text-xs' : 'text-[11px]'
                      }`}
                    >
                      -{pctOff}%
                    </span>
                  )}
                </div>
              </div>

              <div
                className={`${
                  isHeroScale ? 'p-5 md:p-6' : 'p-4 md:p-4.5'
                } flex items-end justify-between gap-4 bg-white dark:bg-[#161618]`}
              >
                <div className="min-w-0">
                  <h2
                    className={`font-extrabold text-slate-900 dark:text-white truncate leading-tight ${
                      isHeroScale ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl'
                    }`}
                  >
                    {item.name}
                  </h2>
                  {item.description && (
                    <p
                      className={`text-slate-600 dark:text-zinc-300 mt-1 ${
                        isHeroScale ? 'text-base md:text-lg line-clamp-2' : 'text-sm line-clamp-1'
                      }`}
                    >
                      {item.description}
                    </p>
                  )}
                </div>

                {item.price > 0 && (
                  <div className="text-right shrink-0 tabular-nums">
                    {hasDiscount && (
                      <p
                        className={`text-slate-500 dark:text-zinc-400 line-through leading-none mb-0.5 ${
                          isHeroScale ? 'text-base md:text-lg' : 'text-sm'
                        }`}
                      >
                        {formatCurrency(item.originalPrice!, currency)}
                      </p>
                    )}
                    <p
                      className={`font-black text-blue-600 dark:text-blue-400 leading-tight ${
                        isHeroScale ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl'
                      }`}
                    >
                      {formatCurrency(item.price, currency)}
                    </p>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 shrink-0">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === safePage
                  ? 'w-7 bg-blue-600 dark:bg-blue-400'
                  : 'w-2 bg-slate-300 dark:bg-zinc-700'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
