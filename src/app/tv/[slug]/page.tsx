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
} from 'lucide-react';
import { checkTenantLicense, getRenewalWhatsAppUrl } from '@/lib/license';
import { useParams } from 'next/navigation';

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
    <div className="min-h-screen w-full bg-zinc-950 flex items-center justify-center select-none">
      {/* Fondo con textura sutil */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black" />

      <div className="relative z-10 flex flex-col items-center gap-10 px-8 max-w-2xl w-full">
        {/* Ícono animado */}
        <div className="relative">
          <div className="w-32 h-32 rounded-[2.5rem] bg-amber-500/10 border-2 border-amber-500/30 flex items-center justify-center shadow-2xl shadow-amber-500/10">
            <Tv className="w-16 h-16 text-amber-400" />
          </div>
          <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-500 border-4 border-zinc-950 animate-pulse" />
        </div>

        {/* Texto */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-black text-white tracking-tight">
            Vincular Pantalla
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Ingresa el código de emparejamiento que aparece en tu{' '}
            <span className="text-amber-400 font-bold">Panel Admin</span>
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
          <div className="space-y-2">
            <input
              type="text"
              value={code}
              onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }}
              placeholder="Ej: TV-A1B2"
              maxLength={20}
              autoFocus
              className="w-full bg-zinc-900 border-2 border-zinc-700 focus:border-amber-500 rounded-2xl px-6 py-4 text-white text-2xl font-black text-center tracking-widest placeholder-zinc-600 focus:outline-none transition"
            />
            {error && (
              <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-400 leading-snug">{error}</p>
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
        <div className="w-full max-w-sm bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">¿Cómo obtener el código?</p>
          <div className="space-y-2">
            {[
              'Abre tu app Admin en el celular',
              'Ve a la sección "Pantallas"',
              'Copia el código de la pantalla que deseas vincular',
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 text-xs font-black flex-shrink-0">
                  {i + 1}
                </div>
                <p className="text-sm text-zinc-300">{step}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-zinc-600">
          {slug && <span className="font-mono text-zinc-500">{slug}</span>}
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
      if (queryScreenId) {
        targetScreenId = queryScreenId;
      } else if (isPreview) {
        targetScreenId = 'preview';
      }
    }
    const stored = typeof window !== 'undefined' ? localStorage.getItem(`ptv_assigned_screen_${slug}`) : null;
    setPairedScreenId(targetScreenId || stored);
    setChecking(false);
  }, [slug]);

  if (checking || !slug) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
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
  const [isPipActive, setIsPipActive] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [origin, setOrigin] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Carga de datos desde la API
  const loadData = useCallback(async () => {
    if (!slug) return;
    try {
      // Primero obtenemos el tenant por slug
      const tenantRes = await fetch(`/api/tenants?slug=${slug}`, { cache: 'no-store' });
      if (!tenantRes.ok) {
        if (tenantRes.status === 404) {
          setErrorMessage(`No se encontró el negocio "${slug}". Si la base de datos es nueva, visita /api/db/init para cargar los datos de demostración.`);
        } else {
          const errData = await tenantRes.json().catch(() => ({}));
          setErrorMessage(errData.error || `Error del servidor (${tenantRes.status}). Verifica la conexión a la base de datos.`);
        }
        return;
      }
      const tenantData: Tenant = await tenantRes.json();
      setTenant(tenantData);
      setErrorMessage(null);

      // Luego cargamos el resto usando el tenantId
      const tid = tenantData.id;
      const [screensRes, productsRes, categoriesRes, bannersRes] = await Promise.all([
        fetch(`/api/screens?tenantId=${tid}`, { cache: 'no-store' }),
        fetch(`/api/products?tenantId=${tid}`, { cache: 'no-store' }),
        fetch(`/api/categories?tenantId=${tid}`, { cache: 'no-store' }),
        fetch(`/api/banners?tenantId=${tid}`, { cache: 'no-store' }),
      ]);

      if (screensRes.ok) {
        const scList: Screen[] = await screensRes.json();
        setScreens(scList);
        // Si la pantalla asignada a esta TV fue desvinculada/eliminada en el panel admin:
        if (screenId !== 'preview' && scList.length > 0 && !scList.some((s) => s.id === screenId)) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem(`ptv_assigned_screen_${slug}`);
          }
          onResetPairing();
          return;
        }
      }

      if (productsRes.ok) setProducts(await productsRes.json());
      if (categoriesRes.ok) setCategories(await categoriesRes.json());
      if (bannersRes.ok) setBanners(await bannersRes.json());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Error cargando datos TV:', err);
      setErrorMessage(`No se pudo conectar con el servidor: ${msg}`);
    }
  }, [slug, screenId, onResetPairing]);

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

  // Ciclo Picture-in-Picture para Plantilla REPRODUCTOR
  useEffect(() => {
    if (!screen || screen.displayMode !== 'reproductor') return;
    const intervalMin = (screen.livePipIntervalMinutes || 3) * 60 * 1000;
    const durationSec = (screen.livePipDurationSeconds || 15) * 1000;
    const pipTimer = setInterval(() => {
      setIsPipActive(true);
      setTimeout(() => setIsPipActive(false), durationSec);
    }, intervalMin);
    return () => clearInterval(pipTimer);
  }, [screen]);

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

  // Candado de licencia vencida
  const licenseInfo = checkTenantLicense(tenant);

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

  return (
    <main
      className={`relative min-h-screen w-full bg-zinc-950 text-white overflow-hidden select-none flex flex-col justify-between font-sans ${
        isPortrait ? 'max-w-[1080px] mx-auto aspect-[9/16]' : 'aspect-[16/9]'
      }`}
    >
      {/* HEADER SUPERIOR */}
      <header className="relative z-20 flex items-center justify-between px-8 py-4 bg-zinc-900/90 backdrop-blur-md border-b border-zinc-800/80 shadow-lg">
        <div className="flex items-center gap-4">
          {tenant.logoUrl ? (
            <img
              src={tenant.logoUrl}
              alt={tenant.businessName}
              className="w-12 h-12 rounded-xl object-cover border border-zinc-700 shadow"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center font-black text-amber-400 text-xl">
              {tenant.businessName.charAt(0)}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
              {tenant.businessName}
              {isFused ? (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  {fusionRole === 'duo_left' && 'Díptico • Izquierda'}
                  {fusionRole === 'duo_right' && 'Díptico • Derecha'}
                  {fusionRole === 'trio_left' && 'Tríptico • Canal 1'}
                  {fusionRole === 'trio_center' && 'Tríptico • Canal 2 (Centro)'}
                  {fusionRole === 'trio_right' && 'Tríptico • Canal 3'}
                  {fusionRole === 'quad_left' && 'Cuádruple • Canal 1'}
                  {fusionRole === 'quad_center_left' && 'Cuádruple • Canal 2'}
                  {fusionRole === 'quad_center_right' && 'Cuádruple • Canal 3'}
                  {fusionRole === 'quad_right' && 'Cuádruple • Canal 4'}
                </span>
              ) : (
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 font-semibold uppercase">
                  Menú en Vivo
                </span>
              )}
            </h1>
            <p className="text-xs text-zinc-400">
              {screen.screenName} • Precios actualizados al instante
            </p>
          </div>
        </div>

        {/* RELOJ & PANTALLA COMPLETA */}
        <div className="flex items-center gap-6">

          <div className="text-right">
            <span className="text-2xl font-black font-mono tracking-wider text-amber-400">
              {currentTime}
            </span>
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-semibold">
              Servicio Abierto
            </p>
          </div>

          {!isPreview && (
            <button
              onClick={toggleFullscreen}
              className={`p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition ${
                showControls ? 'opacity-90' : 'opacity-0'
              }`}
              title="Pantalla Completa"
            >
              <Maximize2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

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
                      className="group relative flex flex-col justify-between bg-zinc-900/80 rounded-3xl p-4 border border-zinc-800/90 shadow-2xl overflow-hidden transition-all duration-500 transform hover:scale-[1.01]"
                    >
                      <div className="relative w-full h-44 rounded-2xl overflow-hidden mb-3 bg-zinc-800 flex items-center justify-center">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700"
                        />
                        {product.badge && (
                          <span className="absolute top-3 right-3 bg-amber-500 text-zinc-950 text-[10px] font-black uppercase px-2.5 py-1 rounded-full shadow-lg">
                            {product.badge}
                          </span>
                        )}
                        {product.isMonthlyPromo && !product.badge && (
                          <span className="absolute top-3 left-3 bg-rose-600 text-white text-[11px] font-extrabold uppercase px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Promo Especial
                          </span>
                        )}
                      </div>

                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-xl font-extrabold text-white line-clamp-1">{product.name}</h3>
                          <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">{product.description}</p>
                        </div>

                        <div className="flex items-baseline justify-between mt-3 pt-3 border-t border-zinc-800/80">
                          <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-amber-400 font-mono">
                              ${Number(product.price).toFixed(2)}
                            </span>
                            {product.originalPrice && (
                              <span className="text-sm font-semibold text-zinc-500 line-through font-mono">
                                ${Number(product.originalPrice).toFixed(2)}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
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

            {/* PLANTILLA 4: "REPRODUCTOR" (Video Web + Picture-in-Picture) */}
            {screen.displayMode === 'reproductor' && (
              <div className="relative flex-1 w-full h-full bg-black overflow-hidden">
                <div
                  className={`transition-all duration-700 ease-in-out ${
                    isPipActive
                      ? 'absolute top-6 right-6 w-96 h-56 z-20 rounded-2xl shadow-2xl border-2 border-amber-500 overflow-hidden'
                      : 'absolute inset-0 w-full h-full z-10'
                  }`}
                >
                  {screen.liveVideoUrl ? (
                    <iframe
                      src={toYouTubeEmbed(screen.liveVideoUrl)}
                      title="Reproductor en Vivo"
                      className="w-full h-full border-0 pointer-events-none"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-500">
                      <p>Configura la URL de transmisión o YouTube en el panel</p>
                    </div>
                  )}
                </div>

                {isPipActive && (
                  <div className="absolute inset-0 z-10 p-10 flex flex-col justify-center bg-zinc-950/95 backdrop-blur-xl animate-fadeIn">
                    <div className="max-w-2xl">
                      <span className="bg-amber-500 text-zinc-950 font-black px-4 py-1.5 rounded-xl uppercase text-sm tracking-wider">
                        Sugerencia del Chef
                      </span>
                      <h2 className="text-5xl font-black text-white mt-4 leading-tight">
                        {availableProducts[0]?.name || 'Prueba nuestras especialidades'}
                      </h2>
                      <p className="text-zinc-300 text-lg mt-3 leading-relaxed">{availableProducts[0]?.description}</p>
                      <p className="text-6xl font-black text-amber-400 font-mono mt-6">
                        ${Number(availableProducts[0]?.price || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* CINTILLO TICKER (Solo si está habilitado) */}
      {screen.tickerEnabled && (
        <footer className="relative z-20 bg-amber-500 text-zinc-950 font-extrabold text-sm py-1.5 px-4 overflow-hidden whitespace-nowrap shadow-inner flex items-center">
          <span className="animate-marquee inline-block font-sans tracking-wide">
            {screen.tickerText}
          </span>
        </footer>
      )}

      {/* CÓDIGO QR FLOTANTE EN ESQUINA INFERIOR DERECHA (Sin barra completa) */}
      {screen.qrEnabled && (
        <div
          className={`absolute ${
            screen.tickerEnabled ? 'bottom-12' : 'bottom-6'
          } right-6 z-30 bg-zinc-950/85 backdrop-blur-md border border-white/10 rounded-3xl p-3 shadow-2xl flex items-center gap-3 animate-in fade-in zoom-in-95 duration-200 pointer-events-auto`}
        >
          <div className="text-right pl-1">
            <p className="text-[11px] font-black uppercase text-amber-400 tracking-wider flex items-center justify-end gap-1">
              <Smartphone className="w-3.5 h-3.5" /> Menú en Celular
            </p>
            <p className="text-xs font-black text-white leading-tight mt-0.5">Escanea con tu cámara</p>
            <p className="text-[9px] text-zinc-400">Promociones al instante</p>
          </div>
          <div className="p-2 bg-white rounded-2xl shadow-lg shrink-0">
            <QRCodeSVG value={qrUrl} size={76} level="M" />
          </div>
        </div>
      )}
    </main>
  );
}
