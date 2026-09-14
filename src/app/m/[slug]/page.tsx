'use client';

import React, { useState, useEffect, useMemo, use } from 'react';
import { Tenant, Category, Product, MobilePromoConfig } from '@/lib/types';
import {
  Search,
  Sparkles,
  X,
  Tag,
  Clock,
} from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ClientMenuPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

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

  // Filtrado de productos por categoría y búsqueda
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === 'all'
          ? true
          : selectedCategory === 'promos'
          ? p.isMonthlyPromo
          : p.categoryId === selectedCategory;

      const matchesSearch =
        searchQuery.trim() === '' ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCat && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleOpenProduct = (p: Product) => {
    setSelectedProduct(p);
    fetch(`/api/products/${p.id}/view`, { method: 'POST' }).catch(() => {});
  };

  if (!tenant) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6 text-center">
        <p className="text-zinc-400">Cargando menú digital...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-16 max-w-md mx-auto relative shadow-2xl">
      {/* CABECERA DEL NEGOCIO */}
      <header className="relative bg-zinc-900 border-b border-zinc-800 p-5 pt-8">
        <div className="flex items-center gap-4">
          {tenant.logoUrl ? (
            <img
              src={tenant.logoUrl}
              alt={tenant.businessName}
              className="w-16 h-16 rounded-2xl object-cover border border-zinc-700 shadow-md flex-shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-black text-2xl">
              {tenant.businessName.charAt(0)}
            </div>
          )}
          <div>
            <h1 className="text-xl font-black text-white leading-tight">{tenant.businessName}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <Clock className="w-3 h-3" /> Abierto ahora
              </span>
              <span className="text-xs text-zinc-400">• Menú Digital</span>
            </div>
          </div>
        </div>

        {/* Buscador en Vivo */}
        <div className="relative mt-5">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Buscar tacos, bebidas, postres..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl pl-10 pr-4 py-3 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition"
          />
        </div>
      </header>

      {/* TABS DE CATEGORÍAS (STICKY HORIZONTAL SCROLL) */}
      <div className="sticky top-0 z-20 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800 px-4 py-2.5 flex gap-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
            selectedCategory === 'all'
              ? 'bg-amber-500 text-zinc-950 shadow-md'
              : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
          }`}
        >
          Todo el Menú
        </button>

        <button
          onClick={() => setSelectedCategory('promos')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
            selectedCategory === 'promos'
              ? 'bg-rose-600 text-white shadow-md'
              : 'bg-zinc-900 text-rose-400 border border-rose-500/30'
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
                ? 'bg-amber-500 text-zinc-950 shadow-md'
                : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* LISTA DE PRODUCTOS */}
      <main className="p-4 space-y-3">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 text-zinc-500 text-xs">
            No se encontraron productos en esta sección.
          </div>
        ) : (
          filteredProducts.map((p) => (
            <div
              key={p.id}
              onClick={() => handleOpenProduct(p)}
              className="flex items-center gap-3 p-3 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 shadow-sm cursor-pointer hover:border-zinc-700 transition active:scale-[0.99]"
            >
              <img
                src={p.imageUrl}
                alt={p.name}
                className="w-20 h-20 rounded-xl object-cover bg-zinc-800 flex-shrink-0"
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="text-sm font-black text-white truncate">{p.name}</h3>
                  {p.badge && (
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      {p.badge}
                    </span>
                  )}
                  {p.isMonthlyPromo && !p.badge && (
                    <span className="text-[9px] bg-rose-500/20 text-rose-400 font-bold px-1.5 py-0.5 rounded border border-rose-500/30">
                      Oferta
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5 leading-relaxed">{p.description}</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-base font-black text-amber-400 font-mono">
                    ${Number(p.price).toFixed(2)}
                  </span>
                  {p.originalPrice && (
                    <span className="text-xs text-zinc-500 line-through font-mono font-semibold">
                      ${Number(p.originalPrice).toFixed(2)}
                    </span>
                  )}
                  {!p.isAvailable && (
                    <span className="text-[10px] text-rose-400 font-bold bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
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
      <footer className="text-center py-6 px-4 border-t border-zinc-900 text-[11px] text-zinc-500">
        <p>Menú oficial de <strong className="text-zinc-400">{tenant.businessName}</strong></p>
        <p className="mt-1 font-mono text-[10px] text-zinc-600">Licencia Autorizada #{tenant.licenseKey}</p>
      </footer>

      {/* MODAL POPUP PROMOCIONAL (BIENVENIDA) */}
      {showPromoPopup && promoConfig && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-5 animate-in fade-in">
          <div className="relative bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-sm shadow-2xl text-center">
            <button
              onClick={() => setShowPromoPopup(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {promoConfig.popupImageUrl && (
              <div className="w-full h-44 rounded-2xl overflow-hidden mb-4 shadow">
                <img src={promoConfig.popupImageUrl} alt={promoConfig.popupTitle} className="w-full h-full object-cover" />
              </div>
            )}

            <h2 className="text-lg font-black text-white">{promoConfig.popupTitle}</h2>
            <p className="text-xs text-zinc-300 mt-2 leading-relaxed">{promoConfig.popupDescription}</p>

            <button
              onClick={() => setShowPromoPopup(false)}
              className="w-full mt-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow-lg transition"
            >
              {promoConfig.popupButtonText || 'Explorar Menú Completo'}
            </button>
          </div>
        </div>
      )}

      {/* MODAL DETALLE DE PRODUCTO */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-sm shadow-2xl relative animate-in fade-in slide-in-from-bottom-6">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-800/80 text-zinc-300 hover:text-white z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-full h-48 rounded-2xl overflow-hidden mb-4 bg-zinc-800">
              <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="w-full h-full object-cover" />
            </div>

            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-white">{selectedProduct.name}</h2>
              {selectedProduct.badge && (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  {selectedProduct.badge}
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{selectedProduct.description}</p>

            <div className="flex items-baseline justify-between mt-4 pt-4 border-t border-zinc-800">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-amber-400 font-mono">
                  ${Number(selectedProduct.price).toFixed(2)}
                </span>
                {selectedProduct.originalPrice && (
                  <span className="text-sm font-semibold text-zinc-500 line-through font-mono">
                    ${Number(selectedProduct.originalPrice).toFixed(2)}
                  </span>
                )}
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                  selectedProduct.isAvailable
                    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                    : 'text-rose-400 bg-rose-500/10 border-rose-500/30'
                }`}
              >
                {selectedProduct.isAvailable ? 'Disponible' : 'Agotado'}
              </span>
            </div>

            <button
              onClick={() => setSelectedProduct(null)}
              className="w-full mt-5 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs"
            >
              Cerrar Detalle
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
