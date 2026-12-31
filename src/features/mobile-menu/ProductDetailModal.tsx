'use client';

import React, { useEffect, useState } from 'react';
import { X, Plus, Check, Sparkles, MessageCircle, Flame } from 'lucide-react';
import type { Product, PublicTenant } from '@/lib/types';
import { formatCurrency } from '@/features/tv/utils/media';

interface ProductDetailModalProps {
  product: Product | null;
  tenant: PublicTenant;
  upsellItems: Product[];
  cart: Record<string, number>;
  qtyInCart: number;
  whatsappPhone: string | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  tenant,
  upsellItems,
  cart,
  qtyInCart,
  whatsappPhone,
  onClose,
  onAddToCart,
  onOpenProduct,
}: ProductDetailModalProps) {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const hasDiscount =
    typeof product.originalPrice === 'number' &&
    product.originalPrice > product.price &&
    product.price > 0;
  const pctOff = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  const singleWhatsappUrl = whatsappPhone
    ? `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
        `Hola ${tenant.businessName}, me interesa: ${product.name}${
          product.price > 0 ? ` (${formatCurrency(product.price, tenant.currency)})` : ''
        }`,
      )}`
    : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Imagen principal */}
        <div className="relative aspect-[16/10] w-full bg-slate-100 dark:bg-zinc-900 overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-zinc-700">
              <Sparkles className="w-12 h-12" />
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black/80 transition"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            {product.badge && (
              <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold uppercase shadow">
                {product.badge}
              </span>
            )}
            {pctOff >= 5 && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold shadow">
                Ahorras {pctOff}%
              </span>
            )}
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {product.name}
              </h2>
              {!product.isAvailable && (
                <span className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[11px] font-bold shrink-0">
                  Agotado
                </span>
              )}
            </div>

            {product.price > 0 && (
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                  {formatCurrency(product.price, tenant.currency)}
                </span>
                {hasDiscount && (
                  <span className="text-sm line-through text-slate-400">
                    {formatCurrency(product.originalPrice!, tenant.currency)}
                  </span>
                )}
              </div>
            )}

            {product.viewsCount >= 10 && (
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                <Flame className="w-3.5 h-3.5" /> Muy consultado en este catálogo
              </p>
            )}
          </div>

          {product.description && (
            <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Acciones principales */}
          {product.isAvailable && (
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onAddToCart(product)}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/20 transition active:scale-95"
              >
                <Plus className="w-4 h-4" />
                {qtyInCart > 0
                  ? `Agregar otro (${qtyInCart} en tu selección)`
                  : 'Agregar a mi selección'}
              </button>

              {singleWhatsappUrl && (
                <a
                  href={singleWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 font-bold text-xs transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  Consultar directo por WhatsApp
                </a>
              )}
            </div>
          )}

          {/* Upsell real: botón + Agregar suma al carrito sin reemplazar este artículo */}
          {upsellItems.length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                También te puede interesar
              </p>
              <div className="space-y-2">
                {upsellItems.map((sug) => (
                  <div
                    key={sug.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProduct(sug)}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                    >
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-200 dark:bg-zinc-800 shrink-0 flex items-center justify-center">
                        {sug.imageUrl ? (
                          <img
                            src={sug.imageUrl}
                            alt={sug.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <Sparkles className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {sug.name}
                        </p>
                        {sug.price > 0 && (
                          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                            {formatCurrency(sug.price, tenant.currency)}
                          </p>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(sug);
                        setRecentlyAddedId(sug.id);
                        setTimeout(() => {
                          setRecentlyAddedId((curr) => (curr === sug.id ? null : curr));
                        }, 1200);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 active:scale-95 transition ${
                        recentlyAddedId === sug.id
                          ? 'bg-emerald-600 text-white'
                          : (cart[sug.id] ?? 0) > 0
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      {recentlyAddedId === sug.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Agregado
                        </>
                      ) : (cart[sug.id] ?? 0) > 0 ? (
                        <>
                          <Plus className="w-3.5 h-3.5" /> {cart[sug.id]}
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> Agregar
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
