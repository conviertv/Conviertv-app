'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Tenant, Screen, Product, Category, PromoBanner } from '@/lib/types';
import {
  Wifi,
  Maximize2,
  Tv,
  VolumeX,
  Sparkles,
  AlertTriangle,
  Layers,
  Smartphone,
  Flame,
  ShieldAlert,
  MessageCircle,
  Film,
  ClipboardPaste,
  Check,
  Clock,
  Eye,
  EyeOff,
  QrCode,
  Store as StoreIcon,
} from 'lucide-react';
import { checkTenantLicense, getRenewalWhatsAppUrl } from '@/lib/license';
import { useParams } from 'next/navigation';
import { ThemeToggle } from '@/lib/theme';

// Convierte cualquier formato de URL de YouTube al formato embed requerido por iframes
function toYouTubeEmbed(url: string): string {
  if (!url) return url;
  try {
    const u = new URL(url);
    let videoId = '';
    if (u.hostname === 'youtu.be') {
      videoId = u.pathname.slice(1).split('?')[0];
    } else if (u.pathname.startsWith('/embed/')) {
      videoId = u.pathname.split('/embed/')[1]?.split('?')[0] || '';
    } else if (u.searchParams.get('v')) {
      videoId = u.searchParams.get('v') || '';
    } else if (u.pathname.includes('/shorts/')) {
      videoId = u.pathname.split('/shorts/')[1]?.split('?')[0] || '';
    }
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&playsinline=1&rel=0`;
    }
  } catch { /* URL inválida */ }
  return url;
}

function isYouTubeUrl(url?: string): boolean {
  if (!url) return false;
  return url.includes('youtube.com') || url.includes('youtu.be');
}

// ─── Pantalla de emparejamiento ───────────────────────────────────────────────

function PairingScreen({ slug, onPaired }: { slug: string; onPaired: (screenId: string) => void }) {
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [pasted, setPasted] = React.useState(false);

  const handlePaste = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        const clean = text ? text.trim().toUpperCase() : '';
        if (clean) {
          setCode(clean);
          setError('');
          setPasted(true);
          setTimeout(() => setPasted(false), 2000);
        } else {
          setError('El portapapeles está vacío. Copia primero el código desde el panel admin.');
        }
      } else {
        setError('Tu navegador no admite acceso directo al portapapeles. Pega con Ctrl+V.');
      }
    } catch {
      setError('No se pudo acceder al portapapeles. Puedes escribir el código manualmente o pegar con Ctrl+V.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/screens/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pairingCode: trimmed, slug }),
      });
      const data = await res.json();
      if (res.ok && data.screen) {
        localStorage.setItem(`ptv_assigned_screen_${slug}`, data.screen.id);
        onPaired(data.screen.id);
      } else {
        setError(data.error ?? 'Error al emparejar. Intenta de nuevo.');
      }
    } catch {
      setError('Sin conexión. Verifica que la TV esté conectada a internet.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tv-theme min-h-screen w-full bg-slate-100 dark:bg-zinc-950 text-slate-900 dark:text-white flex items-center justify-center select-none transition-colors duration-200">
      {/* Fondo con textura sutil */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/5 via-slate-100 to-slate-200 dark:from-zinc-900 dark:via-zinc-950 dark:to-black" />

      <div className="relative z-10 flex flex-col items-center gap-10 px-8 max-w-2xl w-full">
        {/* Ícono animado */}
        <div className="relative">
          <div className="w-32 h-32 rounded-[2.5rem] bg-amber-500/10 border-2 border-amber-500/30 flex items-center justify-center shadow-2xl shadow-amber-500/10">
            <Tv className="w-16 h-16 text-amber-500 dark:text-amber-400" />
          </div>
          <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-500 border-4 border-slate-100 dark:border-zinc-950 animate-pulse" />
        </div>

        {/* Texto */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Vincular Pantalla
          </h1>
          <p className="text-slate-600 dark:text-zinc-400 text-lg leading-relaxed">
            Ingresa el código de emparejamiento que aparece en tu{' '}
            <span className="text-amber-600 dark:text-amber-400 font-bold">Panel Admin</span>
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
          <div className="space-y-3">
            <div className="relative flex items-center">
              <input
                type="text"
                value={code}
                onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }}
                placeholder="Ej: TV-A1B2"
                maxLength={20}
                autoFocus
                className="w-full bg-white dark:bg-zinc-900 border-2 border-slate-300 dark:border-zinc-700 focus:border-amber-500 rounded-2xl pl-5 pr-14 py-4 text-slate-900 dark:text-white text-2xl font-black text-center tracking-widest placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none transition shadow-sm"
              />
              <button
                type="button"
                onClick={handlePaste}
                title="Pegar código copiado del portapapeles"
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-2.5 rounded-xl transition flex items-center justify-center active:scale-95 ${
                  pasted
                    ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-amber-500 dark:hover:text-zinc-950 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.06]'
                }`}
              >
                {pasted ? (
                  <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <ClipboardPaste className="w-5 h-5" />
                )}
              </button>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handlePaste}
                className="text-xs font-bold text-slate-500 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-slate-200/60 dark:bg-white/[0.03] hover:bg-slate-200 dark:hover:bg-white/[0.08] border border-slate-300/60 dark:border-white/[0.06] active:scale-95"
              >
                <ClipboardPaste className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                <span>Pegar código copiado</span>
              </button>
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                <AlertTriangle className="w-4 h-4 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-600 dark:text-red-400 leading-snug">{error}</p>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 font-black text-xl transition shadow-lg shadow-amber-500/20 active:scale-95"
          >
            {loading ? 'Vinculando...' : 'Vincular TV'}
          </button>
        </form>

        {/* Instrucciones */}
        <div className="w-full max-w-sm bg-white/90 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 space-y-3 shadow-md dark:shadow-none">
          <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">¿Cómo obtener el código?</p>
          <div className="space-y-2">
            {[
              'Abre tu app Admin en el celular',
              'Ve a la sección "Pantallas"',
              'Copia el código de la pantalla que deseas vincular',
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 text-xs font-black flex-shrink-0">
                  {i + 1}
                </div>
                <p className="text-sm text-slate-700 dark:text-zinc-300">{step}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-400 dark:text-zinc-600">
          {slug && <span className="font-mono text-slate-500 dark:text-zinc-500">{slug}</span>}
        </p>
      </div>
    </div>
  );
}

// ─── Gate: verifica localStorage → muestra pairing o contenido ────────────────

export default function TvPage() {
  const routeParams = useParams<{ slug: string }>();
  const slug = (routeParams?.slug as string) || '';
  const [pairedScreenId, setPairedScreenId] = React.useState<string | null>(null);
  const [checking, setChecking] = React.useState(true);

  React.useEffect(() => {
    if (!slug) return;
    let targetScreenId: string | null = null;
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search);
      const queryScreenId = q.get('screenId');
      const isPreview = q.get('preview') === 'true';
      if (isPreview) {
        targetScreenId = queryScreenId || 'preview';
      }
    }
    const stored = typeof window !== 'undefined' ? localStorage.getItem(`ptv_assigned_screen_${slug}`) : null;
    setPairedScreenId(targetScreenId || stored);
    setChecking(false);
  }, [slug]);

  if (checking || !slug) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-zinc-950 flex items-center justify-center transition-colors">
        <Tv className="w-12 h-12 text-amber-500 animate-pulse" />
      </div>
    );
  }

  if (!pairedScreenId) {
    return (
      <PairingScreen
        slug={slug}
        onPaired={(id) => setPairedScreenId(id)}
      />
    );
  }

  return (
    <TvContent
      slug={slug}
      screenId={pairedScreenId}
      onResetPairing={() => setPairedScreenId(null)}
    />
  );
}

// ─── Contenido real de la TV ──────────────────────────────────────────────────

