'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Tenant, Category, Product, MobilePromoConfig } from '@/lib/types';
import {
  Search,
  Sparkles,
  X,
  Tag,
  Clock,
  Tv,
  Flame,
  ArrowRight,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { ThemeToggle } from '@/lib/theme';

// Helper para optimizar imágenes servidas a través de Cloudinary CDN o fallback nativo
function getOptimizedImageUrl(url?: string, width = 400): string {
  if (!url) return '';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
}

export default function ClientMenuPage() {
  const routeParams = useParams<{ slug: string }>();
  const slug = (routeParams?.slug as string) || '';

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [promoConfig, setPromoConfig] = useState<MobilePromoConfig | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPromoPopup, setShowPromoPopup] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const tenantRes = await fetch(`/api/tenants?slug=${slug}`);
        if (!tenantRes.ok) return;
        const t: Tenant = await tenantRes.json();
        setTenant(t);

        const [catsRes, prodsRes, promoRes] = await Promise.all([
          fetch(`/api/categories?tenantId=${t.id}`),
          fetch(`/api/products?tenantId=${t.id}`),
          fetch(`/api/mobile-promo/${t.id}`),
        ]);

        if (catsRes.ok) setCategories(await catsRes.json());
        if (prodsRes.ok) setProducts(await prodsRes.json());

        if (promoRes.ok) {
          const promo: MobilePromoConfig = await promoRes.json();
          setPromoConfig(promo);
          if (promo.popupEnabled) {
            setTimeout(() => setShowPromoPopup(true), 800);
          }
        }

        // Incrementar contador de escaneos QR
        fetch(`/api/qr-scan/${t.id}`, { method: 'POST' }).catch(() => {});
      } catch (err) {
        console.error('Error cargando menú:', err);
      }
    };

    loadData();
  }, [slug]);

  // Productos destacados en la pantalla TV física
  const tvFeaturedProducts = useMemo(() => {
    return products.filter((p) => p.isFeatured || p.isMonthlyPromo);
  }, [products]);

  // Filtrado de productos por categoría y búsqueda
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === 'all'
          ? true
          : selectedCategory === 'promos'
          ? p.isMonthlyPromo
          : selectedCategory === 'tv_featured'
          ? (p.isFeatured || p.isMonthlyPromo)
          : p.categoryId === selectedCategory;

      const matchesSearch =
        searchQuery.trim() === '' ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCat && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  // Sugerencias de Upselling / Cross-selling para complementar la orden
  const upsellSuggestions = useMemo(() => {
    if (!selectedProduct) return [];
    return products
      .filter((p) => p.id !== selectedProduct.id && p.isAvailable && p.categoryId !== selectedProduct.categoryId)
      .slice(0, 2);
  }, [products, selectedProduct]);

  const handleOpenProduct = (p: Product) => {
    setSelectedProduct(p);
    fetch(`/api/products/${p.id}/view`, { method: 'POST' }).catch(() => {});
  };

  // Enlace directo a WhatsApp si el negocio cuenta con teléfono registrado
  const whatsappUrl = useMemo(() => {
    if (!tenant?.phone) return null;
    const clean = tenant.phone.replace(/\D/g, '');
    if (!clean) return null;
    const full = clean.startsWith('52') ? clean : `52${clean}`;
    return `https://wa.me/${full}?text=${encodeURIComponent(
      `¡Hola ${tenant.businessName}! Estoy viendo su menú digital y me gustaría hacer un pedido.`
    )}`;
  }, [tenant]);

  const orderWhatsappUrl = useMemo(() => {
    if (!tenant?.phone || !selectedProduct) return null;
    const clean = tenant.phone.replace(/\D/g, '');
    if (!clean) return null;
    const full = clean.startsWith('52') ? clean : `52${clean}`;
    return `https://wa.me/${full}?text=${encodeURIComponent(
      `¡Hola ${tenant.businessName}! Quisiera ordenar: *${selectedProduct.name}* ($${Number(selectedProduct.price).toFixed(2)}) desde su menú digital.`
    )}`;
  }, [tenant, selectedProduct]);

  if (!tenant) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-white flex items-center justify-center p-6 text-center">
        <p className="text-slate-500 dark:text-zinc-400 font-medium">Cargando menú digital...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans pb-16 max-w-md mx-auto relative shadow-2xl transition-colors duration-200">
      {/* CABECERA DEL NEGOCIO */}
      <header className="relative bg-white dark:bg-zinc-900 border-b border-slate-200/80 dark:border-zinc-800 p-5 pt-7 shadow-sm transition-colors duration-200">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {tenant.logoUrl ? (
              <img
                src={getOptimizedImageUrl(tenant.logoUrl, 120)}
                alt={tenant.businessName}
                loading="lazy"
                className="w-14 h-14 rounded-2xl object-contain p-1 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 shadow-sm flex-shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500 font-black text-2xl flex-shrink-0">
                {tenant.businessName.charAt(0)}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-lg font-black text-slate-900 dark:text-white leading-tight truncate">
                {tenant.businessName}
              </h1>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  <Clock className="w-3 h-3" /> Abierto
                </span>
                <span className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                  Catálogo Digital
                </span>
              </div>
            </div>
          </div>

          <ThemeToggle variant="pill" size="sm" className="flex-shrink-0" />
        </div>

        {/* Buscador en Vivo */}
        <div className="relative mt-4">
          <Search className="w-4 h-4 text-slate-400 dark:text-zinc-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Buscar tacos, bebidas, postres..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-zinc-200 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/20 transition"
          />
        </div>

        <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-2.5 text-center flex items-center justify-center gap-1.5">
          <span>👀</span> Explora platillos y precios a tu tiempo. <em>Pide a tu mesero o en caja.</em>
        </p>
      </header>

      {/* TABS DE CATEGORÍAS (STICKY HORIZONTAL SCROLL) */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800 px-4 py-2.5 flex gap-2 overflow-x-auto no-scrollbar transition-colors duration-200">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
            selectedCategory === 'all'
              ? 'bg-amber-500 text-zinc-950 shadow-md font-black'
              : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border border-slate-200/80 dark:border-zinc-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Todo el Menú
        </button>

        <button
          onClick={() => setSelectedCategory('tv_featured')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
            selectedCategory === 'tv_featured'
              ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
              : 'bg-slate-100 dark:bg-zinc-900 text-amber-600 dark:text-amber-400 border border-amber-500/30'
          }`}
        >
          <Tv className="w-3.5 h-3.5" /> En Pantalla TV
        </button>

        <button
          onClick={() => setSelectedCategory('promos')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
            selectedCategory === 'promos'
              ? 'bg-rose-600 text-white shadow-md font-black'
              : 'bg-slate-100 dark:bg-zinc-900 text-rose-600 dark:text-rose-400 border border-rose-500/30'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Promos del Mes
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              selectedCategory === cat.id
                ? 'bg-amber-500 text-zinc-950 shadow-md font-black'
                : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border border-slate-200/80 dark:border-zinc-800 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* SECCIÓN ESPECIAL: VISTO EN PANTALLA AHORA (Sincronización con TV) */}
      {selectedCategory === 'all' && !searchQuery.trim() && tvFeaturedProducts.length > 0 && (
        <section className="px-4 pt-4">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              <h2 className="text-xs font-black uppercase text-amber-600 dark:text-amber-400 tracking-wider flex items-center gap-1">
                <Tv className="w-3.5 h-3.5" /> Visto en Pantalla Ahora
              </h2>
            </div>
            <button
              onClick={() => setSelectedCategory('tv_featured')}
              className="text-[11px] text-slate-500 hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400 flex items-center gap-0.5 font-bold transition"
            >
              Ver todos <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
            {tvFeaturedProducts.slice(0, 5).map((p) => (
              <div
                key={p.id}
                onClick={() => handleOpenProduct(p)}
                className="w-36 flex-shrink-0 bg-white dark:bg-zinc-900/95 border border-amber-500/30 dark:border-amber-500/25 hover:border-amber-500 rounded-2xl p-2.5 shadow-sm dark:shadow-md cursor-pointer transition active:scale-95 group"
              >
                <div className="relative w-full h-24 rounded-xl overflow-hidden mb-2 bg-slate-100 dark:bg-zinc-800">
                  <img
                    src={getOptimizedImageUrl(p.imageUrl, 300)}
                    alt={p.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  {p.badge ? (
                    <span className="absolute top-1.5 right-1.5 bg-amber-500 text-zinc-950 text-[8px] font-black uppercase px-1.5 py-0.5 rounded shadow">
                      {p.badge}
                    </span>
                  ) : (
                    <span className="absolute top-1.5 left-1.5 bg-rose-600 text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded shadow">
                      TV
                    </span>
                  )}
                </div>
                <h3 className="text-xs font-black text-slate-900 dark:text-white truncate">{p.name}</h3>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-xs font-black text-amber-600 dark:text-amber-400 font-mono">
                    ${Number(p.price).toFixed(2)}
                  </span>
                  {p.originalPrice && (
                    <span className="text-[10px] text-slate-400 dark:text-zinc-500 line-through font-mono">
                      ${Number(p.originalPrice).toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* LISTA DE PRODUCTOS */}
      <main className="p-4 space-y-3">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 text-slate-400 dark:text-zinc-500 text-xs">
            No se encontraron productos en esta sección.
          </div>
        ) : (
          filteredProducts.map((p) => (
            <div
              key={p.id}
              onClick={() => handleOpenProduct(p)}
              className="flex items-center gap-3 p-3 bg-white dark:bg-zinc-900/90 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 shadow-sm cursor-pointer hover:border-amber-500/40 dark:hover:border-zinc-700 transition active:scale-[0.99]"
            >
              <img
                src={getOptimizedImageUrl(p.imageUrl, 200)}
                alt={p.name}
                loading="lazy"
                className="w-20 h-20 rounded-xl object-cover bg-slate-100 dark:bg-zinc-800 flex-shrink-0"
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">{p.name}</h3>
                  {p.badge && (
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                      {p.badge}
                    </span>
                  )}
                  {p.isMonthlyPromo && !p.badge && (
                    <span className="text-[9px] bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold px-1.5 py-0.5 rounded border border-rose-500/30">
                      Oferta
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-2 mt-0.5 leading-relaxed">{p.description}</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-base font-black text-amber-600 dark:text-amber-400 font-mono">
                    ${Number(p.price).toFixed(2)}
                  </span>
                  {p.originalPrice && (
                    <span className="text-xs text-slate-400 dark:text-zinc-500 line-through font-mono font-semibold">
                      ${Number(p.originalPrice).toFixed(2)}
                    </span>
                  )}
                  {!p.isAvailable && (
                    <span className="text-[10px] text-rose-600 dark:text-rose-400 font-bold bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                      Agotado
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </main>

      {/* FOOTER DISCRETO CON ID DE LICENCIA */}
      <footer className="text-center py-6 px-4 border-t border-slate-200 dark:border-zinc-900 text-[11px] text-slate-500 dark:text-zinc-500">
        <p>Menú oficial de <strong className="text-slate-700 dark:text-zinc-400">{tenant.businessName}</strong></p>
        <p className="mt-1 font-mono text-[10px] text-slate-400 dark:text-zinc-600">Licencia Autorizada #{tenant.licenseKey}</p>
      </footer>

      {/* MODAL POPUP PROMOCIONAL (BIENVENIDA) */}
      {showPromoPopup && promoConfig && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-5 animate-in fade-in">
          <div className="relative bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl p-5 w-full max-w-sm shadow-2xl text-center">
            <button
              onClick={() => setShowPromoPopup(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-400 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            {promoConfig.popupImageUrl && (
              <div className="w-full h-44 rounded-2xl overflow-hidden mb-4 shadow">
                <img
                  src={getOptimizedImageUrl(promoConfig.popupImageUrl, 600)}
                  alt={promoConfig.popupTitle}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <h2 className="text-lg font-black text-slate-900 dark:text-white">{promoConfig.popupTitle}</h2>
            <p className="text-xs text-slate-600 dark:text-zinc-300 mt-2 leading-relaxed">{promoConfig.popupDescription}</p>

            <button
              onClick={() => setShowPromoPopup(false)}
              className="w-full mt-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow-lg transition active:scale-95"
            >
              {promoConfig.popupButtonText || 'Explorar Menú Completo'}
            </button>
          </div>
        </div>
      )}

      {/* MODAL DETALLE DE PRODUCTO */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl p-5 w-full max-w-sm shadow-2xl relative animate-in fade-in slide-in-from-bottom-6">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/80 dark:bg-zinc-800/80 text-slate-600 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white z-10 shadow-sm transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-full h-48 rounded-2xl overflow-hidden mb-4 bg-slate-100 dark:bg-zinc-800 flex items-center justify-center p-2">
              <img
                src={getOptimizedImageUrl(selectedProduct.imageUrl, 600)}
                alt={selectedProduct.name}
                className="max-w-full max-h-full object-contain"
              />
            </div>

            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">{selectedProduct.name}</h2>
              {selectedProduct.badge && (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  {selectedProduct.badge}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">{selectedProduct.description}</p>

            <div className="flex items-baseline justify-between mt-4 pt-4 border-t border-slate-200 dark:border-zinc-800">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
                  ${Number(selectedProduct.price).toFixed(2)}
                </span>
                {selectedProduct.originalPrice && (
                  <span className="text-sm font-semibold text-slate-400 dark:text-zinc-500 line-through font-mono">
                    ${Number(selectedProduct.originalPrice).toFixed(2)}
                  </span>
                )}
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                  selectedProduct.isAvailable
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                    : 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/30'
                }`}
              >
                {selectedProduct.isAvailable ? 'Disponible' : 'Agotado'}
              </span>
            </div>

            {/* BOTÓN DIRECTO DE PEDIDO POR WHATSAPP */}
            {orderWhatsappUrl && selectedProduct.isAvailable && (
              <a
                href={orderWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full mt-3.5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition"
              >
                <MessageCircle className="w-4 h-4 fill-zinc-950" />
                <span>Pedir este platillo por WhatsApp</span>
              </a>
            )}

            {/* TÁCTICA DE AUMENTO DE TICKET: SUGERENCIAS PARA ACOMPAÑAR */}
            {upsellSuggestions.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-zinc-800/80 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-black uppercase text-amber-600 dark:text-amber-400 tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> ¿Deseas acompañar tu orden?
                  </p>
                  <span className="text-[10px] text-slate-500 dark:text-zinc-500">Combo ideal</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {upsellSuggestions.map((sug) => (
                    <button
                      key={sug.id}
                      type="button"
                      onClick={() => handleOpenProduct(sug)}
                      className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 hover:border-amber-500/50 text-left transition group active:scale-95"
                    >
                      <img
                        src={getOptimizedImageUrl(sug.imageUrl, 120)}
                        alt={sug.name}
                        loading="lazy"
                        className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-slate-900 dark:text-white truncate group-hover:text-amber-600 dark:group-hover:text-amber-400 transition">{sug.name}</p>
                        <p className="text-[10px] font-mono font-black text-amber-600 dark:text-amber-400">+${Number(sug.price).toFixed(2)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mensaje amigable para pedir presencialmente */}
            <div className="mt-3.5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center">
              <p className="text-[11px] text-amber-800 dark:text-amber-300 font-bold">
                🛎️ Para ordenar este platillo:
              </p>
              <p className="text-[10px] text-slate-600 dark:text-zinc-400 mt-0.5">
                Pídelo a tu mesero en mesa, en caja o a través de WhatsApp.
              </p>
            </div>

            <button
              onClick={() => setSelectedProduct(null)}
              className="w-full mt-3 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-white font-bold text-xs active:scale-98 transition"
            >
              Seguir explorando la carta
            </button>
          </div>
        </div>
      )}

      {/* BOTÓN FLOTANTE DIRECTO DE WHATSAPP PARA ORDENAR */}
      {whatsappUrl && (
        <div className="fixed bottom-4 right-4 z-40">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs shadow-2xl shadow-emerald-500/40 border border-emerald-400/80 transition active:scale-95"
            title="Pedir por WhatsApp"
          >
            <MessageCircle className="w-4 h-4 fill-zinc-950" />
            <span>Pedir por WhatsApp</span>
          </a>
        </div>
      )}
    </div>
  );
}
