'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  Sparkles,
  Plus,
  ShoppingBag,
  MessageCircle,
  Flame,
  Tv,
} from 'lucide-react';
import type { Category, MobilePromoConfig, Product, PublicTenant } from '@/lib/types';
import { ThemeToggle } from '@/lib/theme';
import { formatCurrency, isCategoryActiveAt } from '@/features/tv/utils/media';
import { CartDrawer, type CartEntry } from '@/features/mobile-menu/CartDrawer';
import { ProductDetailModal } from '@/features/mobile-menu/ProductDetailModal';

interface MobileCatalogClientProps {
  tenant: PublicTenant;
  categories: Category[];
  products: Product[];
  mobilePromo: MobilePromoConfig | null;
}

function normalizeWhatsAppPhone(phone?: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return null;
  // Si es número local de 10 dígitos, anteponer lada MX (52) como default práctico;
  // si ya incluye código de país (>10 dígitos), conservar intacto.
  return digits.length === 10 ? `52${digits}` : digits;
}

export function MobileCatalogClient({
  tenant,
  categories,
  products,
  mobilePromo,
}: MobileCatalogClientProps) {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [showPromoPopup, setShowPromoPopup] = useState(false);

  const whatsappPhone = useMemo(() => normalizeWhatsAppPhone(tenant.phone), [tenant.phone]);

  // Registrar escaneo QR una vez por sesión (evita sobreconteo por recargas)
  useEffect(() => {
    const key = `conviertv_qr_tracked_${tenant.id}`;
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        fetch(`/api/qr-scan/${tenant.id}`, { method: 'POST' }).catch(() => {});
      }
    } catch {
      // ignore
    }
  }, [tenant.id]);

  // Mostrar popup de bienvenida máximo 1 vez por sesión
  useEffect(() => {
    if (!mobilePromo?.popupEnabled || !mobilePromo.popupTitle?.trim()) return;
    const seenKey = `conviertv_promo_seen_${tenant.id}`;
    try {
      if (sessionStorage.getItem(seenKey)) return;
    } catch {
      // ignore
    }
    const timer = setTimeout(() => {
      setShowPromoPopup(true);
      try {
        sessionStorage.setItem(seenKey, '1');
      } catch {
        // ignore
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [mobilePromo, tenant.id]);

  // Categorías activas en el horario actual con al menos 1 elemento
  const activeCategories = useMemo(() => {
    const now = new Date();
    return categories
      .filter((c) => isCategoryActiveAt(c, now))
      .filter((c) => products.some((p) => p.categoryId === c.id))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [categories, products]);

  const activeCategoryIds = useMemo(
    () => new Set(activeCategories.map((c) => c.id)),
    [activeCategories],
  );

  // Productos visibles (disponibles primero, agotados atenuados al final)
  const visibleProducts = useMemo(() => {
    const base = products.filter((p) => {
      if (categories.length > 0 && p.categoryId && !activeCategoryIds.has(p.categoryId)) {
        return false;
      }
      return true;
    });

    const filtered = base.filter((p) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      if (activeTab === 'tv') return p.isFeatured || p.isMonthlyPromo;
      if (activeTab === 'promos') return p.isMonthlyPromo || (typeof p.originalPrice === 'number' && p.originalPrice > p.price);
      if (activeTab !== 'all') return p.categoryId === activeTab;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (a.isAvailable !== b.isAvailable) return a.isAvailable ? -1 : 1;
      return a.sortOrder - b.sortOrder;
    });
  }, [products, categories.length, activeCategoryIds, search, activeTab]);

  const featuredStrip = useMemo(
    () => products.filter((p) => p.isAvailable && (p.isFeatured || p.isMonthlyPromo)).slice(0, 6),
    [products],
  );

  const hasPromos = useMemo(
    () =>
      products.some(
        (p) =>
          p.isAvailable &&
          (p.isMonthlyPromo || (typeof p.originalPrice === 'number' && p.originalPrice > p.price)),
      ),
    [products],
  );

  const topViewedId = useMemo(() => {
    let best: Product | null = null;
    for (const p of products) {
      if (p.viewsCount >= 5 && (!best || p.viewsCount > best.viewsCount)) best = p;
    }
    return best?.id ?? null;
  }, [products]);

  const cartEntries: CartEntry[] = useMemo(() => {
    const list: CartEntry[] = [];
    for (const [id, qty] of Object.entries(cart)) {
      if (qty <= 0) continue;
      const product = products.find((p) => p.id === id);
      if (product) list.push({ product, qty });
    }
    return list;
  }, [cart, products]);

  const cartCount = useMemo(() => cartEntries.reduce((s, e) => s + e.qty, 0), [cartEntries]);
  const cartSubtotal = useMemo(
    () => cartEntries.reduce((s, e) => s + e.product.price * e.qty, 0),
    [cartEntries],
  );

  const handleOpenProduct = (p: Product) => {
    setSelectedProduct(p);
    fetch(`/api/products/${p.id}/view`, { method: 'POST' }).catch(() => {});
  };

  const handleAddToCart = (p: Product) => {
    if (!p.isAvailable) return;
    setCart((prev) => ({ ...prev, [p.id]: (prev[p.id] ?? 0) + 1 }));
  };

  const handleChangeQty = (productId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = (prev[productId] ?? 0) + delta;
      if (nextQty <= 0) {
        const clone = { ...prev };
        delete clone[productId];
        return clone;
      }
      return { ...prev, [productId]: nextQty };
    });
  };

  const upsellItems = useMemo(() => {
    if (!selectedProduct) return [];
    const candidates = products.filter(
      (p) => p.id !== selectedProduct.id && p.isAvailable && p.categoryId !== selectedProduct.categoryId,
    );
    return [...candidates]
      .sort((a, b) => Number(b.isFeatured || b.isMonthlyPromo) - Number(a.isFeatured || a.isMonthlyPromo))
      .slice(0, 3);
  }, [products, selectedProduct]);

  const handlePromoAction = () => {
    setShowPromoPopup(false);
    if (hasPromos) {
      setActiveTab('promos');
    } else if (featuredStrip.length > 0) {
      setActiveTab('tv');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white pb-28">
      <div className="max-w-md mx-auto min-h-screen flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#141418]/95 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800 px-4 pt-3.5 pb-3 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {tenant.logoUrl ? (
                <img
                  src={tenant.logoUrl}
                  alt={tenant.businessName}
                  className="w-10 h-10 rounded-xl object-contain bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-1 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-bold text-lg flex items-center justify-center shrink-0">
                  {tenant.businessName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h1 className="text-base font-extrabold truncate leading-tight">
                  {tenant.businessName}
                </h1>
                <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                  Catálogo digital interactivo
                </p>
              </div>
            </div>

            <ThemeToggle variant="icon" size="sm" />
          </div>

          {/* Buscador */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="mobile-catalog-search"
              name="catalogSearch"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar en el catálogo..."
              aria-label="Buscar en el catálogo"
              className="w-full bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl pl-10 pr-9 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-600 transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Pestañas de categorías */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 pr-6 scrollbar-none scroll-fade-r">
            {[
              { id: 'all', label: 'Todo' },
              ...(featuredStrip.length > 0 ? [{ id: 'tv', label: 'En Pantalla' }] : []),
              ...(hasPromos ? [{ id: 'promos', label: 'Promociones' }] : []),
              ...activeCategories.map((c) => ({ id: c.id, label: c.name })),
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition shrink-0 ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        <main className="flex-1 px-4 pt-4 space-y-5">
          {/* Carrusel "En Pantalla Ahora" (oculto en catálogos de ≤ 3 ítems para evitar duplicar tarjetas) */}
          {activeTab === 'all' && !search.trim() && products.length >= 4 && featuredStrip.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <Tv className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Destacados en Pantalla
                </h2>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
                {featuredStrip.map((item) => (
                  <div
                    key={item.id}
                    className="w-40 shrink-0 rounded-2xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenProduct(item)}
                      className="text-left flex-1"
                    >
                      <div className="relative h-24 bg-slate-100 dark:bg-zinc-900">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-zinc-700">
                            <Sparkles className="w-7 h-7" />
                          </div>
                        )}
                        {item.badge && (
                          <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold uppercase">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {item.name}
                        </p>
                        {item.price > 0 && (
                          <p className="text-xs font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">
                            {formatCurrency(item.price, tenant.currency)}
                          </p>
                        )}
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Lista del catálogo */}
          <section className="space-y-2.5">
            {visibleProducts.length === 0 ? (
              <div className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-1.5">
                <p className="text-sm font-bold text-slate-700 dark:text-zinc-200">
                  No encontramos resultados
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Prueba con otra palabra clave o cambia de sección.
                </p>
              </div>
            ) : (
              visibleProducts.map((item) => {
                const hasDiscount =
                  typeof item.originalPrice === 'number' &&
                  item.originalPrice > item.price &&
                  item.price > 0;
                const pctOff = hasDiscount
                  ? Math.round(((item.originalPrice! - item.price) / item.originalPrice!) * 100)
                  : 0;
                const qty = cart[item.id] ?? 0;

                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 p-3 flex items-center gap-3 shadow-sm transition ${
                      !item.isAvailable ? 'opacity-55' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenProduct(item)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left"
                    >
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-900 shrink-0 flex items-center justify-center">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <Sparkles className="w-6 h-6 text-slate-300 dark:text-zinc-700" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {item.badge && (
                            <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-700 dark:text-blue-400 text-[10px] font-bold uppercase">
                              {item.badge}
                            </span>
                          )}
                          {pctOff >= 5 && (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                              -{pctOff}%
                            </span>
                          )}
                          {item.id === topViewedId && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                              <Flame className="w-3 h-3" /> Popular
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
                          {item.name}
                        </h3>

                        {item.description && (
                          <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2 leading-snug">
                            {item.description}
                          </p>
                        )}

                        <div className="flex items-baseline gap-2 pt-0.5">
                          {item.price > 0 && (
                            <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                              {formatCurrency(item.price, tenant.currency)}
                            </span>
                          )}
                          {hasDiscount && (
                            <span className="text-xs line-through text-slate-400">
                              {formatCurrency(item.originalPrice!, tenant.currency)}
                            </span>
                          )}
                          {!item.isAvailable && (
                            <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                              Agotado
                            </span>
                          )}
                        </div>
                      </div>
                    </button>

                    {item.isAvailable && (
                      <button
                        type="button"
                        onClick={() => handleAddToCart(item)}
                        className={`shrink-0 h-10 px-3 rounded-xl font-bold text-xs flex items-center gap-1 transition active:scale-95 ${
                          qty > 0
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-zinc-800 dark:hover:bg-blue-600 text-slate-800 dark:text-zinc-200'
                        }`}
                        aria-label={`Agregar ${item.name}`}
                      >
                        <Plus className="w-4 h-4" />
                        {qty > 0 ? <span>{qty}</span> : null}
                      </button>
                    )}
                  </article>
                );
              })
            )}
          </section>

          <footer className="py-6 text-center text-[11px] text-slate-400 dark:text-zinc-500">
            Catálogo interactivo impulsado por <strong className="text-slate-600 dark:text-zinc-300">ConvierTV</strong>
          </footer>
        </main>
      </div>

      {/* Barra inferior fija: Carrito (si hay artículos) o contacto directo WhatsApp */}
      <div className="fixed bottom-4 inset-x-0 z-40 px-4 pointer-events-none">
        <div className="max-w-md mx-auto pointer-events-auto">
          {cartCount > 0 ? (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="w-full flex items-center justify-between gap-3 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3.5 rounded-2xl shadow-xl shadow-blue-600/30 transition active:scale-[0.98]"
            >
              <span className="flex items-center gap-2 font-bold text-sm">
                <ShoppingBag className="w-4 h-4" />
                Ver mi selección ({cartCount})
              </span>
              {cartSubtotal > 0 && (
                <span className="font-extrabold text-sm bg-white/15 px-3 py-1 rounded-xl">
                  {formatCurrency(cartSubtotal, tenant.currency)}
                </span>
              )}
            </button>
          ) : whatsappPhone ? (
            <a
              href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
                `Hola ${tenant.businessName}, estoy viendo su catálogo digital y me gustaría más información.`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 px-5 rounded-2xl shadow-xl shadow-emerald-600/25 transition active:scale-[0.98]"
            >
              <MessageCircle className="w-5 h-5" />
              Contactar por WhatsApp
            </a>
          ) : null}
        </div>
      </div>

      {/* Popup de bienvenida accionable */}
      {showPromoPopup && mobilePromo && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowPromoPopup(false)}
          role="dialog"
          aria-modal="true"
          aria-label={mobilePromo.popupTitle}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {mobilePromo.popupImageUrl && (
              <div className="h-44 w-full bg-slate-100 dark:bg-zinc-900 overflow-hidden">
                <img
                  src={mobilePromo.popupImageUrl}
                  alt={mobilePromo.popupTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-6 text-center space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {mobilePromo.popupTitle}
              </h2>
              {mobilePromo.popupDescription && (
                <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {mobilePromo.popupDescription}
                </p>
              )}
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handlePromoAction}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition active:scale-95"
                >
                  {mobilePromo.popupButtonText || 'Ver Promociones'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPromoPopup(false)}
                  className="w-full py-2 text-xs font-semibold text-slate-500 dark:text-zinc-400"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        tenant={tenant}
        upsellItems={upsellItems}
        cart={cart}
        qtyInCart={selectedProduct ? (cart[selectedProduct.id] ?? 0) : 0}
        whatsappPhone={whatsappPhone}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenProduct={handleOpenProduct}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartEntries}
        tenant={tenant}
        onChangeQty={handleChangeQty}
        onClear={() => setCart({})}
        whatsappPhone={whatsappPhone}
      />
    </div>
  );
}
