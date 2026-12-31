'use client';

import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import type { Category, Product, ScreenOrientation } from '@/lib/types';
import { buildMenuBoardData, formatCurrency } from '@/features/tv/utils/media';

interface MenuTemplateProps {
  products: Product[];
  categories: Category[];
  orientation: ScreenOrientation;
  currency?: string | null;
}

/**
 * Plantilla Tablero / Lista de Precios (multi-giro: cafeterías, restaurantes, salones, clínicas, tiendas).
 */
export function MenuTemplate({
  products,
  categories,
  orientation,
  currency,
}: MenuTemplateProps) {
  const isPortrait = orientation === 'portrait';
  const { hero, groups } = useMemo(
    () => buildMenuBoardData(products, categories),
    [products, categories],
  );

  if (products.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-400 dark:text-zinc-500 p-8">
        <p className="text-lg font-bold">Agrega categorías y artículos para construir tu tablero.</p>
      </div>
    );
  }

  return (
    <div
      className={`flex-1 min-h-0 p-4 md:p-5 grid gap-4 ${
        isPortrait ? 'grid-cols-1 grid-rows-[auto_1fr]' : 'grid-cols-12'
      }`}
    >
      {/* Columna Destacado (Hero) */}
      {hero && (
        <aside
          className={`${
            isPortrait ? 'h-56' : 'col-span-4 h-full'
          } rounded-2xl overflow-hidden bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 flex flex-col shadow-sm`}
        >
          <div className="relative flex-1 min-h-0 bg-slate-100 dark:bg-zinc-900 overflow-hidden">
            {hero.imageUrl ? (
              <img src={hero.imageUrl} alt={hero.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-zinc-700">
                <Sparkles className="w-14 h-14" />
              </div>
            )}
            <span className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-blue-600 text-white text-xs font-bold uppercase tracking-wider shadow">
              {hero.badge || 'Destacado'}
            </span>
          </div>
          <div className="p-5 space-y-1.5">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {hero.name}
            </h2>
            {hero.description && (
              <p className="text-sm text-slate-600 dark:text-zinc-300 line-clamp-2">
                {hero.description}
              </p>
            )}
            {hero.price > 0 && (
              <div className="pt-1 flex items-baseline gap-2.5 tabular-nums">
                <span className="text-3xl font-black text-blue-600 dark:text-blue-400">
                  {formatCurrency(hero.price, currency)}
                </span>
                {typeof hero.originalPrice === 'number' && hero.originalPrice > hero.price && (
                  <span className="text-base line-through text-slate-500 dark:text-zinc-400">
                    {formatCurrency(hero.originalPrice, currency)}
                  </span>
                )}
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Columnas de secciones / listas (adaptativo según cantidad de categorías) */}
      <section
        className={`${
          isPortrait ? '' : hero ? 'col-span-8' : 'col-span-12'
        } min-h-0 grid ${
          groups.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
        } gap-4 overflow-hidden`}
      >
        {groups.slice(0, 4).map(({ category, items }) => (
          <div
            key={category.id}
            className="rounded-2xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 p-5 flex flex-col min-h-0 shadow-sm"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-zinc-800">
              <h3 className="text-base md:text-lg font-extrabold uppercase tracking-wide text-blue-600 dark:text-blue-400 truncate">
                {category.name}
              </h3>
              <span className="text-xs font-bold text-slate-500 dark:text-zinc-400 tabular-nums">
                {items.length}
              </span>
            </div>

            <ul className="space-y-2.5 overflow-hidden flex-1">
              {items.slice(0, 7).map((item) => (
                <li
                  key={item.id}
                  className="flex items-baseline justify-between gap-3 text-base border-b border-dashed border-slate-200/80 dark:border-zinc-800/80 pb-2 last:border-0"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 dark:text-white truncate block">
                      {item.name}
                    </span>
                    {item.description && (
                      <span className="text-sm text-slate-600 dark:text-zinc-400 truncate block">
                        {item.description}
                      </span>
                    )}
                  </div>
                  {item.price > 0 && (
                    <span className="text-lg font-extrabold text-slate-900 dark:text-blue-300 shrink-0 tabular-nums">
                      {formatCurrency(item.price, currency)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
