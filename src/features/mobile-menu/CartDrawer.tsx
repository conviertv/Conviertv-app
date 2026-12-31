'use client';

import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, MessageCircle, ShoppingBag } from 'lucide-react';
import type { Product, PublicTenant } from '@/lib/types';
import { formatCurrency } from '@/features/tv/utils/media';

export interface CartEntry {
  product: Product;
  qty: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartEntry[];
  tenant: PublicTenant;
  onChangeQty: (productId: string, delta: number) => void;
  onClear: () => void;
  whatsappPhone: string | null;
}

export function CartDrawer({
  open,
  onClose,
  items,
  tenant,
  onChangeQty,
  onClear,
  whatsappPhone,
}: CartDrawerProps) {
  const [customerNote, setCustomerNote] = useState('');
  const [customerName, setCustomerName] = useState('');

  if (!open) return null;

  const totalCount = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.qty, 0);

  const buildWhatsAppLink = () => {
    if (!whatsappPhone) return '#';
    const lines = [
      `Hola *${tenant.businessName}*, me gustaría solicitar:`,
      '',
      ...items.map((i) => {
        const linePrice =
          i.product.price > 0
            ? ` — ${formatCurrency(i.product.price * i.qty, tenant.currency)}`
            : '';
        return `• ${i.qty}x ${i.product.name}${linePrice}`;
      }),
    ];
    if (subtotal > 0) {
      lines.push('', `*Total estimado:* ${formatCurrency(subtotal, tenant.currency)}`);
    }
    if (customerName.trim()) {
      lines.push(`*Nombre / Referencia:* ${customerName.trim()}`);
    }
    if (customerNote.trim()) {
      lines.push(`*Notas:* ${customerNote.trim()}`);
    }
    return `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Mi selección"
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Mi Selección ({totalCount})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-zinc-400 flex items-center gap-1 px-2 py-1 rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5" /> Vaciar
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <p className="text-center text-sm text-slate-500 dark:text-zinc-400 py-8">
              Aún no agregas artículos a tu selección.
            </p>
          ) : (
            <>
              {items.map(({ product, qty }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-zinc-900/80 border border-slate-200/80 dark:border-zinc-800"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {product.name}
                    </p>
                    {product.price > 0 && (
                      <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        {formatCurrency(product.price * qty, tenant.currency)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onChangeQty(product.id, -1)}
                      className="w-8 h-8 rounded-xl bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-center text-slate-700 dark:text-zinc-200 active:scale-95"
                      aria-label="Restar uno"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeQty(product.id, 1)}
                      className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center active:scale-95"
                      aria-label="Sumar uno"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-2 space-y-2.5">
                <input
                  id="cart-customer-name"
                  name="customerName"
                  autoComplete="name"
                  aria-label="Tu nombre o referencia"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Tu nombre o referencia (opcional)"
                  className="w-full bg-white dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600"
                />
                <textarea
                  id="cart-customer-note"
                  name="customerNote"
                  aria-label="Comentarios adicionales"
                  rows={2}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Comentarios adicionales (ej. especificaciones, horario, entrega...)"
                  className="w-full bg-white dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600 resize-none"
                />
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-950/60 space-y-3">
            {subtotal > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-600 dark:text-zinc-400">Total estimado</span>
                <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {formatCurrency(subtotal, tenant.currency)}
                </span>
              </div>
            )}

            {whatsappPhone ? (
              <a
                href={buildWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 transition active:scale-95"
              >
                <MessageCircle className="w-5 h-5" />
                Enviar pedido por WhatsApp
              </a>
            ) : (
              <p className="text-center text-xs font-medium text-slate-500 dark:text-zinc-400">
                Muestra tu selección en mostrador o recepción para ser atendido.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
