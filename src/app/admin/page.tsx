'use client';

import React, { useState, useEffect } from 'react';
import { Store, subscribeToSync } from '@/lib/store';
import { Tenant, Screen, Product, PromoBanner, DisplayMode, ScreenOrientation } from '@/lib/types';
import {
  Store as StoreIcon,
  Tv,
  DollarSign,
  CheckCircle2,
  XCircle,
  Eye,
  Sliders,
  Lock,
  Plus,
  Trash2,
  Radio,
  ExternalLink,
  Sparkles,
  Layers,
  Image as ImageIcon,
} from 'lucide-react';
import Link from 'next/link';

export default function AdminPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [activeTenantId, setActiveTenantId] = useState<string>('');
  const [screens, setScreens] = useState<Screen[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'screen' | 'banners' | 'stats'>('products');

  // Estado para nuevo producto
  const [showNewProductModal, setShowNewProductModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImage, setNewProdImage] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('');

  // Estado para nuevo banner
  const [newBannerUrl, setNewBannerUrl] = useState('');
  const [bannerError, setBannerError] = useState('');

  const loadData = () => {
    const list = Store.getTenants();
    setTenants(list);
    const currentId = activeTenantId || list[0]?.id;
    if (currentId) {
      setActiveTenantId(currentId);
      setScreens(Store.getScreens(currentId));
      setProducts(Store.getProducts(currentId));
      setBanners(Store.getBanners(currentId));
    }
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToSync(() => {
      loadData();
    });
    return () => unsub();
  }, [activeTenantId]);

  const currentTenant = tenants.find((t) => t.id === activeTenantId);
  const currentScreen = screens[0];
  const categories = currentTenant ? Store.getCategories(currentTenant.id) : [];

  // Toggle rápido de disponibilidad
  const handleToggleAvailable = (productId: string) => {
    Store.toggleProductAvailability(productId);
  };

  // Edición rápida de precio
  const handleUpdatePrice = (productId: string, currentPrice: number) => {
    const entered = window.prompt('Ingresa el nuevo precio:', currentPrice.toString());
    if (entered !== null) {
      const num = parseFloat(entered);
      if (!isNaN(num) && num >= 0) {
        Store.updateProductPrice(productId, num);
      }
    }
  };

  // Cambiar modo de plantilla
  const handleChangeDisplayMode = (mode: DisplayMode) => {
    if (!currentScreen) return;
    if ((mode === 'cadena' || mode === 'reproductor') && !currentTenant?.isPremiumEnabled) {
      alert('Esta plantilla requiere el Módulo Premium Franquicia. Contacta a soporte para activarla.');
      return;
    }
    Store.updateDisplayMode(currentScreen.id, mode);
  };

  // Cambiar orientación
  const handleChangeOrientation = (orientation: ScreenOrientation) => {
    if (!currentScreen) return;
    Store.updateOrientation(currentScreen.id, orientation);
  };

  // Guardar cintillo ticker
  const handleUpdateTicker = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentScreen) return;
    const form = e.currentTarget;
    const text = (form.elements.namedItem('tickerText') as HTMLInputElement).value;
    const enabled = (form.elements.namedItem('tickerEnabled') as HTMLInputElement).checked;
    Store.updateTicker(currentScreen.id, text, enabled);
    alert('¡Marquesina actualizada en la TV!');
  };

  // Agregar nuevo producto
  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTenant) return;
    const priceNum = parseFloat(newProdPrice);
    if (!newProdName || isNaN(priceNum)) return;

    Store.addProduct({
      tenantId: currentTenant.id,
      categoryId: newProdCategory || categories[0]?.id || 'default',
      name: newProdName,
      description: newProdDesc || '',
      price: priceNum,
      imageUrl: newProdImage || 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80',
      isAvailable: true,
      isFeatured: false,
      isMonthlyPromo: false,
      sortOrder: products.length + 1,
    });

    setNewProdName('');
    setNewProdPrice('');
    setNewProdDesc('');
    setNewProdImage('');
    setShowNewProductModal(false);
  };

  // Agregar Banner
  const handleAddBanner = (e: React.FormEvent) => {
    e.preventDefault();
    setBannerError('');
    if (!currentTenant || !newBannerUrl) return;

    const ok = Store.addBanner(currentTenant.id, newBannerUrl, currentScreen?.orientation || 'landscape');
    if (!ok) {
      setBannerError(
        `Límite alcanzado (${currentTenant.maxBanners} banners). Cada banner extra tiene un costo de $25 MXN. Contacta a soporte para habilitar cupo adicional.`
      );
    } else {
      setNewBannerUrl('');
      alert('¡Banner agregado con éxito!');
    }
  };

  if (!currentTenant) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6 text-center">
        <p className="text-zinc-400">Cargando panel de administración...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-24">
      {/* BARRA SUPERIOR FIJA */}
      <header className="sticky top-0 z-30 bg-zinc-900/95 backdrop-blur-md border-b border-zinc-800 px-4 py-3 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <StoreIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white leading-tight">
              {currentTenant.businessName}
            </h1>
            <p className="text-[11px] text-zinc-400 font-mono">
              Licencia: <span className="text-amber-400">{currentTenant.licenseKey}</span>
            </p>
          </div>
        </div>

        <Link
          href={`/tv/${currentTenant.slug}`}
          target="_blank"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow-md transition"
        >
          <Tv className="w-4 h-4" /> Ver TV
          <ExternalLink className="w-3 h-3" />
        </Link>
      </header>

      {/* TABS DE NAVEGACIÓN MÓVIL */}
      <nav className="flex bg-zinc-900 border-b border-zinc-800 px-2 sticky top-[57px] z-20 overflow-x-auto">
        <button
          onClick={() => setActiveTab('products')}
          className={`flex-1 min-w-[85px] py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'products'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Productos ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('screen')}
          className={`flex-1 min-w-[85px] py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'screen'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Control TV
        </button>
        <button
          onClick={() => setActiveTab('banners')}
          className={`flex-1 min-w-[85px] py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'banners'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Banners ({banners.length}/{currentTenant.maxBanners})
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex-1 min-w-[85px] py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'stats'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Métricas
        </button>
      </nav>

      {/* CONTENIDO PRINCIPAL */}
      <main className="p-4 max-w-xl mx-auto">
        {/* ============================================================== */}
        {/* PESTAÑA 1: PRODUCTOS                                           */}
        {/* ============================================================== */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">Catálogo de Productos</h2>
                <p className="text-xs text-zinc-400">Toca el botón para pausar o editar precios al instante</p>
              </div>
              <button
                onClick={() => setShowNewProductModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-amber-400 border border-amber-500/30 text-xs font-bold shadow"
              >
                <Plus className="w-4 h-4" /> Nuevo
              </button>
            </div>

            <div className="space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                    p.isAvailable
                      ? 'bg-zinc-900 border-zinc-800'
                      : 'bg-zinc-900/40 border-zinc-900 opacity-60'
                  }`}
                >
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-16 h-16 rounded-xl object-cover bg-zinc-800 flex-shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">{p.name}</h3>
                    <p className="text-[11px] text-zinc-400 line-clamp-1">{p.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        onClick={() => handleUpdatePrice(p.id, p.price)}
                        className="flex items-center gap-1 text-sm font-black text-amber-400 font-mono bg-zinc-800/80 px-2 py-0.5 rounded-lg border border-zinc-700 hover:border-amber-400"
                        title="Toca para cambiar precio"
                      >
                        <DollarSign className="w-3 h-3" />
                        {Number(p.price).toFixed(2)}
                      </button>
                      {p.isMonthlyPromo && (
                        <span className="text-[10px] bg-rose-500/20 text-rose-400 font-bold px-1.5 py-0.5 rounded border border-rose-500/30">
                          Promo
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Switch rápido de Disponible / Agotado */}
                  <button
                    onClick={() => handleToggleAvailable(p.id)}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition ${
                      p.isAvailable
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                    }`}
                    title={p.isAvailable ? 'Marcar como agotado' : 'Marcar como disponible'}
                  >
                    {p.isAvailable ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <XCircle className="w-6 h-6" />
                    )}
                    <span className="text-[9px] font-extrabold uppercase">
                      {p.isAvailable ? 'Activo' : 'Agotado'}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 2: CONTROL DE LA TV                                    */}
        {/* ============================================================== */}
        {activeTab === 'screen' && currentScreen && (
          <div className="space-y-6">
            {/* Selector de Plantillas */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <h2 className="text-sm font-black text-white flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4 text-amber-400" /> Plantilla Activa en la Smart TV
              </h2>

              <div className="grid grid-cols-2 gap-2.5">
                {/* 1. SUPER */}
                <button
                  onClick={() => handleChangeDisplayMode('super')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition ${
                    currentScreen.displayMode === 'super'
                      ? 'bg-amber-500/15 border-amber-500 text-white shadow-lg'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="text-xs font-black uppercase text-amber-400">1. SUPER</span>
                  <p className="text-[11px] mt-1">Pasarela / Catálogo dinámico</p>
                  <span className="text-[9px] mt-2 font-bold text-emerald-400">Plan Básico</span>
                </button>

                {/* 2. BANNERS */}
                <button
                  onClick={() => handleChangeDisplayMode('banners')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition ${
                    currentScreen.displayMode === 'banners'
                      ? 'bg-amber-500/15 border-amber-500 text-white shadow-lg'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="text-xs font-black uppercase text-amber-400">2. BANNERS</span>
                  <p className="text-[11px] mt-1">Carrusel 1080p pantalla completa</p>
                  <span className="text-[9px] mt-2 font-bold text-emerald-400">Plan Básico</span>
                </button>

                {/* 3. CADENA */}
                <button
                  onClick={() => handleChangeDisplayMode('cadena')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition ${
                    currentScreen.displayMode === 'cadena'
                      ? 'bg-amber-500/15 border-amber-500 text-white shadow-lg'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  } ${!currentTenant.isPremiumEnabled ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-amber-400">3. CADENA</span>
                    {!currentTenant.isPremiumEnabled && <Lock className="w-3.5 h-3.5 text-zinc-500" />}
                  </div>
                  <p className="text-[11px] mt-1">50% Video bucle + 50% Menú</p>
                  <span className="text-[9px] mt-2 font-bold text-amber-500">Módulo Premium</span>
                </button>

                {/* 4. REPRODUCTOR */}
                <button
                  onClick={() => handleChangeDisplayMode('reproductor')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition ${
                    currentScreen.displayMode === 'reproductor'
                      ? 'bg-amber-500/15 border-amber-500 text-white shadow-lg'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  } ${!currentTenant.isPremiumEnabled ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-amber-400">4. REPRODUCTOR</span>
                    {!currentTenant.isPremiumEnabled && <Lock className="w-3.5 h-3.5 text-zinc-500" />}
                  </div>
                  <p className="text-[11px] mt-1">Video en vivo + PiP Publicidad</p>
                  <span className="text-[9px] mt-2 font-bold text-amber-500">Módulo Premium</span>
                </button>
              </div>
            </div>

            {/* Orientación de la pantalla */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <h2 className="text-sm font-black text-white mb-2">Orientación de la TV</h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleChangeOrientation('landscape')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                    currentScreen.orientation === 'landscape'
                      ? 'bg-amber-500 text-zinc-950 border-amber-500'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                  }`}
                >
                  Horizontal (16:9)
                </button>
                <button
                  onClick={() => handleChangeOrientation('portrait')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                    currentScreen.orientation === 'portrait'
                      ? 'bg-amber-500 text-zinc-950 border-amber-500'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                  }`}
                >
                  Vertical (9:16 Tótem)
                </button>
              </div>
            </div>

            {/* Control de Cintillo / Ticker */}
            <form onSubmit={handleUpdateTicker} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-white flex items-center gap-2">
                  <Radio className="w-4 h-4 text-amber-400" /> Cintillo Inferior (Marquesina)
                </h2>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-xs text-zinc-400">Activo</span>
                  <input
                    type="checkbox"
                    name="tickerEnabled"
                    defaultChecked={currentScreen.tickerEnabled}
                    className="accent-amber-500 w-4 h-4"
                  />
                </label>
              </div>
              <textarea
                name="tickerText"
                defaultValue={currentScreen.tickerText}
                rows={3}
                placeholder="Texto deslizante que aparecerá al pie de la TV..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow transition"
              >
                Actualizar Marquesina en Vivo
              </button>
            </form>

            {/* Candado de Identidad y Marca */}
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 flex items-start gap-3">
              <Lock className="w-5 h-5 text-zinc-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-extrabold text-zinc-300">Identidad de Marca Bloqueada</h3>
                <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
                  El nombre "{currentTenant.businessName}" y el logo están vinculados contractualmente a tu Licencia Anual #
                  <span className="font-mono text-zinc-400">{currentTenant.licenseKey}</span>. Para cambios de razón social, contacta a Soporte.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 3: BANNERS                                             */}
        {/* ============================================================== */}
        {activeTab === 'banners' && (
          <div className="space-y-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-black text-white flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-amber-400" /> Banners de Pantalla Completa
                </h2>
                <span className="text-xs font-mono font-bold text-amber-400">
                  {banners.length} / {currentTenant.maxBanners}
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Imágenes 1920x1080 para la plantilla "BANNERS". Cupo base de 10 imágenes ($25 MXN por adicional).
              </p>

              <form onSubmit={handleAddBanner} className="mt-4 space-y-3">
                <input
                  type="url"
                  placeholder="URL de imagen (o almacenamiento Cloudflare R2)..."
                  value={newBannerUrl}
                  onChange={(e) => setNewBannerUrl(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
                />
                {bannerError && (
                  <p className="text-xs text-rose-400 font-medium bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20">
                    {bannerError}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow transition"
                >
                  Subir Nuevo Banner
                </button>
              </form>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {banners.map((b, idx) => (
                <div key={b.id} className="relative rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 group">
                  <img src={b.imageUrl} alt={`Banner ${idx + 1}`} className="w-full h-28 object-cover" />
                  <span className="absolute bottom-2 left-2 text-[10px] font-bold bg-zinc-950/80 px-2 py-0.5 rounded text-zinc-300">
                    #{idx + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 4: MÉTRICAS DE IMPACTO                                 */}
        {/* ============================================================== */}
        {activeTab === 'stats' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                <p className="text-xs font-bold text-zinc-400">Escaneos QR Totales</p>
                <p className="text-3xl font-black text-amber-400 mt-2 font-mono">
                  {currentTenant.totalQrScans || 0}
                </p>
                <p className="text-[10px] text-zinc-500 mt-1">Clientes exploraron tu menú móvil</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                <p className="text-xs font-bold text-zinc-400">Estado de Licencia</p>
                <p className="text-xl font-black text-emerald-400 mt-2 capitalize">
                  {currentTenant.licenseStatus === 'active' ? 'Activa 365 días' : 'Prueba Gratuita'}
                </p>
                <p className="text-[10px] text-zinc-500 mt-1">Servicio 24/7 en la nube</p>
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <h3 className="text-sm font-black text-white mb-3">Top 3 Productos Más Vistos</h3>
              <div className="space-y-2">
                {[...products]
                  .sort((a, b) => b.viewsCount - a.viewsCount)
                  .slice(0, 3)
                  .map((item, i) => (
                    <div key={item.id} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80">
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-black flex items-center justify-center">
                          {i + 1}
                        </span>
                        <span className="text-xs font-bold text-zinc-200">{item.name}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-zinc-400">
                        {item.viewsCount} vistas
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL CREAR PRODUCTO */}
      {showNewProductModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in fade-in slide-in-from-bottom-6">
            <h2 className="text-lg font-black text-white">Agregar Producto</h2>
            <form onSubmit={handleCreateProduct} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-400">Nombre del Producto</label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white mt-1 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-400">Precio ($)</label>
                <input
                  type="number"
                  step="0.50"
                  required
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white mt-1 focus:border-amber-400 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-400">Descripción Corta</label>
                <input
                  type="text"
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white mt-1 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-400">URL de Imagen</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white mt-1 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewProductModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
