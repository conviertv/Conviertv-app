'use client';

import React, { useState, useEffect } from 'react';
import { Store, subscribeToSync } from '@/lib/store';
import {
  Tenant,
  Screen,
  Product,
  Category,
  PromoBanner,
  MobilePromoConfig,
  DisplayMode,
  ScreenOrientation,
} from '@/lib/types';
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
  Edit2,
  Radio,
  ExternalLink,
  Sparkles,
  Layers,
  Image as ImageIcon,
  QrCode,
  Clock,
  Search,
  Smartphone,
  Save,
  Tag,
  Monitor,
} from 'lucide-react';
import Link from 'next/link';

// Convierte cualquier formato de URL de YouTube al formato embed requerido por iframes
function toYouTubeEmbed(url: string): string {
  if (!url) return url;
  try {
    const u = new URL(url);
    // Ya es embed → devolver tal cual
    if (u.pathname.startsWith('/embed/')) return url;
    // youtu.be/VIDEO_ID
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.slice(1).split('?')[0];
      return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}`;
    }
    // youtube.com/watch?v=VIDEO_ID
    const watchId = u.searchParams.get('v');
    if (watchId) {
      return `https://www.youtube.com/embed/${watchId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${watchId}`;
    }
    // youtube.com/shorts/VIDEO_ID
    const shortsMatch = u.pathname.match(/\/shorts\/([^/?]+)/);
    if (shortsMatch) {
      const id = shortsMatch[1];
      return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}`;
    }
  } catch {
    // URL inválida → devolver tal cual
  }
  return url;
}

// Componente auxiliar: input de URL con botón "Guardar" explícito
// Evita que loadData() resetee el campo mientras el usuario escribe.
// Convierte automáticamente URLs de YouTube al formato embed.
function ScreenUrlInput({
  value,
  onSave,
  placeholder,
  disabled,
}: {
  value: string;
  onSave: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [local, setLocal] = React.useState(value);
  const [dirty, setDirty] = React.useState(false);

  React.useEffect(() => {
    setLocal(value);
    setDirty(false);
  }, [value]);

  // Detecta si es URL de YouTube que necesita conversión
  const needsConversion =
    dirty &&
    local.includes('youtube.com') &&
    !local.includes('/embed/');

  return (
    <div className="space-y-1.5">
      <div className="flex gap-2 items-center">
        <input
          type="text"
          value={local}
          onChange={(e) => {
            setLocal(e.target.value);
            setDirty(true);
          }}
          disabled={disabled}
          className={`flex-1 bg-zinc-950 border rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none transition ${
            disabled
              ? 'border-zinc-800/50 opacity-40 cursor-not-allowed'
              : dirty
              ? 'border-amber-500/60 focus:border-amber-400'
              : 'border-zinc-800 focus:border-amber-400'
          }`}
          placeholder={disabled ? 'Activa el módulo Premium para editar' : placeholder}
        />
        {!disabled && dirty && (
          <button
            type="button"
            onClick={() => {
              onSave(toYouTubeEmbed(local));
              setDirty(false);
            }}
            className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black transition flex-shrink-0"
          >
            Guardar
          </button>
        )}
      </div>
      {needsConversion && (
        <p className="text-[11px] text-amber-400 flex items-center gap-1">
          ⚡ Link de YouTube detectado — se convertirá al formato embed automáticamente al guardar.
        </p>
      )}
    </div>
  );
}

// Textarea de marquesina con estado local y botón Guardar explícito
function TickerTextArea({
  value,
  onSave,
}: {
  value: string;
  onSave: (v: string) => void;
}) {
  const [local, setLocal] = React.useState(value);
  const [dirty, setDirty] = React.useState(false);

  React.useEffect(() => {
    setLocal(value);
    setDirty(false);
  }, [value]);

  return (
    <div className="space-y-1.5">
      <textarea
        value={local}
        onChange={(e) => {
          setLocal(e.target.value);
          setDirty(true);
        }}
        rows={2}
        className={`w-full bg-zinc-950 border rounded-xl p-3 text-xs text-white placeholder-zinc-500 focus:outline-none transition ${
          dirty ? 'border-amber-500/60 focus:border-amber-400' : 'border-zinc-800 focus:border-amber-400'
        }`}
        placeholder="Ej. ¡Bienvenidos! Wi-Fi: MiRed / Clave: 1234 • Aceptamos tarjetas"
      />
      {dirty && (
        <button
          type="button"
          onClick={() => {
            onSave(local);
            setDirty(false);
          }}
          className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black transition"
        >
          Guardar Marquesina
        </button>
      )}
    </div>
  );
}

// Input numérico de segundos con estado local — guarda al salir del campo o al presionar Enter
function IntervalInput({
  value,
  onSave,
}: {
  value: number;
  onSave: (v: number) => void;
}) {
  const [local, setLocal] = React.useState(String(value));

  React.useEffect(() => {
    setLocal(String(value));
  }, [value]);

  const commit = () => {
    const parsed = parseInt(local);
    if (!isNaN(parsed) && parsed >= 3 && parsed <= 60) {
      onSave(parsed);
    } else {
      // Valor inválido → restaurar el actual
      setLocal(String(value));
    }
  };

  return (
    <input
      type="number"
      min="3"
      max="60"
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && commit()}
      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
    />
  );
}

export default function AdminPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [activeTenantId, setActiveTenantId] = useState<string>('');
  const [screens, setScreens] = useState<Screen[]>([]);
  const [selectedScreenId, setSelectedScreenId] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [mobilePromo, setMobilePromo] = useState<MobilePromoConfig | null>(null);

  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'screens' | 'banners' | 'mobile' | 'stats'>('products');

  // Filtros de productos
  const [productSearch, setProductSearch] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');

  // Modal de Producto (Crear / Editar)
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    categoryId: '',
    price: '',
    originalPrice: '',
    badge: '',
    imageUrl: '',
    description: '',
    isAvailable: true,
    isFeatured: false,
    isMonthlyPromo: false,
  });

  // Modal de Categoría
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catForm, setCatForm] = useState({
    name: '',
    timeStart: '',
    timeEnd: '',
    isActive: true,
  });

  // Estado para nuevo banner
  const [bannerTitle, setBannerTitle] = useState('');
  const [newBannerUrl, setNewBannerUrl] = useState('');
  const [bannerOrientation, setBannerOrientation] = useState<ScreenOrientation>('landscape');
  const [bannerError, setBannerError] = useState('');

  // Mensaje temporal de éxito
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const triggerFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  const loadData = () => {
    const list = Store.getTenants();
    setTenants(list);
    const currentId = activeTenantId || list[0]?.id;
    if (currentId) {
      setActiveTenantId(currentId);
      const scList = Store.getScreens(currentId);
      setScreens(scList);
      if (scList.length > 0) {
        setSelectedScreenId((prev) => (scList.some((s) => s.id === prev) ? prev : scList[0].id));
      }
      setProducts(Store.getProducts(currentId));
      setCategories(Store.getCategories(currentId));
      setBanners(Store.getBanners(currentId));
      setMobilePromo(Store.getMobilePromo(currentId));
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
  const currentScreen = screens.find((s) => s.id === selectedScreenId) || screens[0];

  // Manejadores de Producto
  const handleOpenProductModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setProdForm({
        name: product.name,
        categoryId: product.categoryId,
        price: product.price.toString(),
        originalPrice: product.originalPrice ? product.originalPrice.toString() : '',
        badge: product.badge || '',
        imageUrl: product.imageUrl,
        description: product.description,
        isAvailable: product.isAvailable,
        isFeatured: product.isFeatured,
        isMonthlyPromo: product.isMonthlyPromo,
      });
    } else {
      setEditingProduct(null);
      setProdForm({
        name: '',
        categoryId: categories[0]?.id || '',
        price: '',
        originalPrice: '',
        badge: '',
        imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80',
        description: '',
        isAvailable: true,
        isFeatured: false,
        isMonthlyPromo: false,
      });
    }
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTenant) return;

    const priceNum = parseFloat(prodForm.price);
    if (!prodForm.name || isNaN(priceNum)) {
      alert('Por favor indica un nombre y un precio válido.');
      return;
    }

    const origPriceNum = prodForm.originalPrice ? parseFloat(prodForm.originalPrice) : undefined;

    if (editingProduct) {
      const updated: Product = {
        ...editingProduct,
        name: prodForm.name,
        categoryId: prodForm.categoryId || categories[0]?.id || 'cat-1',
        price: priceNum,
        originalPrice: isNaN(origPriceNum as number) ? undefined : origPriceNum,
        badge: prodForm.badge.trim() || undefined,
        imageUrl: prodForm.imageUrl.trim(),
        description: prodForm.description.trim(),
        isAvailable: prodForm.isAvailable,
        isFeatured: prodForm.isFeatured,
        isMonthlyPromo: prodForm.isMonthlyPromo,
        updatedAt: new Date().toISOString(),
      };
      Store.updateProduct(updated);
      triggerFeedback('Producto actualizado correctamente');
    } else {
      Store.addProduct({
        tenantId: currentTenant.id,
        categoryId: prodForm.categoryId || categories[0]?.id || 'cat-1',
        name: prodForm.name,
        description: prodForm.description,
        price: priceNum,
        originalPrice: isNaN(origPriceNum as number) ? undefined : origPriceNum,
        badge: prodForm.badge.trim() || undefined,
        imageUrl: prodForm.imageUrl || 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80',
        isAvailable: prodForm.isAvailable,
        isFeatured: prodForm.isFeatured,
        isMonthlyPromo: prodForm.isMonthlyPromo,
        sortOrder: products.length + 1,
      });
      triggerFeedback('Nuevo producto agregado con éxito');
    }

    setProductModalOpen(false);
  };

  const handleDeleteProduct = (productId: string, name: string) => {
    if (confirm(`¿Estás seguro de eliminar el producto "${name}"?`)) {
      Store.deleteProduct(productId);
      triggerFeedback('Producto eliminado');
    }
  };

  const handleToggleAvailable = (productId: string) => {
    Store.toggleProductAvailability(productId);
  };

  // Manejadores de Categorías
  const handleOpenCategoryModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setCatForm({
        name: category.name,
        timeStart: category.timeStart || '',
        timeEnd: category.timeEnd || '',
        isActive: category.isActive !== false,
      });
    } else {
      setEditingCategory(null);
      setCatForm({
        name: '',
        timeStart: '',
        timeEnd: '',
        isActive: true,
      });
    }
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTenant || !catForm.name.trim()) return;

    if (editingCategory) {
      Store.updateCategory({
        ...editingCategory,
        name: catForm.name.trim(),
        timeStart: catForm.timeStart.trim() || undefined,
        timeEnd: catForm.timeEnd.trim() || undefined,
        isActive: catForm.isActive,
      });
      triggerFeedback('Categoría actualizada');
    } else {
      Store.addCategory(
        currentTenant.id,
        catForm.name.trim(),
        catForm.timeStart.trim() || undefined,
        catForm.timeEnd.trim() || undefined
      );
      triggerFeedback('Nueva categoría creada');
    }
    setCategoryModalOpen(false);
  };

  const handleDeleteCategory = (categoryId: string, name: string) => {
    if (confirm(`¿Eliminar categoría "${name}"?`)) {
      Store.deleteCategory(categoryId);
      triggerFeedback('Categoría eliminada');
    }
  };

  // Manejadores de TV
  const handleUpdateCurrentScreen = (fields: Partial<Screen>) => {
    if (!currentScreen) return;
    const updated = { ...currentScreen, ...fields };
    Store.updateScreen(updated);
    loadData(); // Refrescar estado local (BroadcastChannel no notifica al emisor)
    triggerFeedback('Configuración de TV sincronizada');
  };

  const handleChangeDisplayMode = (mode: DisplayMode) => {
    if (!currentScreen) return;
    if ((mode === 'cadena' || mode === 'reproductor') && !currentTenant?.isPremiumEnabled) {
      alert('Esta plantilla requiere el Módulo Premium Franquicia.');
      return;
    }
    Store.updateDisplayMode(currentScreen.id, mode);
    loadData(); // Refrescar estado local (BroadcastChannel no notifica al emisor)
    triggerFeedback(`Plantilla cambiada a ${mode.toUpperCase()}`);
  };

  // Manejadores de Banners
  const handleAddBanner = (e: React.FormEvent) => {
    e.preventDefault();
    setBannerError('');
    if (!currentTenant || !newBannerUrl.trim()) return;

    const ok = Store.addBanner(
      currentTenant.id,
      newBannerUrl.trim(),
      bannerOrientation,
      bannerTitle.trim() || undefined
    );
    if (!ok) {
      setBannerError(
        `Límite alcanzado (${currentTenant.maxBanners} banners). Cada paquete de 5 banners extra tiene un costo de $125 MXN.`
      );
    } else {
      setNewBannerUrl('');
      setBannerTitle('');
      triggerFeedback('¡Banner agregado correctamente!');
    }
  };

  const handleDeleteBanner = (bannerId: string) => {
    if (confirm('¿Eliminar este banner publicitario?')) {
      Store.deleteBanner(bannerId);
      triggerFeedback('Banner eliminado');
    }
  };

  const handleToggleBanner = (bannerId: string) => {
    Store.toggleBannerActive(bannerId);
  };

  // Manejador Promo Móvil
  const handleSaveMobilePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobilePromo) return;
    Store.updateMobilePromo(mobilePromo);
    triggerFeedback('Popup del menú móvil guardado');
  };

  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCatFilter === 'all' || p.categoryId === selectedCatFilter;
    const matchesSearch =
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.description.toLowerCase().includes(productSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (!currentTenant) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6 text-center">
        <p className="text-zinc-400">Cargando panel de administración...</p>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-28 selection:bg-amber-500 selection:text-zinc-950">
      {/* MENSAJE FLOTANTE DE FEEDBACK */}
      {feedbackMsg && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-500 text-zinc-950 px-4 py-2 rounded-2xl font-black text-xs shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" /> {feedbackMsg}
        </div>
      )}

      {/* HEADER SUPERIOR */}
      <header className="sticky top-0 z-30 bg-zinc-900/95 backdrop-blur-md border-b border-zinc-800 px-4 py-3 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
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

        <div className="flex items-center gap-2">
          <Link
            href={`/m/${currentTenant.slug}`}
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs border border-zinc-700 transition"
          >
            <Smartphone className="w-3.5 h-3.5 text-amber-400" /> Ver Menú QR
          </Link>
          <Link
            href={`/tv/${currentTenant.slug}`}
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow-md transition"
          >
            <Tv className="w-3.5 h-3.5" /> Abrir TV
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </header>

      {/* TABS DE NAVEGACIÓN MÓVIL */}
      <nav className="flex bg-zinc-900 border-b border-zinc-800 px-2 sticky top-[57px] z-20 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('products')}
          className={`flex-1 min-w-[95px] py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'products'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Productos ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`flex-1 min-w-[95px] py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'categories'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Turnos / Horarios
        </button>
        <button
          onClick={() => setActiveTab('screens')}
          className={`flex-1 min-w-[95px] py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'screens'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Pantallas TV ({screens.length})
        </button>
        <button
          onClick={() => setActiveTab('banners')}
          className={`flex-1 min-w-[95px] py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'banners'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Banners ({banners.length}/{currentTenant.maxBanners})
        </button>
        <button
          onClick={() => setActiveTab('mobile')}
          className={`flex-1 min-w-[95px] py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'mobile'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Popup QR
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex-1 min-w-[95px] py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'stats'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Métricas
        </button>
      </nav>

      {/* CONTENIDO PRINCIPAL */}
      <main className="p-4 max-w-2xl mx-auto space-y-6 mt-2">
        {/* ============================================================== */}
        {/* PESTAÑA 1: PRODUCTOS / PLATILLOS                               */}
        {/* ============================================================== */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">Catálogo de Productos</h2>
                <p className="text-xs text-zinc-400">Edita precios, etiquetas o pausa platillos al instante</p>
              </div>
              <button
                onClick={() => handleOpenProductModal()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg transition"
              >
                <Plus className="w-4 h-4" /> Nuevo Producto
              </button>
            </div>

            {/* BUSCADOR Y FILTRO DE CATEGORÍAS */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Buscar producto por nombre..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Categorías pill */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button
                  onClick={() => setSelectedCatFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                    selectedCatFilter === 'all'
                      ? 'bg-amber-500 text-zinc-950 shadow'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                  }`}
                >
                  Todos ({products.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCatFilter(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                      selectedCatFilter === cat.id
                        ? 'bg-amber-500 text-zinc-950 shadow'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* LISTA DE PRODUCTOS */}
            <div className="space-y-3">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className={`p-3.5 rounded-2xl border transition flex items-center gap-3.5 ${
                    product.isAvailable
                      ? 'bg-zinc-900/90 border-zinc-800'
                      : 'bg-zinc-900/40 border-zinc-800/40 opacity-60'
                  }`}
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-16 h-16 rounded-xl object-cover bg-zinc-800 flex-shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-black text-white truncate">{product.name}</h3>
                      {product.badge && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          {product.badge}
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-base font-black text-amber-400 font-mono">
                        ${Number(product.price).toFixed(2)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-xs text-zinc-500 line-through font-mono">
                          ${Number(product.originalPrice).toFixed(2)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                      {product.description || 'Sin descripción'}
                    </p>
                  </div>

                  {/* ACCIONES DEL PRODUCTO */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Switch Disponible / Agotado */}
                    <button
                      onClick={() => handleToggleAvailable(product.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition ${
                        product.isAvailable
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                      }`}
                      title={product.isAvailable ? 'Marcar como agotado' : 'Marcar como disponible'}
                    >
                      {product.isAvailable ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> En Menú
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Agotado
                        </>
                      )}
                    </button>

                    {/* Botón Editar */}
                    <button
                      onClick={() => handleOpenProductModal(product)}
                      className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition"
                      title="Editar producto"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Botón Eliminar */}
                    <button
                      onClick={() => handleDeleteProduct(product.id, product.name)}
                      className="p-2 rounded-xl bg-zinc-800 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 transition"
                      title="Eliminar producto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {filteredProducts.length === 0 && (
                <div className="text-center py-12 bg-zinc-900/40 rounded-2xl border border-zinc-800/60">
                  <p className="text-zinc-500 text-sm">No se encontraron productos en esta selección.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 2: CATEGORÍAS & DAYPARTING (TURNOS HORARIOS)            */}
        {/* ============================================================== */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">Turnos y Categorías (Dayparting)</h2>
                <p className="text-xs text-zinc-400">Programa horarios para desayunos, comidas o cenas automáticamente</p>
              </div>
              <button
                onClick={() => handleOpenCategoryModal()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg transition"
              >
                <Plus className="w-4 h-4" /> Nueva Categoría
              </button>
            </div>

            <div className="space-y-3">
              {categories.map((category) => {
                const count = products.filter((p) => p.categoryId === category.id).length;
                return (
                  <div
                    key={category.id}
                    className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-black text-white">{category.name}</h3>
                        <span className="text-[11px] text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded-lg">
                          {count} platillos
                        </span>
                      </div>
                      {category.timeStart && category.timeEnd ? (
                        <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Turno programado: {category.timeStart} a {category.timeEnd}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Disponible todo el día</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenCategoryModal(category)}
                        className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition"
                        title="Editar categoría"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.id, category.name)}
                        className="p-2 rounded-xl bg-zinc-800 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 transition"
                        title="Eliminar categoría"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 3: CONTROL DE SMART TVS (PANTALLAS)                    */}
        {/* ============================================================== */}
        {activeTab === 'screens' && currentScreen && (
          <div className="space-y-6">
            {/* SELECTOR DE PANTALLA ACTIVA */}
            {screens.length > 1 && (
              <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Selecciona la Pantalla a Configurar:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {screens.map((sc) => (
                    <button
                      key={sc.id}
                      onClick={() => setSelectedScreenId(sc.id)}
                      className={`p-3 rounded-xl text-left border transition ${
                        sc.id === currentScreen.id
                          ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 font-black'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700 font-medium'
                      }`}
                    >
                      <p className="text-xs">{sc.screenName}</p>
                      <p className="text-[10px] text-zinc-500 font-mono mt-0.5">PIN: {sc.pairingCode}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* DETALLES DE LA PANTALLA */}
            <div className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-5">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <h3 className="text-base font-black text-white">{currentScreen.screenName}</h3>
                  <p className="text-xs text-zinc-400">
                    PIN de Vinculación: <span className="font-mono text-amber-400 font-bold">{currentScreen.pairingCode}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Sincronizada
                </div>
              </div>

              {/* SELECTOR DE PLANTILLA */}
              <div className="space-y-2">
                <label className="text-xs font-black text-zinc-300">Plantilla Activa en esta TV:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleChangeDisplayMode('super')}
                    className={`p-3 rounded-2xl border text-left transition ${
                      currentScreen.displayMode === 'super'
                        ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <p className="text-xs font-black">1. SUPER</p>
                    <p className="text-[10px] opacity-80 mt-0.5">Catálogo con fotos y precios dinámicos</p>
                  </button>

                  <button
                    onClick={() => handleChangeDisplayMode('banners')}
                    className={`p-3 rounded-2xl border text-left transition ${
                      currentScreen.displayMode === 'banners'
                        ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <p className="text-xs font-black">2. BANNERS</p>
                    <p className="text-[10px] opacity-80 mt-0.5">Carrusel publicitario 1080p pantalla completa</p>
                  </button>

                  <button
                    onClick={() => handleChangeDisplayMode('cadena')}
                    className={`p-3 rounded-2xl border text-left transition ${
                      currentScreen.displayMode === 'cadena'
                        ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-black">3. CADENA</p>
                      {!currentTenant.isPremiumEnabled && <Lock className="w-3.5 h-3.5 text-zinc-500" />}
                    </div>
                    <p className="text-[10px] opacity-80 mt-0.5">50% Video en bucle + 50% Menú en vivo</p>
                  </button>

                  <button
                    onClick={() => handleChangeDisplayMode('reproductor')}
                    className={`p-3 rounded-2xl border text-left transition ${
                      currentScreen.displayMode === 'reproductor'
                        ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-black">4. REPRODUCTOR</p>
                      {!currentTenant.isPremiumEnabled && <Lock className="w-3.5 h-3.5 text-zinc-500" />}
                    </div>
                    <p className="text-[10px] opacity-80 mt-0.5">Entretenimiento + Picture-in-Picture</p>
                  </button>
                </div>
              </div>

              {/* ORIENTACIÓN Y TIEMPOS */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-xs font-bold text-zinc-400 block mb-1">Orientación de TV:</label>
                  <select
                    value={currentScreen.orientation}
                    onChange={(e) =>
                      handleUpdateCurrentScreen({ orientation: e.target.value as ScreenOrientation })
                    }
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="landscape">Horizontal (16:9)</option>
                    <option value="portrait">Vertical (9:16)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400 block mb-1">Rotación (segundos):</label>
                  <IntervalInput
                    value={currentScreen.carouselIntervalSeconds}
                    onSave={(v) => handleUpdateCurrentScreen({ carouselIntervalSeconds: v })}
                  />
                </div>
              </div>

              {/* CINTILLO / MARQUESINA */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-white">Marquesina / Ticker Inferior:</label>
                  <label className="flex items-center gap-1.5 text-xs text-zinc-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentScreen.tickerEnabled}
                      onChange={(e) => handleUpdateCurrentScreen({ tickerEnabled: e.target.checked })}
                      className="rounded accent-amber-500"
                    />
                    Mostrar en TV
                  </label>
                </div>
                <TickerTextArea
                  value={currentScreen.tickerText}
                  onSave={(v) => handleUpdateCurrentScreen({ tickerText: v })}
                />
              </div>

              {/* TOGGLE QR */}
              <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                <div>
                  <p className="text-xs font-black text-white">Código QR en Pantalla</p>
                  <p className="text-[11px] text-zinc-400">Permite a los comensales escanear el menú móvil</p>
                </div>
                <input
                  type="checkbox"
                  checked={currentScreen.qrEnabled}
                  onChange={(e) => handleUpdateCurrentScreen({ qrEnabled: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 cursor-pointer"
                />
              </div>

              {/* MULTIMEDIA AVANZADA (CADENA Y REPRODUCTOR) */}
              <div className="space-y-3 pt-3 border-t border-zinc-800">
                <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  Configuración Multimedia
                  {!currentTenant.isPremiumEnabled && (
                    <span className="text-[10px] font-bold text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded-lg normal-case tracking-normal">
                      Requiere Premium para activar
                    </span>
                  )}
                </h4>
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">
                    URL de Video en Bucle (para CADENA):
                  </label>
                  <ScreenUrlInput
                    value={currentScreen.loopVideoUrl || ''}
                    onSave={(v) => handleUpdateCurrentScreen({ loopVideoUrl: v })}
                    placeholder="https://.../video.mp4"
                    disabled={!currentTenant.isPremiumEnabled}
                  />
                </div>
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">
                    URL Transmisión YouTube / Web (para REPRODUCTOR):
                  </label>
                  <ScreenUrlInput
                    value={currentScreen.liveVideoUrl || ''}
                    onSave={(v) => handleUpdateCurrentScreen({ liveVideoUrl: v })}
                    placeholder="https://www.youtube.com/embed/..."
                    disabled={!currentTenant.isPremiumEnabled}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 4: BANNERS PUBLICITARIOS                               */}
        {/* ============================================================== */}
        {activeTab === 'banners' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">Banners Publicitarios (1080p)</h2>
                <p className="text-xs text-zinc-400">
                  Cupo asignado: <strong className="text-amber-400 font-mono">{banners.length}</strong> de{' '}
                  <strong className="text-white font-mono">{currentTenant.maxBanners}</strong> banners
                </p>
              </div>
            </div>

            {/* FORMULARIO NUEVO BANNER */}
            <form onSubmit={handleAddBanner} className="p-4 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-3">
              <h3 className="text-xs font-black text-white uppercase tracking-wider">Agregar Nuevo Banner</h3>
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Título o Campaña:</label>
                <input
                  type="text"
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  placeholder="Ej. Promoción 2x1 Jueves Taqueros"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">URL de la Imagen (1920x1080):</label>
                <input
                  type="url"
                  value={newBannerUrl}
                  onChange={(e) => setNewBannerUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                  required
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <select
                  value={bannerOrientation}
                  onChange={(e) => setBannerOrientation(e.target.value as ScreenOrientation)}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="landscape">Horizontal (16:9)</option>
                  <option value="portrait">Vertical (9:16)</option>
                </select>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow transition"
                >
                  Subir Banner
                </button>
              </div>
              {bannerError && <p className="text-xs text-rose-400 font-medium">{bannerError}</p>}
            </form>

            {/* LISTADO VISUAL DE BANNERS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {banners.map((b) => (
                <div
                  key={b.id}
                  className={`rounded-2xl border overflow-hidden transition relative ${
                    b.isActive ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-900/40 border-zinc-800/40 opacity-50'
                  }`}
                >
                  <div className="relative h-36 w-full bg-zinc-800">
                    <img src={b.imageUrl} alt={b.title || 'Banner'} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 bg-zinc-950/80 backdrop-blur-md px-2 py-0.5 rounded-lg text-[10px] font-mono text-amber-400 uppercase">
                      {b.orientation}
                    </span>
                  </div>

                  <div className="p-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white truncate max-w-[150px]">
                        {b.title || 'Sin título'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleBanner(b.id)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                          b.isActive
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {b.isActive ? 'Activo' : 'Pausado'}
                      </button>

                      <button
                        onClick={() => handleDeleteBanner(b.id)}
                        className="p-1.5 rounded-lg bg-zinc-800 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400"
                        title="Eliminar banner"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 5: MENÚ MÓVIL POPUP QR                                 */}
        {/* ============================================================== */}
        {activeTab === 'mobile' && mobilePromo && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-black text-white">Popup de Bienvenida Menú QR</h2>
              <p className="text-xs text-zinc-400">
                Mensaje interactivo que ven los clientes al escanear el código QR en su mesa
              </p>
            </div>

            <form onSubmit={handleSaveMobilePromo} className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <label className="text-xs font-black text-white">Activar Popup Promocional:</label>
                <input
                  type="checkbox"
                  checked={mobilePromo.popupEnabled}
                  onChange={(e) => setMobilePromo({ ...mobilePromo, popupEnabled: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Título del Anuncio:</label>
                <input
                  type="text"
                  value={mobilePromo.popupTitle}
                  onChange={(e) => setMobilePromo({ ...mobilePromo, popupTitle: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="Ej. 🔥 ¡Promoción de la Semana!"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Descripción de la Oferta:</label>
                <textarea
                  value={mobilePromo.popupDescription}
                  onChange={(e) => setMobilePromo({ ...mobilePromo, popupDescription: e.target.value })}
                  rows={3}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white"
                  placeholder="Describe los beneficios o descuentos para el comensal..."
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">URL de Imagen Promocional:</label>
                <input
                  type="url"
                  value={mobilePromo.popupImageUrl || ''}
                  onChange={(e) => setMobilePromo({ ...mobilePromo, popupImageUrl: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Texto del Botón:</label>
                <input
                  type="text"
                  value={mobilePromo.popupButtonText}
                  onChange={(e) => setMobilePromo({ ...mobilePromo, popupButtonText: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="¡Aprovechar Promo!"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow-lg transition"
              >
                Guardar Configuración Popup
              </button>
            </form>
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 6: MÉTRICAS Y ESTADO DE LICENCIA                       */}
        {/* ============================================================== */}
        {activeTab === 'stats' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-black text-white">Métricas y Estado de Servicio</h2>
              <p className="text-xs text-zinc-400">Información sobre tu licencia anual y tráfico de comensales</p>
            </div>

            {/* TARJETA DE LICENCIA */}
            <div className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Estado de Licencia</span>
                <span className="text-xs font-black uppercase px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {currentTenant.licenseStatus === 'active' ? '365 Días Activa' : 'Prueba Gratuita'}
                </span>
              </div>
              <div className="pt-2">
                <p className="text-sm font-black text-white">{currentTenant.businessName}</p>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">Clave de Licencia: {currentTenant.licenseKey}</p>
                <p className="text-xs text-zinc-400 mt-1">
                  Vencimiento:{' '}
                  <strong className="text-amber-400">
                    {currentTenant.licenseExpiresAt
                      ? new Date(currentTenant.licenseExpiresAt).toLocaleDateString()
                      : new Date(currentTenant.trialEndsAt).toLocaleDateString()}
                  </strong>
                </p>
              </div>
            </div>

            {/* ESTADÍSTICAS RÁPIDAS */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 text-center">
                <QrCode className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <p className="text-3xl font-black text-white font-mono">{currentTenant.totalQrScans || 0}</p>
                <p className="text-xs text-zinc-400 mt-1 font-semibold">Escaneos QR Totales</p>
              </div>

              <div className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 text-center">
                <Monitor className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <p className="text-3xl font-black text-white font-mono">{screens.length} / {currentTenant.maxScreens}</p>
                <p className="text-xs text-zinc-400 mt-1 font-semibold">Smart TVs Conectadas</p>
              </div>
            </div>

            {/* TOP PRODUCTOS MÁS VISTOS */}
            <div className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-3">
              <h3 className="text-xs font-black text-white uppercase tracking-wider">
                Platillos más consultados en el menú móvil
              </h3>
              <div className="space-y-2">
                {[...products]
                  .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
                  .slice(0, 5)
                  .map((p, idx) => (
                    <div key={p.id} className="flex items-center justify-between text-xs py-1.5 border-b border-zinc-800/60 last:border-0">
                      <span className="text-zinc-200 font-medium">
                        {idx + 1}. {p.name}
                      </span>
                      <span className="font-mono text-amber-400 font-bold">{p.viewsCount || 0} visitas</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ============================================================== */}
      {/* MODAL CREAR / EDITAR PRODUCTO                                  */}
      {/* ============================================================== */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-black text-white">
                {editingProduct ? 'Editar Platillo' : 'Nuevo Platillo para el Menú'}
              </h3>
              <button
                onClick={() => setProductModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Nombre del Platillo:</label>
                <input
                  type="text"
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="Ej. Tacos al Pastor Especial"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Precio ($ MXN):</label>
                  <input
                    type="number"
                    step="0.5"
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                    placeholder="28.00"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400 block mb-1">Precio Antes (Opcional):</label>
                  <input
                    type="number"
                    step="0.5"
                    value={prodForm.originalPrice}
                    onChange={(e) => setProdForm({ ...prodForm, originalPrice: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                    placeholder="35.00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Categoría:</label>
                  <select
                    value={prodForm.categoryId}
                    onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Etiqueta / Badge:</label>
                  <input
                    type="text"
                    value={prodForm.badge}
                    onChange={(e) => setProdForm({ ...prodForm, badge: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white uppercase"
                    placeholder="Ej. NUEVO, 2x1, TOP"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">URL de la Imagen:</label>
                <input
                  type="url"
                  value={prodForm.imageUrl}
                  onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="https://..."
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Descripción / Ingredientes:</label>
                <textarea
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  rows={2}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white"
                  placeholder="Describe los ingredientes o presentación..."
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isAvailable}
                    onChange={(e) => setProdForm({ ...prodForm, isAvailable: e.target.checked })}
                    className="rounded accent-amber-500"
                  />
                  Disponible actualmente en mostrador
                </label>

                <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isFeatured}
                    onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                    className="rounded accent-amber-500"
                  />
                  Destacado en Smart TV
                </label>

                <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isMonthlyPromo}
                    onChange={(e) => setProdForm({ ...prodForm, isMonthlyPromo: e.target.checked })}
                    className="rounded accent-amber-500"
                  />
                  Promoción del mes en Menú QR
                </label>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg transition"
                >
                  {editingProduct ? 'Guardar Cambios' : 'Crear Platillo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL CREAR / EDITAR CATEGORÍA                                 */}
      {/* ============================================================== */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-black text-white">
                {editingCategory ? 'Editar Turno / Categoría' : 'Nueva Categoría'}
              </h3>
              <button
                onClick={() => setCategoryModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Nombre de la Categoría:</label>
                <input
                  type="text"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="Ej. Desayunos / Bebidas / Tacos"
                  required
                />
              </div>

              <div className="p-3 bg-zinc-950/80 rounded-2xl border border-zinc-800 space-y-2">
                <p className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Dayparting (Horario de visualización)
                </p>
                <p className="text-[11px] text-zinc-400">
                  Deja vacío si esta categoría debe estar visible todo el día en la TV.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 block mb-1">Hora Inicio (ej. 08:00):</label>
                    <input
                      type="time"
                      value={catForm.timeStart}
                      onChange={(e) => setCatForm({ ...catForm, timeStart: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 block mb-1">Hora Fin (ej. 12:00):</label>
                    <input
                      type="time"
                      value={catForm.timeEnd}
                      onChange={(e) => setCatForm({ ...catForm, timeEnd: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg transition"
                >
                  {editingCategory ? 'Guardar Cambios' : 'Crear Categoría'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
