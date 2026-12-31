'use client';

import React from 'react';
import { Layers, Sparkles } from 'lucide-react';
import type { Category, Product, PublicScreen } from '@/lib/types';
import { formatCurrency } from '@/features/tv/utils/media';

interface CategorySplitLayoutProps {
  screen: PublicScreen;
  products: Product[];
  categories: Category[];
  currency?: string | null;
  pageIndex: number;
}

const ROLE_ORDER: Record<string, number> = {
  duo_left: 0,
  duo_right: 1,
  trio_left: 0,
  trio_center: 1,
  trio_right: 2,
  quad_left: 0,
  quad_center_left: 1,
  quad_center_right: 2,
  quad_right: 3,
};

export function CategorySplitLayout({
  screen,
  products,
  categories,
  currency,
  pageIndex,
}: CategorySplitLayoutProps) {
  const isPortrait = screen.orientation === 'portrait';
  const roleIdx = ROLE_ORDER[screen.fusionRole ?? ''] ?? 0;

  // Priorizar categoría explícitamente asignada a esta pantalla; si no, repartir por posición
  const activeCats = categories.filter((c) => c.isActive !== false);
  const assignedCat =
    (screen.assignedCategoryId && activeCats.find((c) => c.id === screen.assignedCategoryId)) ||
    activeCats[roleIdx % Math.max(1, activeCats.length)] ||
    null;

  const filtered = assignedCat
    ? products.filter((p) => p.categoryId === assignedCat.id)
    : products;

  const itemsPerPage = isPortrait ? 4 : 8;
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const safePage = pageIndex % totalPages;
  const slice = filtered.slice(safePage * itemsPerPage, (safePage + 1) * itemsPerPage);

  return (
    <div className="flex-1 min-h-0 flex flex-col p-4 md:p-5 gap-3">
      {/* Encabezado de sección */}
      <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-blue-600 text-white shadow-sm shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Layers className="w-5 h-5 shrink-0" />
          <h2 className="text-lg md:text-xl font-extrabold uppercase tracking-wide truncate">
            {assignedCat?.name || screen.screenName}
          </h2>
        </div>
        <span className="text-xs font-semibold bg-white/15 px-3 py-1 rounded-full shrink-0">
          {filtered.length} {filtered.length === 1 ? 'elemento' : 'elementos'}
        </span>
      </div>

      {/* Grilla de elementos */}
      {slice.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-slate-400 dark:text-zinc-500">
          <p className="text-base font-semibold">Sin elementos disponibles en esta sección.</p>
        </div>
      ) : (
        <div
          className={`flex-1 min-h-0 grid gap-3.5 ${
            isPortrait ? 'grid-cols-2 grid-rows-2' : 'grid-cols-4 grid-rows-2'
          }`}
        >
          {slice.map((item) => {
            const hasDiscount =
              typeof item.originalPrice === 'number' &&
              item.originalPrice > item.price &&
              item.price > 0;
            return (
              <article
                key={item.id}
                className="rounded-2xl overflow-hidden bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col min-h-0"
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
                    <div className="text-right shrink-0">
                      {hasDiscount && (
                        <span className="block text-[10px] line-through text-slate-400">
                          {formatCurrency(item.originalPrice!, currency)}
                        </span>
                      )}
                      <span className="text-base font-extrabold text-blue-600 dark:text-blue-400">
                        {formatCurrency(item.price, currency)}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 shrink-0">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                idx === safePage
                  ? 'w-6 bg-blue-600 dark:bg-blue-400'
                  : 'w-2 bg-slate-300 dark:bg-zinc-700'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