function TvContent({
  slug,
  screenId,
  onResetPairing,
}: {
  slug: string;
  screenId: string;
  onResetPairing: () => void;
}) {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [screens, setScreens] = useState<Screen[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState('');
  const [origin, setOrigin] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Preferencias de visibilidad para secciones de la TV (Modo Cine, Ocultar Secciones)
  const [uiPrefs, setUiPrefs] = useState<{
    hideAll: boolean;
    showBrand: boolean;
    showClock: boolean;
    showQr: boolean;
    showTicker: boolean;
    showWifi: boolean;
  }>({
    hideAll: false,
    showBrand: true,
    showClock: true,
    showQr: true,
    showTicker: true,
    showWifi: true,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const q = new URLSearchParams(window.location.search);
      const hideAllQuery = q.get('hideAll') === 'true';
      const hideBrandQuery = q.get('hideBrand') === 'true';
      const hideClockQuery = q.get('hideClock') === 'true';
      const hideQrQuery = q.get('hideQr') === 'true';
      const hideTickerQuery = q.get('hideTicker') === 'true';
      const hideWifiQuery = q.get('hideWifi') === 'true';

      const raw = localStorage.getItem(`ptv_tv_prefs_${slug}`);
      const saved = raw ? JSON.parse(raw) : {};

      setUiPrefs({
        hideAll: hideAllQuery || saved.hideAll || false,
        showBrand: hideBrandQuery ? false : (saved.showBrand ?? true),
        showClock: hideClockQuery ? false : (saved.showClock ?? true),
        showQr: hideQrQuery ? false : (saved.showQr ?? true),
        showTicker: hideTickerQuery ? false : (saved.showTicker ?? true),
        showWifi: hideWifiQuery ? false : (saved.showWifi ?? true),
      });
    } catch { /* parse error */ }
  }, [slug]);

  const cacheKey = `ptv_tv_cache_${slug}`;

  // Helper para restaurar desde caché si la red falla (Offline Grace)
  const restoreFromCache = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    try {
      const raw = localStorage.getItem(cacheKey);
      if (!raw) return false;
      const cached = JSON.parse(raw);
      if (cached && cached.tenant && Array.isArray(cached.screens)) {
        setTenant(cached.tenant);
        setScreens(cached.screens);
        if (Array.isArray(cached.products)) setProducts(cached.products);
        if (Array.isArray(cached.categories)) setCategories(cached.categories);
        if (Array.isArray(cached.banners)) setBanners(cached.banners);
        setErrorMessage(null);
        return true;
      }
    } catch { /* parse error */ }
    return false;
  }, [cacheKey]);

  // Carga de datos consolidada desde /api/tv/sync con soporte Offline Grace
  const loadData = useCallback(async () => {
    if (!slug) return;
    try {
      const syncUrl = `/api/tv/sync?slug=${encodeURIComponent(slug)}&screenId=${encodeURIComponent(screenId)}`;
      const res = await fetch(syncUrl, { cache: 'no-store' });

      if (!res.ok) {
        const restored = restoreFromCache();
        if (!restored) {
          if (res.status === 404) {
            setErrorMessage(`No se encontró el negocio "${slug}". Verifica el enlace o regístrate en ConvierTV.`);
          } else {
            const errData = await res.json().catch(() => ({}));
            setErrorMessage(errData.error || `Error del servidor (${res.status}).`);
          }
        }
        return;
      }

      const data = await res.json();
      if (data && data.tenant) {
        setTenant(data.tenant);
        const scList: Screen[] = data.screens || [];
        setScreens(scList);
        setProducts(data.products || []);
        setCategories(data.categories || []);
        setBanners(data.banners || []);
        setErrorMessage(null);

        // Guardar estado exitoso en localStorage para resiliencia offline 24/7
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(cacheKey, JSON.stringify({
              tenant: data.tenant,
              screens: scList,
              products: data.products || [],
              categories: data.categories || [],
              banners: data.banners || [],
              cachedAt: Date.now(),
            }));
          } catch { /* storage full */ }
        }

        // Si la pantalla asignada a esta TV fue desvinculada/eliminada en el panel admin:
        if (screenId !== 'preview' && scList.length > 0 && !scList.some((s) => s.id === screenId)) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem(`ptv_assigned_screen_${slug}`);
          }
          onResetPairing();
          return;
        }
      }
    } catch (err: unknown) {
      console.warn('[TV Offline Grace] Fallo de conexión de red, recuperando desde caché local...', err);
      const restored = restoreFromCache();
      if (!restored) {
        const msg = err instanceof Error ? err.message : String(err);
        setErrorMessage(`No se pudo conectar con el servidor: ${msg}`);
      }
    }
  }, [slug, screenId, cacheKey, onResetPairing, restoreFromCache]);

  // Hidratación inmediata desde caché local al montar para arranque instantáneo (0 segundos)
  useEffect(() => {
    restoreFromCache();
  }, [restoreFromCache]);

  useEffect(() => {
    if (!slug) return;
    if (typeof window !== 'undefined' && window.location.origin) {
      setOrigin(window.location.origin);
      setIsPreview(new URLSearchParams(window.location.search).get('preview') === 'true');
    }
    loadData();
    // Polling cada 30 segundos
    const pollInterval = setInterval(loadData, 30000);
    return () => clearInterval(pollInterval);
  }, [slug, loadData]);

  // Pantalla activa: estrictamente la asignada a este televisor
  const screen = screens.find((s) => s.id === screenId) || (screenId === 'preview' ? screens[0] : null);


  // Auto-ocultar barra de control en Smart TV tras 3.5 segundos de inactividad
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setShowControls(false), 3500);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(timeout);
    };
  }, []);

  // Reloj en vivo
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }));
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const togglePref = useCallback((key: keyof typeof uiPrefs) => {
    setUiPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (typeof window !== 'undefined') {
        localStorage.setItem(`ptv_tv_prefs_${slug}`, JSON.stringify(next));
      }
      return next;
    });
  }, [slug]);

  // Atajos de teclado en TV (H: Ocultar/Mostrar Todo, B: Marca, C: Reloj, Q: QR, T: Cintillo, F: Pantalla Completa)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (e.key === 'h' || e.key === 'H') {
        togglePref('hideAll');
      } else if (e.key === 'b' || e.key === 'B') {
        togglePref('showBrand');
      } else if (e.key === 'c' || e.key === 'C') {
        togglePref('showClock');
      } else if (e.key === 'q' || e.key === 'Q') {
        togglePref('showQr');
      } else if (e.key === 't' || e.key === 'T') {
        togglePref('showTicker');
      } else if (e.key === 'w' || e.key === 'W') {
        togglePref('showWifi');
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePref]);

  // Dayparting: Filtro inteligente según hora actual del día
  const availableProducts = useMemo(() => {
    const activeProducts = products.filter((p) => p.isAvailable);
    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentTimeStr = `${String(currentHours).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}`;

    const activeCategoryIds = new Set(
      categories
        .filter((cat) => {
          if (cat.isActive === false) return false;
          if (!cat.timeStart || !cat.timeEnd) return true; // Todo el día
          return currentTimeStr >= cat.timeStart && currentTimeStr <= cat.timeEnd;
        })
        .map((cat) => cat.id)
    );

    const scheduled = activeProducts.filter((p) => activeCategoryIds.has(p.categoryId));
    return scheduled.length > 0 ? scheduled : activeProducts;
  }, [products, categories]);

  // Filtro de productos asignados a esta pantalla específica (Promociones TV, Categoría o Todo)
  const screenProducts = useMemo(() => {
    if (screen?.assignedCategoryId === '__featured__') {
      const featured = availableProducts.filter((p) => p.isFeatured);
      return featured.length > 0 ? featured : availableProducts;
    }
    if (screen?.assignedCategoryId) {
      const catProducts = availableProducts.filter((p) => p.categoryId === screen.assignedCategoryId);
      return catProducts.length > 0 ? catProducts : availableProducts;
    }
    return availableProducts;
  }, [availableProducts, screen?.assignedCategoryId]);

  // Agrupamiento inteligente y 100% verídico para la Plantilla MENU (Carta Digital)
  const menuBoardData = useMemo(() => {
    if (screen?.displayMode !== 'menu') return null;

    // 1. Hero Product (Prioridad: isFeatured con foto > isFeatured > primero con foto > primero disponible)
    const hero =
      screenProducts.find((p) => p.isFeatured && p.imageUrl) ||
      screenProducts.find((p) => p.isFeatured) ||
      screenProducts.find((p) => p.imageUrl) ||
      screenProducts[0] ||
      null;

    // 2. Mapeo de categorías reales
    const catMap = new Map<string, Category>();
    categories.forEach((c) => catMap.set(c.id, c));

    // 3. Agrupar productos respetando estrictamente su categoryId
    const groupMap = new Map<
      string,
      { categoryId: string; categoryName: string; sortOrder: number; products: Product[] }
    >();

    screenProducts.forEach((product) => {
      // Excluir el Hero de las listas adyacentes para evitar duplicarlo si hay suficientes productos (> 3)
      if (hero && screenProducts.length > 3 && product.id === hero.id) {
        return;
      }

      const cat = product.categoryId ? catMap.get(product.categoryId) : null;
      const catId = cat ? cat.id : '__general__';
      const catName = cat ? cat.name : 'Nuestra Carta';
      const sortOrder = cat ? (cat.sortOrder ?? 0) : 999;

      if (!groupMap.has(catId)) {
        groupMap.set(catId, {
          categoryId: catId,
          categoryName: catName,
          sortOrder,
          products: [],
        });
      }
      groupMap.get(catId)!.products.push(product);
    });

    const sortedGroups = Array.from(groupMap.values()).sort((a, b) => a.sortOrder - b.sortOrder);
    const primaryGroup = sortedGroups[0] || null;
    const secondaryGroup = sortedGroups[1] || null;
    const tertiaryGroup = sortedGroups[2] || null;

    let primaryProducts: Product[] = [];
    let secondaryProducts: Product[] = [];

    if (primaryGroup) {
      if (secondaryGroup) {
        primaryProducts = primaryGroup.products;
        secondaryProducts = secondaryGroup.products;
      } else {
        // Una sola categoría: repartir ordenadamente sin duplicar
        const allProds = primaryGroup.products;
        if (allProds.length > 4) {
          primaryProducts = allProds.slice(0, 4);
          secondaryProducts = allProds.slice(4);
        } else {
          primaryProducts = allProds;
          secondaryProducts = [];
        }
      }
    }

    return {
      hero,
      sortedGroups,
      primaryGroup,
      secondaryGroup,
      tertiaryGroup,
      primaryProducts,
      secondaryProducts,
    };
  }, [screen?.displayMode, screenProducts, categories]);

  const itemsPerPage = screen?.orientation === 'portrait' ? 4 : 6;
  const totalPages = Math.ceil(screenProducts.length / itemsPerPage) || 1;

  // Paginación automática para Plantilla SUPER
  useEffect(() => {
    if (!screen || screen.displayMode !== 'super') return;
    const interval = setInterval(() => {
      setPageIndex((prev) => (prev + 1) % totalPages);
    }, (screen.carouselIntervalSeconds || 8) * 1000);
    return () => clearInterval(interval);
  }, [screen, totalPages]);

  // Rotación de Banners para Plantilla BANNERS
  useEffect(() => {
    if (!screen || screen.displayMode !== 'banners' || banners.length === 0) return;
    const interval = setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % banners.length);
    }, (screen.carouselIntervalSeconds || 8) * 1000);
    return () => clearInterval(interval);
  }, [screen, banners.length]);


  // Toggle pantalla completa para navegador de TV
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  if (errorMessage) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-white p-6 text-center">
        <div className="p-4 bg-amber-500/10 rounded-full border border-amber-500/30 mb-4">
          <AlertTriangle className="w-12 h-12 text-amber-500" />
        </div>
        <h1 className="text-2xl font-bold">No se pudo cargar la cartelera</h1>
        <p className="text-zinc-400 mt-2 max-w-md text-sm leading-relaxed">
          {errorMessage}
        </p>
        <button
          onClick={() => loadData()}
          className="mt-6 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black transition"
        >
          Reintentar conexión
        </button>
      </div>
    );
  }

  if (!slug || !tenant || !screen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-white p-6 text-center">
        <Tv className="w-16 h-16 text-amber-500 mb-4 animate-pulse" />
        <h1 className="text-3xl font-bold">Cargando pantalla...</h1>
        <p className="text-zinc-400 mt-2 max-w-md">
          Conectando con la base de datos para <code className="text-amber-400">&quot;{slug}&quot;</code>
        </p>
      </div>
    );
  }

  // Candado de licencia vencida o pausada
  const licenseInfo = checkTenantLicense(tenant);

  // Suscripción pausada manualmente por el superadmin
  if (licenseInfo.isPaused) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-white p-8 text-center select-none relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-sky-500/10 via-zinc-950 to-black pointer-events-none" />
        <div className="relative z-10 max-w-xl w-full flex flex-col items-center gap-7">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-400 text-xs sm:text-sm font-black uppercase tracking-widest">
            <ShieldAlert className="w-4 h-4" /> Servicio Temporalmente Pausado
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">{tenant.businessName}</h1>
            <p className="text-zinc-400 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
              La transmisión de esta pantalla ha sido pausada por el administrador del sistema. El servicio se reanudará automáticamente una vez que sea reactivado.
            </p>
          </div>
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 flex items-center gap-5 shadow-2xl shadow-black/70 max-w-md w-full text-left">
            <div className="w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center shrink-0">
              <Smartphone className="w-7 h-7 text-sky-400" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-black uppercase tracking-wider text-sky-400">¿Necesitas ayuda?</p>
              <p className="text-sm text-zinc-200 font-bold">Contacta a ConvierTV para reactivar tu servicio</p>
              <p className="text-xs font-mono text-zinc-500">Licencia: <span className="text-white font-bold">{tenant.licenseKey}</span></p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <div className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
            <span>Comprobando estado cada 30 segundos...</span>
          </div>
        </div>
      </div>
    );
  }

  // Licencia vencida (prueba o anual)
  if (licenseInfo.isExpired) {
    const renewalUrl = getRenewalWhatsAppUrl(tenant.businessName, tenant.licenseKey);
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-white p-8 text-center select-none relative overflow-hidden">
        {/* Fondo sutil con gradiente */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/10 via-zinc-950 to-black pointer-events-none" />

        <div className="relative z-10 max-w-2xl w-full flex flex-col items-center gap-7">
          {/* Badge superior de estado */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs sm:text-sm font-black uppercase tracking-widest">
            <AlertTriangle className="w-4 h-4" /> Pantalla en Pausa · {licenseInfo.humanStatus}
          </div>

          {/* Título y negocio */}
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              {tenant.businessName}
            </h1>
            <p className="text-zinc-400 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
              El periodo de transmisión para esta pantalla ha concluido. Renueva tu suscripción anual con ConvierTV para reanudar la cartelera digital.
            </p>
          </div>

          {/* Tarjeta con QR de renovación directa por WhatsApp */}
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 shadow-2xl shadow-black/70 max-w-lg w-full text-left">
            <div className="bg-white p-3 rounded-2xl shadow-lg shrink-0">
              <QRCodeSVG
                value={renewalUrl}
                size={140}
                level="M"
                includeMargin={false}
              />
            </div>
            <div className="space-y-2.5 flex-1 min-w-0">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5" /> Renovación Inmediata
                </p>
                <p className="text-sm text-zinc-200 font-bold mt-0.5">
                  Escanea con tu celular para reactivar por WhatsApp
                </p>
              </div>
              <div className="space-y-1 text-xs text-zinc-400 font-mono">
                <p>Licencia: <span className="text-white font-bold">{tenant.licenseKey}</span></p>
                <p>Venció: <span className="text-rose-400 font-semibold">{new Date(licenseInfo.expiresAt).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}</span></p>
              </div>
              <p className="text-[11px] text-zinc-500 italic">
                * Esta pantalla volverá a transmitir automáticamente al registrarse el pago (sin reiniciar la TV).
              </p>
            </div>
          </div>

          {/* Indicador de polling en vivo */}
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            <span>Comprobando estado de renovación cada 30 segundos...</span>
          </div>
        </div>
      </div>
    );
  }


  const qrUrl = `${origin}/m/${tenant.slug}`;
  const isFused = Boolean(screen.fusionGroupId);
  const fusionRole = screen.fusionRole || 'independent';
  const fusionLayout = screen.fusionLayout || 'complementary';

  // Productos filtrados según la configuración de esta pantalla
  const currentProducts = screenProducts.slice(pageIndex * itemsPerPage, (pageIndex + 1) * itemsPerPage);
  const isPortrait = screen.orientation === 'portrait';
  const isReproductor = screen.displayMode === 'reproductor';

  return (
    <main
      className={`relative min-h-screen w-full bg-zinc-950 text-white overflow-hidden select-none flex flex-col justify-between font-sans ${
        isPortrait ? 'max-w-[1080px] mx-auto aspect-[9/16]' : 'aspect-[16/9]'
      }`}
    >
      {/* MODO REPRODUCTOR: HUD FLOTANTE TRANSLÚCIDO (CÁPSULAS SUPERIORES) */}
      {isReproductor && !uiPrefs.hideAll && (
        <>
          {/* HUD Superior Izquierdo: Marca (Logo + Nombre) */}
          {uiPrefs.showBrand && (
            <div className="absolute top-5 left-5 z-30 flex items-center gap-2.5 px-4 py-2 rounded-full bg-black/50 backdrop-blur-md border border-white/10 shadow-2xl transition-all duration-300 pointer-events-none">
              {tenant.logoUrl ? (
                <img
                  src={tenant.logoUrl}
                  alt={tenant.businessName}
                  className="w-6 h-6 rounded-md object-contain bg-white/5 p-0.5"
                />
              ) : (
                <div className="w-6 h-6 rounded-md bg-amber-500/20 border border-amber-500/30 flex items-center justify-center font-black text-amber-400 text-xs">
                  {tenant.businessName.charAt(0)}
                </div>
              )}
              <span className="font-bold text-white text-xs sm:text-sm tracking-tight truncate max-w-[240px]">
                {tenant.businessName}
              </span>
            </div>
          )}

          {/* HUD Superior Derecho: Reloj Digital */}
          {uiPrefs.showClock && (
            <div className="absolute top-5 right-5 z-30 flex items-center gap-2 px-4 py-2 rounded-full bg-black/50 backdrop-blur-md border border-white/10 shadow-2xl font-mono text-xs sm:text-sm font-bold text-amber-400 tracking-wider transition-all duration-300 pointer-events-none">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{currentTime}</span>
            </div>
          )}
        </>
      )}

      {/* ÁREA CENTRAL SEGÚN LA PLANTILLA O MODO FUSIÓN ACTIVO */}
      <section className="relative z-10 flex-1 flex flex-col overflow-hidden">

        {/* CASO 0: FUSIÓN CATEGORY SPLIT — Cada pantalla muestra su propia categoría (tipo Starbucks) */}
        {isFused && fusionLayout === 'category_split' && (() => {
          // Determinar el índice de categoría asignado a este rol
          const roleOrder: Record<string, number> = {
            duo_left: 0, duo_right: 1,
            trio_left: 0, trio_center: 1, trio_right: 2,
            quad_left: 0, quad_center_left: 1, quad_center_right: 2, quad_right: 3,
          };
          const catIndex = roleOrder[fusionRole] ?? 0;
          // Usar categoría asignada manualmente o calculada por posición
          const targetCatId = screen.assignedCategoryId && screen.assignedCategoryId !== '__featured__'
            ? screen.assignedCategoryId
            : categories[catIndex]?.id;
          const thisCategory = categories.find(c => c.id === targetCatId) ?? categories[catIndex];
          const catProducts = thisCategory
            ? availableProducts.filter(p => p.categoryId === thisCategory.id)
            : availableProducts.slice(catIndex * 8, (catIndex + 1) * 8);
          const displayProducts = catProducts.length > 0 ? catProducts : availableProducts;

          // Paleta de colores por posición de pantalla
          const colorPalettes = [
            { accent: 'from-blue-600 to-blue-700', border: 'border-blue-500/30', badge: 'bg-blue-500 text-white', glow: 'bg-blue-500/10' },
            { accent: 'from-rose-600 to-rose-700', border: 'border-rose-500/30', badge: 'bg-rose-500 text-white', glow: 'bg-rose-500/10' },
            { accent: 'from-emerald-600 to-emerald-700', border: 'border-emerald-500/30', badge: 'bg-emerald-500 text-white', glow: 'bg-emerald-500/10' },
            { accent: 'from-purple-600 to-purple-700', border: 'border-purple-500/30', badge: 'bg-purple-500 text-white', glow: 'bg-purple-500/10' },
          ];
          const palette = colorPalettes[catIndex] ?? colorPalettes[0];
          const itemsToShow = isPortrait ? 4 : 8;
          const visibleProducts = displayProducts.slice(pageIndex * itemsToShow, (pageIndex + 1) * itemsToShow);

          return (
            <div className="flex-1 flex flex-col h-full overflow-hidden">
              {/* Cabecera de categoría con color de acento */}
              <div className={`flex-shrink-0 bg-gradient-to-r ${palette.accent} px-6 py-3 flex items-center justify-between shadow-xl`}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white tracking-tight leading-none uppercase">
                      {thisCategory?.name ?? screen.screenName}
                    </h2>
                    <p className="text-xs text-white/70 font-medium mt-0.5">
                      {displayProducts.length} artículos disponibles
                    </p>
                  </div>
                </div>
                {totalPages > 1 && (
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <div key={i} className={`rounded-full transition-all duration-500 ${i === pageIndex ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/40'}`} />
                    ))}
                  </div>
                )}
              </div>

              {/* Grid de productos */}
              <div className="flex-1 overflow-hidden p-4">
                <div className={`grid gap-3 h-full ${isPortrait ? 'grid-cols-2 grid-rows-2' : 'grid-cols-4 grid-rows-2'}`}>
                  {visibleProducts.map((product) => (
                    <div
                      key={product.id}
                      className={`group relative bg-zinc-900 rounded-2xl overflow-hidden border ${palette.border} shadow-lg flex flex-col`}
                    >
                      {/* Imagen del producto */}
                      <div className="relative flex-1 overflow-hidden bg-zinc-800 min-h-0">
                        {product.imageUrl ? (
                          <div className="w-full h-full flex items-center justify-center p-2">
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-700"
                            />
                          </div>
                        ) : (
                          <div className={`w-full h-full ${palette.glow} flex items-center justify-center`}>
                            <Flame className="w-8 h-8 text-white/20" />
                          </div>
                        )}
                        {/* Overlay gradiente inferior */}
                        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 to-transparent" />
                        {/* Badge */}
                        {product.badge && (
                          <span className={`absolute top-2 right-2 ${palette.badge} text-[10px] font-black uppercase px-2 py-0.5 rounded-full shadow-lg`}>
                            {product.badge}
                          </span>
                        )}
                        {product.isMonthlyPromo && !product.badge && (
                          <span className="absolute top-2 left-2 bg-amber-500 text-zinc-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-full shadow-lg flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" /> Promo
                          </span>
                        )}
                        {/* Nombre y precio sobre la imagen */}
                        <div className="absolute inset-x-0 bottom-0 p-2.5">
                          <h3 className="text-sm font-black text-white line-clamp-1 leading-tight drop-shadow-lg">
                            {product.name}
                          </h3>
                          <div className="flex items-baseline justify-between mt-0.5">
                            <span className="text-lg font-black text-amber-400 font-mono drop-shadow-lg">
                              ${Number(product.price).toFixed(2)}
                            </span>
                            {product.originalPrice && (
                              <span className="text-xs text-zinc-400 line-through font-mono">
                                ${Number(product.originalPrice).toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {/* Relleno si hay menos productos que slots */}
                  {Array.from({ length: Math.max(0, itemsToShow - visibleProducts.length) }).map((_, i) => (
                    <div key={`empty-${i}`} className="bg-zinc-900/30 rounded-2xl border border-white/[0.03]" />
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {/* CASO A: FUSIÓN PANORÁMICA (Videowall 32:9 / 48:9 continuo) */}
        {isFused && fusionLayout === 'panoramic' && (
          <div className="relative flex-1 w-full h-full overflow-hidden bg-black">
            {banners.length > 0 ? (
              banners.map((banner, index) => {
                let widthStyle = '100%';
                let transX = '0%';
                if (fusionRole === 'duo_left') {
                  widthStyle = '200%';
                  transX = '0%';
                } else if (fusionRole === 'duo_right') {
                  widthStyle = '200%';
                  transX = '-50%';
                } else if (fusionRole === 'trio_left') {
                  widthStyle = '300%';
                  transX = '0%';
                } else if (fusionRole === 'trio_center') {
                  widthStyle = '300%';
                  transX = '-33.333%';
                } else if (fusionRole === 'trio_right') {
                  widthStyle = '300%';
                  transX = '-66.666%';
                }
                return (
                  <div
                    key={banner.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ${
                      index === bannerIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                    }`}
                  >
                    <div
                      className="h-full overflow-hidden relative"
                      style={{ width: widthStyle, transform: `translateX(${transX})` }}
                    >
                      <img src={banner.imageUrl} alt={banner.title || 'Videowall'} className="w-full h-full object-cover" />
                    </div>
                  </div>
                );
              })
            ) : screen.loopVideoUrl ? (
              <div className="h-full w-full overflow-hidden relative">
                <div
                  className="h-full"
                  style={{
                    width: fusionRole === 'duo_left' || fusionRole === 'duo_right' ? '200%' : '300%',
                    transform:
                      fusionRole === 'duo_left' ? 'translateX(0%)' :
                      fusionRole === 'duo_right' ? 'translateX(-50%)' :
                      fusionRole === 'trio_left' ? 'translateX(0%)' :
                      fusionRole === 'trio_center' ? 'translateX(-33.333%)' : 'translateX(-66.666%)'
                  }}
                >
                  {isYouTubeUrl(screen.loopVideoUrl) ? (
                    <iframe
                      src={toYouTubeEmbed(screen.loopVideoUrl)}
                      title="Videowall Stream"
                      className="w-full h-full border-0 pointer-events-none"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  ) : (
                    <video src={screen.loopVideoUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                  )}
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-zinc-500">
                <p className="text-xl">Fusión Panorámica Activa • Agrega banners o video para el videowall</p>
              </div>
            )}
          </div>
        )}

        {/* CASO B: FUSIÓN COMPLEMENTARIA — PANTALLA CENTRO (Tríptico Video Spotlight) */}
        {isFused && fusionLayout === 'complementary' && fusionRole === 'trio_center' && (
          <div className="relative flex-1 w-full h-full bg-black overflow-hidden flex flex-col justify-between">
            <div className="absolute inset-0 z-0">
              {screen.liveVideoUrl || screen.loopVideoUrl ? (
                isYouTubeUrl(screen.liveVideoUrl || screen.loopVideoUrl) ? (
                  <iframe
                    src={toYouTubeEmbed(screen.liveVideoUrl || screen.loopVideoUrl || '')}
                    title="Spot Publicitario Central"
                    className="w-full h-full border-0 pointer-events-none"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  />
                ) : (
                  <video src={screen.liveVideoUrl || screen.loopVideoUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                )
              ) : banners.length > 0 ? (
                banners.map((banner, index) => (
                  <div
                    key={banner.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ${
                      index === bannerIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                    }`}
                  >
                    <img src={banner.imageUrl} alt="Banner" className="w-full h-full object-cover" />
                  </div>
                ))
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-500">
                  <p>Configura el video central o banners en el panel admin</p>
                </div>
              )}
            </div>

            {/* Overlay inferior con llamado o promo del día */}
            <div className="relative z-10 p-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent mt-auto flex items-end justify-between">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs uppercase shadow-lg">
                  <Sparkles className="w-3.5 h-3.5" /> Especialidad de la Casa
                </span>
                <h2 className="text-3xl font-black text-white mt-2 drop-shadow-md">
                  {availableProducts[0]?.name || 'Bienvenido a ' + tenant.businessName}
                </h2>
                <p className="text-sm text-zinc-300 mt-1 line-clamp-1 drop-shadow">
                  {availableProducts[0]?.description || 'Calidad y sabor insuperable todos los días'}
                </p>
              </div>
              {availableProducts[0] && (
                <div className="bg-zinc-950/80 backdrop-blur-md border border-zinc-800 p-3 rounded-2xl text-right shadow-2xl">
                  <span className="text-xs text-zinc-400 block font-bold">Precio especial</span>
                  <span className="text-3xl font-black text-amber-400 font-mono">
                    ${Number(availableProducts[0].price).toFixed(2)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CASO C: FUSIÓN COMPLEMENTARIA — PANTALLA DERECHA (Tríptico o Díptico Promos, Postres, Bebidas & QR Grande) */}
        {isFused && fusionLayout === 'complementary' && (fusionRole === 'trio_right' || fusionRole === 'duo_right') && (
          <div className="flex-1 p-6 flex flex-col justify-between overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 font-black uppercase tracking-wider">
                  Postres, Bebidas & Promociones
                </span>
                <h2 className="text-2xl font-black text-white mt-1">Complementa Tu Experiencia</h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 flex-1">
              {currentProducts.slice(0, 4).map((product) => (
                <div key={product.id} className="bg-zinc-900/90 rounded-3xl p-4 border border-zinc-800 flex flex-col justify-between shadow-lg">
                  <div className="relative h-36 w-full rounded-2xl overflow-hidden mb-3 bg-zinc-800 flex items-center justify-center">
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain" />
                    {product.badge && (
                      <span className="absolute top-2 right-2 bg-amber-500 text-zinc-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-full shadow">
                        {product.badge}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white line-clamp-1">{product.name}</h3>
                    <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">{product.description}</p>
                    <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-zinc-800">
                      <span className="text-2xl font-black text-amber-400 font-mono">
                        ${Number(product.price).toFixed(2)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-xs text-zinc-500 line-through font-mono">
                          ${Number(product.originalPrice).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Módulo gigante interactivo de QR en la pantalla derecha para incentivar escaneos */}
            <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-zinc-900 to-amber-500/10 border border-amber-500/30 flex items-center justify-between shadow-xl">
              <div className="space-y-1">
                <span className="text-[11px] font-black uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4" /> Escanea con la cámara de tu celular
                </span>
                <p className="text-base font-black text-white">Consulta todo el menú & activa promociones</p>
                <p className="text-xs text-zinc-400">Pide a tu ritmo sin esperar la carta física</p>
              </div>
              <div className="p-2 bg-white rounded-2xl shadow-2xl flex-shrink-0">
                <QRCodeSVG value={qrUrl} size={70} level="M" />
              </div>
            </div>
          </div>
        )}

        {/* CASO D: MODOS ESTÁNDAR O PANTALLA IZQUIERDA (Menú Principal / Catálogo) */}
        {(!isFused || fusionLayout === 'category_split' || (isFused && (fusionRole === 'duo_left' || fusionRole === 'trio_left')) || (isFused && fusionLayout !== 'panoramic' && fusionLayout !== 'complementary')) && (
          <>
            {/* PLANTILLA 1: "SUPER" (Catálogo Dinámico / Pasarela) */}
            {screen.displayMode === 'super' && (
              <div className="flex-1 p-6 flex flex-col justify-center">
                <div
                  className={`grid gap-5 h-full ${
                    isPortrait ? 'grid-cols-2 grid-rows-2' : 'grid-cols-3 grid-rows-2'
                  }`}
                >
                  {currentProducts.map((product) => (
                    <div
                      key={product.id}
                      className={`group relative flex ${
                        isPortrait ? 'flex-col' : 'flex-row'
                      } items-stretch bg-white dark:bg-zinc-900/80 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800/90 shadow-xl dark:shadow-2xl overflow-hidden transition-all duration-500 transform hover:scale-[1.01] gap-4 sm:gap-5`}
                    >
                      {/* Contenedor de Imagen de Gran Formato — Ocupa toda la altura del bloque en horizontal */}
                      <div
                        className={`relative ${
                          isPortrait ? 'w-full flex-1 min-h-[220px]' : 'w-[46%] h-full shrink-0'
                        } rounded-2xl overflow-hidden bg-slate-50 dark:bg-zinc-800/80 border border-slate-100 dark:border-white/5 flex items-center justify-center p-3 shadow-inner group-hover:border-amber-400/30 transition-colors duration-300`}
                      >
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-contain drop-shadow-xl group-hover:scale-105 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-amber-500/25">
                            <StoreIcon className="w-16 h-16" />
                          </div>
                        )}
                        {product.badge && (
                          <span className="absolute top-2.5 right-2.5 bg-amber-500 text-zinc-950 text-[10px] xl:text-xs font-black uppercase px-2.5 py-1 rounded-full shadow-lg tracking-wider">
                            {product.badge}
                          </span>
                        )}
                        {product.isMonthlyPromo && !product.badge && (
                          <span className="absolute top-2.5 left-2.5 bg-rose-600 text-white text-[10px] xl:text-xs font-extrabold uppercase px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Promo Especial
                          </span>
                        )}
                      </div>

                      {/* Información y Precio del Producto — Espaciado equilibrado sin vacíos */}
                      <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
                        <div>
                          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white line-clamp-2 leading-tight tracking-tight">
                            {product.name}
                          </h3>
                          {product.description && (
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                              {product.description}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-baseline justify-between mt-auto gap-2">
                          <div className="flex items-baseline gap-2">
                            <span className="text-3xl sm:text-4xl font-black text-amber-600 dark:text-amber-400 font-mono tracking-tight">
                              ${Number(product.price).toFixed(2)}
                            </span>
                            {product.originalPrice && (
                              <span className="text-xs sm:text-sm font-semibold text-slate-400 dark:text-zinc-500 line-through font-mono">
                                ${Number(product.originalPrice).toFixed(2)}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-500/20 shrink-0">
                            Disponible
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-4">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-2 rounded-full transition-all duration-500 ${
                          i === pageIndex ? 'w-10 bg-amber-500' : 'w-2 bg-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PLANTILLA 2: "BANNERS" (Carrusel de Gráficos 1080p) */}
            {screen.displayMode === 'banners' && (
              <div className="relative flex-1 w-full h-full overflow-hidden bg-black">
                {banners.length > 0 ? (
                  banners.map((banner, index) => (
                    <div
                      key={banner.id}
                      className={`absolute inset-0 transition-opacity duration-1000 ${
                        index === bannerIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                      }`}
                    >
                      <img src={banner.imageUrl} alt={`Banner ${index + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))
                ) : (
                  <div className="flex h-full items-center justify-center text-zinc-500">
                    <p className="text-xl">Sin banners cargados en el panel</p>
                  </div>
                )}
              </div>
            )}

            {/* PLANTILLA 3: "CADENA" (50% Video en Bucle + 50% Menú en Vivo) */}
            {screen.displayMode === 'cadena' && (
              <div className={`flex-1 flex ${isPortrait ? 'flex-col' : 'flex-row'} p-4 gap-4 overflow-hidden`}>
                <div className={`${isPortrait ? 'h-1/2 w-full' : 'w-1/2 h-full'} rounded-3xl overflow-hidden relative bg-black shadow-2xl border border-zinc-800`}>
                  {screen.loopVideoUrl ? (
                    isYouTubeUrl(screen.loopVideoUrl) ? (
                      <iframe
                        src={toYouTubeEmbed(screen.loopVideoUrl)}
                        title="Video Especialidad en Bucle"
                        className="w-full h-full border-0 pointer-events-none"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      />
                    ) : (
                      <video src={screen.loopVideoUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-500">
                      <p>Configura la URL del video en bucle en el panel</p>
                    </div>
                  )}
                  <div className="absolute top-4 left-4 bg-zinc-950/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-zinc-800 flex items-center gap-2 text-xs font-bold text-amber-400 pointer-events-none">
                    <VolumeX className="w-4 h-4" /> Especialidad del Día
                  </div>
                </div>

                <div className={`${isPortrait ? 'h-1/2 w-full' : 'w-1/2 h-full'} flex flex-col justify-between overflow-y-auto`}>
                  <div className="grid grid-cols-2 gap-3">
                    {currentProducts.slice(0, 4).map((product) => (
                      <div key={product.id} className="bg-zinc-900/90 rounded-2xl p-3 border border-zinc-800 flex flex-col justify-between">
                        <div className="relative h-28 w-full rounded-xl overflow-hidden mb-2 bg-zinc-800 flex items-center justify-center">
                          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain" />
                          {product.badge && (
                            <span className="absolute top-2 right-2 bg-amber-500 text-zinc-950 text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow">
                              {product.badge}
                            </span>
                          )}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-white text-base line-clamp-1">{product.name}</h4>
                          <div className="flex items-baseline justify-between mt-2">
                            <span className="text-2xl font-black text-amber-400 font-mono">
                              ${Number(product.price).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* PLANTILLA 5: "MENU" (Carta Digital Estilo Restaurante Premium) */}
            {screen.displayMode === 'menu' && (() => {
              // Helpers de formateo tipográfico y badges sin datos inventados
              const renderBusinessTitle = (name: string) => {
                const clean = (name || '').trim();
                const spaceIdx = clean.indexOf(' ');
                if (spaceIdx === -1) {
                  return <span className="text-white tracking-tight">{clean}</span>;
                }
                return (
                  <>
                    <span className="text-white tracking-tight">{clean.slice(0, spaceIdx)}</span>
                    <span className="text-amber-500 ml-2 tracking-tight">{clean.slice(spaceIdx + 1)}</span>
                  </>
                );
              };

              const renderBadge = (badge?: string) => {
                if (!badge) return null;
                const upper = badge.toUpperCase();
                let colorClass = 'bg-amber-500 text-zinc-950';
                if (upper === 'TOP' || upper === 'HOT' || upper === 'POPULAR') {
                  colorClass = 'bg-red-600 text-white';
                } else if (upper === 'VEGGIE' || upper === 'SALUDABLE' || upper === 'LIGHT') {
                  colorClass = 'bg-emerald-600 text-white';
                } else if (upper === 'NUEVO' || upper === 'NUEVA') {
                  colorClass = 'bg-blue-600 text-white';
                } else if (upper === '2X1' || upper === 'PROMO' || upper === 'OFERTA') {
                  colorClass = 'bg-amber-500 text-zinc-950 font-black';
                }
                return (
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded shadow tracking-wider shrink-0 ${colorClass}`}>
                    {badge}
                  </span>
                );
              };

              const hero = menuBoardData?.hero;
              const primaryGroup = menuBoardData?.primaryGroup;
              const secondaryGroup = menuBoardData?.secondaryGroup;
              const tertiaryGroup = menuBoardData?.tertiaryGroup;
              const primaryProducts = menuBoardData?.primaryProducts || [];
              const secondaryProducts = menuBoardData?.secondaryProducts || [];

              return (
                <div className={`flex-1 flex ${isPortrait ? 'flex-col' : 'flex-row'} p-0 overflow-hidden bg-[#0d0d0d]`}>
                  {!isPortrait ? (
                    // ─────────────────────────────────────────────
                    // MODO HORIZONTAL (LANDSCAPE)
                    // ─────────────────────────────────────────────
                    <div className="flex w-full h-full">
                      {/* Columna Izquierda: Identidad y Categoría Principal */}
                      <div className="w-[56%] h-full flex flex-col p-6 overflow-hidden border-r border-zinc-800/80">
                        {/* Header de Marca */}
                        <div className="mb-4 shrink-0">
                          <div className="flex items-center gap-3.5">
                            {tenant.logoUrl ? (
                              <img
                                src={tenant.logoUrl}
                                alt={tenant.businessName}
                                className="w-12 h-12 object-contain rounded-xl bg-zinc-900 border border-zinc-800 p-0.5"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center font-black text-amber-400 text-xl">
                                {tenant.businessName.charAt(0)}
                              </div>
                            )}
                            <h1 className="text-3xl lg:text-4xl font-black uppercase leading-tight tracking-tight">
                              {renderBusinessTitle(tenant.businessName)}
                            </h1>
                          </div>
                        </div>

                        {/* Barra de Categoría Primaria */}
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3 shrink-0">
                          <div className="flex items-center gap-2">
                            <span className="text-amber-500 text-sm">■</span>
                            <span className="text-amber-400 text-sm font-black uppercase tracking-widest">
                              {primaryGroup?.categoryName || 'NUESTRA CARTA'}
                            </span>
                          </div>
                          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono font-bold">
                            PRECIOS ({tenant.currency || 'MXN'})
                          </span>
                        </div>

                        {/* Lista de Productos Categoría Primaria */}
                        <div className="flex-1 flex flex-col gap-2.5 overflow-hidden">
                          {primaryProducts.length > 0 ? (
                            primaryProducts.slice(0, tertiaryGroup ? 4 : 5).map((product) => (
                              <div
                                key={product.id}
                                className="grid grid-cols-[auto_1fr_auto] gap-3.5 items-center bg-zinc-900/30 hover:bg-zinc-900/60 p-2.5 rounded-2xl border border-zinc-800/50 transition"
                              >
                                <div className="w-16 h-16 rounded-xl bg-zinc-900 overflow-hidden shrink-0 border border-zinc-800 flex items-center justify-center">
                                  {product.imageUrl ? (
                                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                                  ) : (
                                    <StoreIcon className="w-6 h-6 text-zinc-700" />
                                  )}
                                </div>
                                <div className="flex flex-col justify-center min-w-0 pr-2">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h3 className="text-white font-black text-lg 2xl:text-xl uppercase leading-none truncate">
                                      {product.name}
                                    </h3>
                                    {renderBadge(product.badge)}
                                  </div>
                                  {product.description && (
                                    <p className="text-zinc-400 text-xs mt-1 line-clamp-2 leading-relaxed">
                                      {product.description}
                                    </p>
                                  )}
                                </div>
                                <div className="text-right shrink-0 pl-2">
                                  {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                                    <span className="block text-zinc-500 font-mono text-xs sm:text-sm line-through">
                                      ${Number(product.originalPrice).toFixed(2)}
                                    </span>
                                  )}
                                  <span className="text-amber-400 font-black font-mono text-2xl 2xl:text-3xl tabular-nums">
                                    ${Number(product.price).toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="flex-1 flex items-center justify-center text-zinc-600 text-sm">
                              No hay productos disponibles en esta sección
                            </div>
                          )}
                        </div>

                        {/* Sección Terciaria (Solo si existe en la BD) */}
                        {tertiaryGroup && tertiaryGroup.products.length > 0 && (
                          <div className="mt-auto pt-3 border-t border-zinc-800/80 shrink-0">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-amber-500 text-xs">■</span>
                              <span className="text-amber-400 text-xs font-black uppercase tracking-widest">
                                {tertiaryGroup.categoryName}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                              {tertiaryGroup.products.slice(0, 4).map((p) => (
                                <div key={p.id} className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-2 flex flex-col justify-between">
                                  <span className="text-white text-xs font-bold truncate">{p.name}</span>
                                  <div className="flex items-baseline justify-between mt-1">
                                    <span className="text-amber-400 font-mono text-xs font-black">${Number(p.price).toFixed(2)}</span>
                                    {p.originalPrice && Number(p.originalPrice) > Number(p.price) && (
                                      <span className="text-zinc-500 text-[10px] font-mono line-through">
                                        ${Number(p.originalPrice).toFixed(2)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Columna Derecha: Hero Superior + Categoría Secundaria y QR */}
                      <div className="w-[44%] h-full flex flex-col bg-zinc-900/40">
                        {/* Destacado Hero Superior */}
                        {hero ? (
                          <div className="h-[36%] bg-gradient-to-br from-amber-600 via-orange-600 to-amber-700 p-6 flex flex-col justify-between relative overflow-hidden shrink-0 shadow-xl border-b border-amber-500/20">
                            <div className="relative z-10 flex flex-col h-full justify-between max-w-[62%]">
                              <div>
                                <span className="bg-black/30 backdrop-blur-sm text-white w-fit text-[11px] font-black uppercase px-3 py-1 rounded-full mb-2 inline-flex items-center gap-1.5 shadow">
                                  ⭐ {hero.badge ? hero.badge.toUpperCase() : 'DESTACADO DE LA CASA'}
                                </span>
                                <h2 className="text-3xl 2xl:text-4xl font-black text-white uppercase leading-none tracking-tight mb-2">
                                  {hero.name}
                                </h2>
                                {hero.description && (
                                  <p className="text-white/85 text-xs line-clamp-2 leading-relaxed">
                                    {hero.description}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-3 mt-2">
                                <div className="bg-amber-300 text-zinc-950 px-4 py-1.5 rounded-full font-black text-2xl 2xl:text-3xl font-mono shadow-xl flex items-center gap-2">
                                  ${Number(hero.price).toFixed(2)}
                                  {hero.originalPrice && Number(hero.originalPrice) > Number(hero.price) && (
                                    <span className="text-zinc-700/80 text-base line-through font-bold">
                                      ${Number(hero.originalPrice).toFixed(2)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            {hero.imageUrl && (
                              <div className="absolute right-[-6%] top-[-10%] w-[52%] h-[120%] rotate-[-8deg] pointer-events-none flex items-center justify-center">
                                <img
                                  src={hero.imageUrl}
                                  alt={hero.name}
                                  className="w-full h-full object-contain drop-shadow-2xl"
                                />
                              </div>
                            )}
                          </div>
                        ) : null}

                        {/* Zona Inferior: Categoría Secundaria y QR */}
                        <div className="flex-1 flex flex-col p-6 overflow-hidden justify-between">
                          <div>
                            <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3">
                              <div className="flex items-center gap-2">
                                <span className="text-amber-500 text-sm">■</span>
                                <span className="text-amber-400 text-sm font-black uppercase tracking-widest">
                                  {secondaryGroup?.categoryName || (primaryGroup ? 'MÁS RECOMENDACIONES' : 'SELECCIÓN ESPECIAL')}
                                </span>
                              </div>
                              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono font-bold">
                                PRECIO
                              </span>
                            </div>

                            <div className="flex flex-col gap-2.5">
                              {secondaryProducts.length > 0 ? (
                                secondaryProducts.slice(0, 4).map((product) => (
                                  <div
                                    key={product.id}
                                    className="flex justify-between items-center py-1.5 border-b border-zinc-800/40 last:border-0"
                                  >
                                    <div className="flex flex-col flex-1 pr-4 min-w-0">
                                      <div className="flex items-center gap-2">
                                        <h4 className="text-white font-bold text-base 2xl:text-lg uppercase leading-tight truncate">
                                          {product.name}
                                        </h4>
                                        {renderBadge(product.badge)}
                                      </div>
                                      {product.description && (
                                        <p className="text-zinc-400 text-xs line-clamp-1 mt-0.5">{product.description}</p>
                                      )}
                                    </div>
                                    <div className="flex items-baseline gap-2 shrink-0">
                                      {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                                        <span className="text-zinc-500 font-mono text-xs line-through">
                                          ${Number(product.originalPrice).toFixed(2)}
                                        </span>
                                      )}
                                      <span className="text-amber-400 font-black font-mono text-xl 2xl:text-2xl tabular-nums">
                                        ${Number(product.price).toFixed(2)}
                                      </span>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <div className="py-6 text-center text-zinc-600 text-xs italic">
                                  Explora nuestras especialidades y novedades del menú
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Tarjeta de Código QR */}
                          {screen.qrEnabled && uiPrefs.showQr && (
                            <div className="mt-4 pt-3 border-t border-zinc-800/80">
                              <div className="bg-zinc-950/80 border border-amber-500/30 rounded-2xl p-3 flex items-center justify-between shadow-xl">
                                <div className="flex flex-col gap-0.5">
                                  <span className="text-amber-400 font-bold text-xs uppercase flex items-center gap-1.5 tracking-wider">
                                    <Smartphone className="w-3.5 h-3.5 text-amber-400" /> Carta Digital Móvil
                                  </span>
                                  <span className="text-zinc-400 text-[11px] leading-tight">
                                    Escanea para ver alérgenos, fotos y menú extendido
                                  </span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-amber-500/60 text-xs font-black">──►</span>
                                  <div className="bg-white p-1.5 rounded-xl shadow-md shrink-0">
                                    <QRCodeSVG value={qrUrl} size={64} level="M" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // ─────────────────────────────────────────────
                    // MODO VERTICAL (PORTRAIT)
                    // ─────────────────────────────────────────────
                    <div className="grid grid-cols-3 w-full h-full bg-[#0d0d0d]">
                      {/* Columna 1: Categoría Principal */}
                      <div className="border-r border-zinc-800 p-6 flex flex-col justify-between overflow-hidden">
                        <div>
                          <div className="mb-6 flex items-center gap-3">
                            {tenant.logoUrl ? (
                              <img src={tenant.logoUrl} alt="Logo" className="w-10 h-10 object-contain rounded-lg bg-zinc-900 border border-zinc-800" />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center font-black text-amber-400">
                                {tenant.businessName.charAt(0)}
                              </div>
                            )}
                            <h1 className="text-2xl font-black uppercase tracking-tight">
                              {renderBusinessTitle(tenant.businessName)}
                            </h1>
                          </div>
                          <div className="flex items-center gap-2 border-b border-zinc-800 pb-2 mb-4">
                            <span className="text-amber-500 text-sm">■</span>
                            <span className="text-amber-400 text-sm font-black uppercase tracking-wider">
                              {primaryGroup?.categoryName || 'Nuestra Carta'}
                            </span>
                          </div>
                          <div className="flex flex-col gap-4">
                            {primaryProducts.slice(0, 4).map((product) => (
                              <div key={product.id} className="flex flex-col gap-1.5 border-b border-zinc-800/40 pb-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 shrink-0">
                                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                                  </div>
                                  <div className="flex flex-col flex-1 min-w-0">
                                    <h3 className="text-white font-black text-base uppercase leading-tight truncate">{product.name}</h3>
                                    {renderBadge(product.badge)}
                                  </div>
                                </div>
                                <div className="flex justify-between items-baseline pt-1">
                                  {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                                    <span className="text-zinc-500 font-mono text-xs line-through">${Number(product.originalPrice).toFixed(2)}</span>
                                  )}
                                  <span className="text-amber-400 font-mono text-xl font-black ml-auto">${Number(product.price).toFixed(2)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Columna 2: Destacado Hero Central */}
                      <div className="border-r border-zinc-800 bg-gradient-to-b from-amber-600 via-orange-700 to-zinc-950 p-6 flex flex-col justify-center items-center relative overflow-hidden text-center">
                        {hero ? (
                          <>
                            <span className="bg-black/30 backdrop-blur text-white text-xs font-black uppercase px-3 py-1 rounded-full mb-6 z-10 shadow">
                              ⭐ {hero.badge ? hero.badge.toUpperCase() : 'DESTACADO'}
                            </span>
                            <div className="w-full aspect-square relative z-10 mb-6 flex items-center justify-center">
                              {hero.imageUrl && (
                                <img src={hero.imageUrl} alt={hero.name} className="w-full h-full object-contain drop-shadow-2xl" />
                              )}
                            </div>
                            <h2 className="text-3xl 2xl:text-4xl font-black text-white uppercase leading-tight mb-2 z-10">
                              {hero.name}
                            </h2>
                            {hero.description && (
                              <p className="text-white/80 text-xs sm:text-sm mb-6 z-10 line-clamp-2 max-w-xs leading-relaxed">
                                {hero.description}
                              </p>
                            )}
                            <div className="bg-white text-zinc-950 px-6 py-2.5 rounded-full font-black text-3xl font-mono shadow-2xl z-10 mb-6 flex items-center gap-2">
                              ${Number(hero.price).toFixed(2)}
                              {hero.originalPrice && Number(hero.originalPrice) > Number(hero.price) && (
                                <span className="text-zinc-500 text-lg line-through font-bold">
                                  ${Number(hero.originalPrice).toFixed(2)}
                                </span>
                              )}
                            </div>

                            {screen.qrEnabled && uiPrefs.showQr && (
                              <div className="bg-black/40 backdrop-blur border border-white/20 rounded-2xl p-3 flex items-center gap-4 z-10 w-full max-w-sm text-left shadow-xl">
                                <div className="bg-white p-1.5 rounded-lg shrink-0">
                                  <QRCodeSVG value={qrUrl} size={54} level="M" />
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-white font-bold text-xs uppercase leading-tight">Escanea para ver</span>
                                  <span className="text-amber-300 text-[11px] leading-tight">el menú completo en tu celular</span>
                                </div>
                              </div>
                            )}
                          </>
                        ) : null}
                      </div>

                      {/* Columna 3: Categoría Secundaria */}
                      <div className="p-6 flex flex-col justify-between bg-zinc-900/30 overflow-hidden">
                        <div>
                          <div className="flex items-center gap-2 border-b border-zinc-800 pb-2 mb-4">
                            <span className="text-amber-500 text-sm">■</span>
                            <span className="text-amber-400 text-sm font-black uppercase tracking-wider">
                              {secondaryGroup?.categoryName || 'Más Opciones'}
                            </span>
                          </div>
                          <div className="flex flex-col gap-4">
                            {secondaryProducts.slice(0, 5).map((product) => (
                              <div key={product.id} className="flex flex-col gap-1 border-b border-zinc-800/50 pb-3">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-white font-bold text-base uppercase leading-tight truncate">{product.name}</h4>
                                  {renderBadge(product.badge)}
                                </div>
                                {product.description && (
                                  <p className="text-zinc-400 text-xs line-clamp-1">{product.description}</p>
                                )}
                                <div className="flex items-baseline justify-end gap-2 mt-1">
                                  {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                                    <span className="text-zinc-500 font-mono text-xs line-through">
                                      ${Number(product.originalPrice).toFixed(2)}
                                    </span>
                                  )}
                                  <span className="text-amber-400 font-mono text-lg font-black">
                                    ${Number(product.price).toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* PLANTILLA 4: "REPRODUCTOR" (Video Web o Video Local continuo) */}
            {screen.displayMode === 'reproductor' && (
              <div className="relative flex-1 w-full h-full bg-black overflow-hidden">
                <div className="absolute inset-0 w-full h-full z-10">
                  {screen.liveVideoUrl ? (
                    isYouTubeUrl(screen.liveVideoUrl) ? (
                      <iframe
                        src={toYouTubeEmbed(screen.liveVideoUrl)}
                        title="Reproductor en Vivo"
                        className="w-full h-full border-0 pointer-events-none"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      />
                    ) : (
                      <video
                        src={screen.liveVideoUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : screen.loopVideoUrl ? (
                    isYouTubeUrl(screen.loopVideoUrl) ? (
                      <iframe
                        src={toYouTubeEmbed(screen.loopVideoUrl)}
                        title="Video en Bucle"
                        className="w-full h-full border-0 pointer-events-none"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      />
                    ) : (
                      <video
                        src={screen.loopVideoUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 gap-3">
                      <Film className="w-12 h-12 text-zinc-700" />
                      <p className="text-sm font-medium">Configura un video subido (hasta 1 min) o enlace de YouTube en el panel de administración</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          CASO 1: MODO REPRODUCTOR (Video 100% pantalla completa)
          Elementos inferiores flotantes translúcidos
      ───────────────────────────────────────────────────────────── */}
      {isReproductor && !uiPrefs.hideAll && (
        <>
          {/* Cintillo Ticker Translúcido para Reproductor */}
          {screen.tickerEnabled && uiPrefs.showTicker && (
            <div className="absolute bottom-0 inset-x-0 z-30 bg-black/60 backdrop-blur-md border-t border-white/10 text-amber-300 font-bold text-xs py-1.5 px-4 overflow-hidden whitespace-nowrap shadow-lg flex items-center pointer-events-none">
              <span className="animate-marquee inline-block font-sans tracking-wide">
                {screen.tickerText}
              </span>
            </div>
          )}

          {/* Código QR Flotante Compacto para Reproductor */}
          {screen.qrEnabled && uiPrefs.showQr && (
            <div
              className={`absolute ${
                screen.tickerEnabled && uiPrefs.showTicker ? 'bottom-9' : 'bottom-5'
              } right-5 z-30 bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl p-2.5 shadow-2xl flex items-center gap-2.5 pointer-events-auto transition-all`}
            >
              <div className="text-right pl-1">
                <p className="text-[10px] font-black uppercase text-amber-400 tracking-wider flex items-center justify-end gap-1">
                  <Smartphone className="w-3 h-3" /> Menú Celular
                </p>
                <p className="text-[11px] font-black text-white leading-tight mt-0.5">Escanea aquí</p>
              </div>
              <div className="p-1.5 bg-white rounded-xl shadow-lg shrink-0">
                <QRCodeSVG value={qrUrl} size={58} level="M" />
              </div>
            </div>
          )}
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────
          CASO 2: MODOS MENÚ / SUPER / BANNERS / CADENA
          Barra Inferior Unificada (Dock Minimalista h-14)
          Reemplaza la antigua cabecera superior y el ticker separado
      ───────────────────────────────────────────────────────────── */}
      {!isReproductor && !uiPrefs.hideAll && (
        <footer className="relative z-20 h-14 bg-white/95 dark:bg-zinc-950/95 text-slate-900 dark:text-white backdrop-blur-md border-t border-slate-200 dark:border-zinc-800/80 px-6 flex items-center justify-between shadow-2xl shrink-0 transition-colors duration-200">
          {/* Bloque Izquierdo: Identidad de Marca */}
          {uiPrefs.showBrand && (
            <div className="flex items-center gap-3 shrink-0 mr-4">
              {tenant.logoUrl ? (
                <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 dark:border-white/10 bg-zinc-800 flex items-center justify-center shrink-0">
                  <img
                    src={tenant.logoUrl}
                    alt={tenant.businessName}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center font-black text-amber-500 dark:text-amber-400 text-sm">
                  {tenant.businessName.charAt(0)}
                </div>
              )}
              <span className="font-bold text-slate-900 dark:text-white text-sm sm:text-base tracking-tight block max-w-[260px] truncate">
                {tenant.businessName}
              </span>
            </div>
          )}

          {/* Bloque Central: Cintillo Ticker */}
          {screen.tickerEnabled && uiPrefs.showTicker && screen.tickerText ? (
            <div className="flex-1 overflow-hidden mx-4 py-1 px-3 rounded-full bg-slate-100/90 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800/60 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <span className="animate-marquee inline-block whitespace-nowrap">
                {screen.tickerText}
              </span>
            </div>
          ) : (
            <div className="flex-1" />
          )}

          {/* Bloque Derecho: Wi-Fi, Reloj Digital y Código QR (Sin selector de tema en la TV pública) */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0 ml-4">
            {/* Indicador de Wi-Fi condicional */}
            {uiPrefs.showWifi && (
              <div
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold text-xs shadow-sm select-none"
                title="Wi-Fi disponible"
              >
                <Wifi className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 animate-pulse" />
                <span className="font-mono text-[11px] uppercase tracking-wider hidden sm:inline">Wi-Fi</span>
              </div>
            )}

            {uiPrefs.showClock && (
              <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-slate-700 dark:text-zinc-300">
                <Clock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                <span>{currentTime}</span>
              </div>
            )}

            {screen.qrEnabled && uiPrefs.showQr && (
              <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200 dark:border-zinc-800">
                <div className="text-right hidden sm:block">
                  <p className="text-[9px] font-black uppercase text-amber-600 dark:text-amber-400 tracking-wider">Menú Celular</p>
                  <p className="text-[10px] font-bold text-slate-600 dark:text-zinc-300">Escanea aquí</p>
                </div>
                <div className="p-1 bg-white rounded-lg shadow shrink-0 border border-slate-100">
                  <QRCodeSVG value={qrUrl} size={36} level="M" />
                </div>
              </div>
            )}
          </div>
        </footer>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TOOLBAR FLOTANTE DE CONTROL RÁPIDO (Auto-ocultable tras 3.5s)
          Permite activar Modo Cine (Ocultar Todo), alternar elementos
          y cambiar el Modo Claro / Oscuro desde los accesos directos
      ───────────────────────────────────────────────────────────── */}
      {!isPreview && (
        <div
          className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 pointer-events-auto ${
            showControls ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          <div className="tv-floating-controls flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.18)] dark:shadow-2xl text-xs text-slate-800 dark:text-zinc-200 transition-colors duration-200">
            <button
              onClick={() => togglePref('hideAll')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                uiPrefs.hideAll
                  ? 'bg-amber-500 text-zinc-950 font-black shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-white/10 dark:hover:bg-white/15 dark:text-zinc-200'
              }`}
              title="Modo Cine (Tecla H): Oculta todos los elementos y deja solo el contenido"
            >
              {uiPrefs.hideAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{uiPrefs.hideAll ? 'Modo Cine ON' : 'Cine'}</span>
            </button>

            <span className="w-px h-3.5 bg-slate-300/80 dark:bg-white/10" />

            <button
              onClick={() => togglePref('showBrand')}
              className={`p-1.5 rounded-full transition ${
                uiPrefs.showBrand
                  ? 'text-slate-900 dark:text-white bg-slate-200 dark:bg-white/15'
                  : 'text-slate-400 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-200'
              }`}
              title="Mostrar/Ocultar Marca (Tecla B)"
            >
              <StoreIcon className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => togglePref('showClock')}
              className={`p-1.5 rounded-full transition ${
                uiPrefs.showClock
                  ? 'text-amber-600 dark:text-amber-400 bg-amber-500/15 dark:bg-amber-400/15'
                  : 'text-slate-400 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-200'
              }`}
              title="Mostrar/Ocultar Reloj (Tecla C)"
            >
              <Clock className="w-3.5 h-3.5" />
            </button>

            {screen.qrEnabled && (
              <button
                onClick={() => togglePref('showQr')}
                className={`p-1.5 rounded-full transition ${
                  uiPrefs.showQr
                    ? 'text-sky-600 dark:text-sky-400 bg-sky-500/15 dark:bg-sky-400/15'
                    : 'text-slate-400 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-200'
                }`}
                title="Mostrar/Ocultar QR (Tecla Q)"
              >
                <QrCode className="w-3.5 h-3.5" />
              </button>
            )}

            {screen.tickerEnabled && (
              <button
                onClick={() => togglePref('showTicker')}
                className={`px-2 py-1 rounded-full text-[10px] font-black transition ${
                  uiPrefs.showTicker
                    ? 'text-amber-700 dark:text-amber-300 bg-amber-500/20 dark:bg-amber-500/15'
                    : 'text-slate-400 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-200'
                }`}
                title="Mostrar/Ocultar Cintillo (Tecla T)"
              >
                TICKER
              </button>
            )}

            <button
              onClick={() => togglePref('showWifi')}
              className={`p-1.5 rounded-full transition ${
                uiPrefs.showWifi
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 dark:bg-emerald-400/15'
                  : 'text-slate-400 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-200'
              }`}
              title="Mostrar/Ocultar Wi-Fi (Tecla W)"
            >
              <Wifi className="w-3.5 h-3.5" />
            </button>

            <span className="w-px h-3.5 bg-slate-300/80 dark:bg-white/10" />

            {/* Alternador de Modo Claro / Oscuro exclusivo para los accesos rápidos */}
            <ThemeToggle variant="icon" size="sm" />

            <span className="w-px h-3.5 bg-slate-300/80 dark:bg-white/10" />

            <button
              onClick={toggleFullscreen}
              className="p-1.5 rounded-full text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition"
              title="Pantalla Completa (Tecla F)"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
