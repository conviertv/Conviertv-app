'use client';

import React, { useState, useEffect } from 'react';
import {
  Tenant,
  Screen,
  Product,
  Category,
  PromoBanner,
  MobilePromoConfig,
  DisplayMode,
  ScreenOrientation,
  FusionLayout,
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
  BarChart3,
  UtensilsCrossed,
  ChevronUp,
  ChevronDown,
  Pencil,
  X,
  Copy,
  Unlink,
  Check,
  AlertTriangle,
  MessageCircle,
} from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/lib/theme';
import { MediaUpload } from '@/components/MediaUpload';
import { checkTenantLicense, getRenewalWhatsAppUrl } from '@/lib/license';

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

// Componente de Vista Previa a Escala Proporcional (Smart TV 1080p)
function ScaledTvPreview({
  slug,
  screen,
}: {
  slug: string;
  screen?: Screen | null;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(0.3);
  const [containerHeight, setContainerHeight] = React.useState<number>(340);
  const [refreshKey, setRefreshKey] = React.useState(0);

  const isPortrait = screen?.orientation === 'portrait';
  const baseWidth = isPortrait ? 1080 : 1920;
  const baseHeight = isPortrait ? 1920 : 1080;

  const updateScale = React.useCallback(() => {
    if (containerRef.current) {
      const width = containerRef.current.clientWidth;
      if (width > 0) {
        const calculatedScale = width / baseWidth;
        setScale(calculatedScale);
        setContainerHeight(Math.round(width * (baseHeight / baseWidth)));
      }
    }
  }, [baseWidth, baseHeight]);

  React.useEffect(() => {
    updateScale();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScale) : null;
    if (containerRef.current && ro) {
      ro.observe(containerRef.current);
    }
    window.addEventListener('resize', updateScale);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [updateScale]);

  const previewUrl = `/tv/${slug}?screenId=${screen?.id || ''}&preview=true&v=${refreshKey}`;

  return (
    <div className="space-y-3">
      {/* Contenedor con marco estilo Smart TV delgado */}
      <div className="relative mx-auto rounded-2xl bg-zinc-950 p-2 sm:p-3 shadow-2xl border border-zinc-800">
        {/* Barra superior de la TV simulada */}
        <div className="flex items-center justify-between pb-2 px-1 text-[11px] text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-zinc-200 truncate max-w-[220px]">
              {screen?.screenName || 'Smart TV Principal'}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-mono font-bold">
              {isPortrait ? '1080 × 1920 (Vertical)' : '1920 × 1080 (16:9)'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="text-[10px] text-zinc-400 hover:text-amber-400 transition font-bold"
            title="Recargar vista previa"
          >
            ↻ Actualizar
          </button>
        </div>

        {/* Viewport a escala proporcional */}
        <div
          ref={containerRef}
          className="relative w-full overflow-hidden rounded-xl bg-black border border-zinc-800"
          style={{
            height: containerHeight,
            maxWidth: isPortrait ? '340px' : '100%',
            margin: '0 auto',
          }}
        >
          <div
            style={{
              width: `${baseWidth}px`,
              height: `${baseHeight}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              position: 'absolute',
              top: 0,
              left: 0,
            }}
          >
            <iframe
              key={previewUrl}
              src={previewUrl}
              className="w-full h-full border-0 pointer-events-none"
              title="Vista previa Smart TV a escala"
              loading="lazy"
            />
          </div>

          {/* Bisel de cristal sutil */}
          <div className="absolute inset-0 pointer-events-none rounded-xl ring-1 ring-inset ring-white/10" />
        </div>
      </div>

      {/* Pie con acciones e información */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <p className="text-[11px] text-zinc-400">
          Escalado proporcional al <span className="font-bold text-amber-400 font-mono">{Math.round(scale * 100)}%</span> para mostrar el 100% de la pantalla sin recortes.
        </p>
        <Link
          href={`/tv/${slug}?screenId=${screen?.id || ''}`}
          target="_blank"
          className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-bold transition flex-shrink-0"
        >
          Abrir pantalla en tamaño real <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

// Componente para renombrar pantalla in-line
function InlineRename({
  value,
  onSave,
}: {
  value: string;
  onSave: (name: string) => void;
}) {
  const [editing, setEditing] = React.useState(false);
  const [local, setLocal] = React.useState(value);

  React.useEffect(() => {
    setLocal(value);
  }, [value]);

  const commit = () => {
    const trimmed = local.trim();
    if (trimmed && trimmed !== value) onSave(trimmed);
    else setLocal(value);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        autoFocus
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') { setLocal(value); setEditing(false); }
        }}
        className="text-base font-black text-white bg-transparent border-b-2 border-amber-400 focus:outline-none w-full"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className="flex items-center gap-1.5 group text-left"
      title="Toca para renombrar"
    >
      <span className="text-base font-black text-white">{value}</span>
      <Pencil className="w-3.5 h-3.5 text-zinc-500 opacity-60 group-hover:opacity-100 group-hover:text-amber-400 transition" />
    </button>
  );
}

// Presets fotográficos para catálogo de productos (12 opciones gastronómicas)
const IMAGE_PRESETS = [
  { label: '🌮 Tacos', url: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80' },
  { label: '🍔 Hambur.', url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80' },
  { label: '🍕 Pizza', url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80' },
  { label: '🍹 Bebida', url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80' },
  { label: '🍰 Postre', url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=80' },
  { label: '☕ Café', url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&auto=format&fit=crop&q=80' },
  { label: '🥗 Ensalada', url: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600&auto=format&fit=crop&q=80' },
  { label: '🍜 Pasta', url: 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=600&auto=format&fit=crop&q=80' },
  { label: '🐟 Mariscos', url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&auto=format&fit=crop&q=80' },
  { label: '🥩 Carne', url: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=600&auto=format&fit=crop&q=80' },
  { label: '🌯 Wrap', url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&auto=format&fit=crop&q=80' },
  { label: '🍦 Helado', url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&auto=format&fit=crop&q=80' },
];

export default async function AdminSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <AdminSlugClient slug={slug} />;
}

// ─── Pantalla de PIN ─────────────────────────────────────────────────────────

function PinGate({ slug, onAuthenticated }: { slug: string; onAuthenticated: () => void }) {
  const [pin, setPin] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleDigit = (d: string) => {
    if (pin.length < 6) {
      const next = pin + d;
      setPin(next);
      setError('');
      if (next.length === 6) submitPin(next);
    }
  };

  const handleBackspace = () => setPin((p) => p.slice(0, -1));

  const submitPin = async (value: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, pin: value }),
      });
      if (res.ok) {
        onAuthenticated();
      } else {
        const data = await res.json();
        setError(data.error ?? 'PIN incorrecto');
        setPin('');
      }
    } catch {
      setError('Error de conexión. Intenta de nuevo.');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  const digits = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
      <div className="w-full max-w-xs">
        <div className="flex flex-col items-center mb-8 gap-3">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
            <Lock className="w-8 h-8 text-amber-400" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-black text-white">Panel Admin</h1>
            <p className="text-xs text-zinc-500 mt-1">Ingresa tu PIN de 6 dígitos</p>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-6">
          {/* Indicadores de dígitos */}
          <div className="flex justify-center gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center text-lg font-black transition-all ${
                  i < pin.length
                    ? 'border-amber-500 bg-amber-500/20 text-amber-400'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-600'
                }`}
              >
                {i < pin.length ? '●' : '○'}
              </div>
            ))}
          </div>

          {/* Error */}
          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2 text-center">
              {error}
            </p>
          )}

          {/* Teclado numérico */}
          <div className="grid grid-cols-3 gap-3">
            {digits.map((d, i) => (
              <button
                key={i}
                disabled={loading || d === ''}
                onClick={() => {
                  if (d === '⌫') handleBackspace();
                  else if (d !== '') handleDigit(d);
                }}
                className={`h-14 rounded-2xl font-black text-xl transition active:scale-95 ${
                  d === ''
                    ? 'invisible'
                    : d === '⌫'
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-base'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-white'
                } disabled:opacity-40`}
              >
                {loading && d !== '⌫' && d !== '' ? '' : d}
              </button>
            ))}
          </div>

          {loading && (
            <p className="text-center text-xs text-amber-400 animate-pulse">Verificando...</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Componente principal Admin ───────────────────────────────────────────────

function AdminSlugClient({ slug }: { slug: string }) {
  const [authenticated, setAuthenticated] = React.useState(false);
  const [authChecked, setAuthChecked] = React.useState(false);

  // Verificar sesión existente al cargar (evita mostrar PIN si ya autenticó)
  React.useEffect(() => {
    fetch(`/api/auth/admin?slug=${slug}`, { method: 'HEAD' })
      .then((res) => {
        if (res.ok) setAuthenticated(true);
      })
      .catch(() => {})
      .finally(() => setAuthChecked(true));
  }, [slug]);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!authenticated) {
    return <PinGate slug={slug} onAuthenticated={() => setAuthenticated(true)} />;
  }

  return <AdminDashboard slug={slug} />;
}

// ─── Dashboard real (solo se monta cuando está autenticado) ──────────────────

function AdminDashboard({ slug }: { slug: string }) {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [activeTenantId, setActiveTenantId] = useState<string>('');
  const [screens, setScreens] = useState<Screen[]>([]);
  const [selectedScreenId, setSelectedScreenId] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [mobilePromo, setMobilePromo] = useState<MobilePromoConfig | null>(null);

  // Métricas — historial de escaneos QR por día
  const [dailyQrScans, setDailyQrScans] = useState<{ date: string; count: number }[]>([]);

  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'screens' | 'banners' | 'mobile' | 'stats'>('products');

  // Filtros de productos
  const [productSearch, setProductSearch] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');

  // Modal de Producto (Crear / Editar)
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<{ id: string; name: string } | null>(null);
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

  // Modal de Categoría (crear/editar)
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catForm, setCatForm] = useState({
    name: '',
    timeStart: '',
    timeEnd: '',
    isActive: true,
  });
  // Confirmación de eliminación de categoría
  const [categoryToDelete, setCategoryToDelete] = useState<{ id: string; name: string } | null>(null);
  // Modal de Turno (solo horario para categoría existente)
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [schedulingCategory, setSchedulingCategory] = useState<Category | null>(null);
  const [scheduleForm, setScheduleForm] = useState({ timeStart: '', timeEnd: '', allDay: false });

  // Estado para nuevo banner
  const [bannerTitle, setBannerTitle] = useState('');
  const [newBannerUrl, setNewBannerUrl] = useState('');
  const [bannerOrientation, setBannerOrientation] = useState<ScreenOrientation>('landscape');
  const [bannerError, setBannerError] = useState('');

  // Preview TV en vivo
  const [showTvPreview, setShowTvPreview] = useState(false);

  // Modal para eliminar pantalla
  const [screenToDelete, setScreenToDelete] = useState<Screen | null>(null);

  // Mensaje temporal de éxito
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Estados para Fusión de Pantallas (Videowall / Díptico / Tríptico)
  const [fusionModalOpen, setFusionModalOpen] = useState(false);
  const [fusionSimulatorOpen, setFusionSimulatorOpen] = useState(false);
  const [selectedScreensToFuse, setSelectedScreensToFuse] = useState<string[]>([]);
  const [selectedFusionLayout, setSelectedFusionLayout] = useState<FusionLayout>('complementary');

  const triggerFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  // Onboarding: se muestra cuando el tenant no tiene productos O no tiene pantallas.
  // Se oculta al cerrar manualmente (sessionStorage para no volver a molestar en la misma sesión).
  const [showOnboarding, setShowOnboarding] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async () => {
    if (!slug) return;
    try {
      // First get tenant by slug
      const tenantRes = await fetch(`/api/tenants?slug=${slug}`);
      if (!tenantRes.ok) {
        if (tenantRes.status === 404) {
          setErrorMsg(`No se encontró el negocio "${slug}". Si la base de datos es nueva, visita /api/db/init para cargar los datos de demostración.`);
        } else {
          const errData = await tenantRes.json().catch(() => ({}));
          setErrorMsg(errData.error || `Error del servidor (${tenantRes.status}). Verifica la conexión a la base de datos.`);
        }
        return;
      }
      const t: Tenant = await tenantRes.json();
      setTenants([t]);
      setActiveTenantId(t.id);
      setErrorMsg(null);

      const [scRes, prodRes, catRes, banRes, promoRes] = await Promise.all([
        fetch(`/api/screens?tenantId=${t.id}`),
        fetch(`/api/products?tenantId=${t.id}`),
        fetch(`/api/categories?tenantId=${t.id}`),
        fetch(`/api/banners?tenantId=${t.id}`),
        fetch(`/api/mobile-promo/${t.id}`),
      ]);

      if (scRes.ok) {
        const scList = await scRes.json();
        setScreens(scList);
        if (scList.length > 0) {
          setSelectedScreenId((prev) => (scList.some((s: Screen) => s.id === prev) ? prev : scList[0].id));
        }
      }
      if (prodRes.ok) setProducts(await prodRes.json());
      if (catRes.ok) setCategories(await catRes.json());
      if (banRes.ok) setBanners(await banRes.json());
      if (promoRes.ok) setMobilePromo(await promoRes.json());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Error cargando datos admin:', err);
      setErrorMsg(`No se pudo conectar con el servidor: ${msg}`);
    }
  };

  useEffect(() => {
    loadData();
  }, [slug]);

  // Carga el historial de QR solo cuando el usuario abre la pestaña de métricas
  useEffect(() => {
    if (activeTab !== 'stats') return;
    const t = tenants.find((x) => x.id === activeTenantId);
    if (!t) return;
    fetch(`/api/qr-scan/${t.id}/history?days=30`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setDailyQrScans(data);
      })
      .catch(() => {/* tabla puede no existir aún si no se corrió la migración */});
  }, [activeTab, activeTenantId]);

  // Muestra el onboarding cuando el tenant no tiene productos o no tiene pantallas emparejadas,
  // a menos que el usuario ya lo haya descartado en esta sesión.
  useEffect(() => {
    if (!activeTenantId) return;
    const dismissed = sessionStorage.getItem(`onboarding-dismissed-${activeTenantId}`);
    if (dismissed) return;
    const noProducts = products.length === 0;
    const noPaired  = screens.every((s) => !s.isPaired);
    if (noProducts || noPaired) setShowOnboarding(true);
  }, [activeTenantId, products.length, screens.length]);

  const currentTenant = tenants.find((t) => t.id === activeTenantId);
  const currentScreen = screens.find((s) => s.id === selectedScreenId) || screens[0];

  // Candado de licencia vencida
  const licenseInfo = currentTenant ? checkTenantLicense(currentTenant) : null;
  const isLicenseExpired = licenseInfo?.isExpired ?? false;

  const checkLicenseGuard = (): boolean => {
    if (isLicenseExpired && currentTenant) {
      alert(
        `La suscripción para "${currentTenant.businessName}" ha vencido.\n\nPara realizar cambios y reactivar tus pantallas, renueva tu membresía anual con ConvierTV.`
      );
      return false;
    }
    return true;
  };

  // Manejadores de Producto
  const handleOpenProductModal = (product?: Product) => {
    if (!checkLicenseGuard()) return;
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

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkLicenseGuard()) return;
    if (!currentTenant) return;
    const priceNum = parseFloat(prodForm.price);
    if (!prodForm.name || isNaN(priceNum)) {
      alert('Por favor indica un nombre y un precio válido.');
      return;
    }
    const origPriceNum = prodForm.originalPrice ? parseFloat(prodForm.originalPrice) : undefined;

    if (editingProduct) {
      await fetch(`/api/products/${editingProduct.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: prodForm.name.trim(),
          categoryId: prodForm.categoryId,
          price: priceNum,
          originalPrice: origPriceNum,
          badge: prodForm.badge.trim() || undefined,
          imageUrl: prodForm.imageUrl.trim(),
          description: prodForm.description.trim(),
          isAvailable: prodForm.isAvailable,
          isFeatured: prodForm.isFeatured,
          isMonthlyPromo: prodForm.isMonthlyPromo,
        }),
      });
      triggerFeedback('Platillo actualizado correctamente');
    } else {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: currentTenant.id,
          categoryId: prodForm.categoryId || categories[0]?.id,
          name: prodForm.name.trim(),
          description: prodForm.description.trim(),
          price: priceNum,
          originalPrice: origPriceNum,
          badge: prodForm.badge.trim() || undefined,
          imageUrl: prodForm.imageUrl.trim(),
          isAvailable: prodForm.isAvailable,
          isFeatured: prodForm.isFeatured,
          isMonthlyPromo: prodForm.isMonthlyPromo,
          sortOrder: products.length + 1,
        }),
      });
      triggerFeedback('Platillo agregado al catálogo');
    }
    await loadData();
    setProductModalOpen(false);
  };

  const handleDeleteProduct = async (productId: string, name: string) => {
    if (!checkLicenseGuard()) return;
    await fetch(`/api/products/${productId}`, { method: 'DELETE' });
    await loadData();
    setProductToDelete(null);
    triggerFeedback(`"${name}" eliminado del menú`);
  };

  const handleToggleAvailable = async (productId: string) => {
    if (!checkLicenseGuard()) return;
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    await fetch(`/api/products/${productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !prod.isAvailable }),
    });
    await loadData();
  };

  // Manejadores de Categorías
  const handleOpenCategoryModal = (category?: Category) => {
    if (!checkLicenseGuard()) return;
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

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkLicenseGuard()) return;
    if (!currentTenant || !catForm.name.trim()) return;
    if (editingCategory) {
      await fetch(`/api/categories/${editingCategory.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: catForm.name.trim(), timeStart: catForm.timeStart || undefined, timeEnd: catForm.timeEnd || undefined, isActive: catForm.isActive }),
      });
      triggerFeedback('Categoría actualizada');
    } else {
      await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId: currentTenant.id, name: catForm.name.trim(), timeStart: catForm.timeStart || undefined, timeEnd: catForm.timeEnd || undefined, sortOrder: categories.length + 1 }),
      });
      triggerFeedback('Nueva categoría creada');
    }
    await loadData();
    setCategoryModalOpen(false);
  };

  const handleDeleteCategory = (categoryId: string, name: string) => {
    if (!checkLicenseGuard()) return;
    setCategoryToDelete({ id: categoryId, name });
  };

  const confirmDeleteCategory = async () => {
    if (!checkLicenseGuard()) return;
    if (!categoryToDelete) return;
    await fetch(`/api/categories/${categoryToDelete.id}`, { method: 'DELETE' });
    await loadData();
    triggerFeedback('Categoría eliminada');
    setCategoryToDelete(null);
  };

  // Manejador de Turno (solo programar horario en categoría existente)
  const handleOpenScheduleModal = (category: Category) => {
    if (!checkLicenseGuard()) return;
    setSchedulingCategory(category);
    const allDay = !category.timeStart && !category.timeEnd;
    setScheduleForm({
      timeStart: category.timeStart || '',
      timeEnd: category.timeEnd || '',
      allDay,
    });
    setScheduleModalOpen(true);
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkLicenseGuard()) return;
    if (!schedulingCategory) return;
    await fetch(`/api/categories/${schedulingCategory.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timeStart: scheduleForm.allDay ? undefined : scheduleForm.timeStart || undefined,
        timeEnd: scheduleForm.allDay ? undefined : scheduleForm.timeEnd || undefined,
      }),
    });
    await loadData();
    triggerFeedback('Horario de turno actualizado');
    setScheduleModalOpen(false);
  };

  // Reordenar Productos (arriba/abajo)
  const handleMoveProduct = async (productId: string, direction: 'up' | 'down') => {
    const idx = products.findIndex((p) => p.id === productId);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= products.length) return;
    const a = products[idx];
    const b = products[targetIdx];
    await Promise.all([
      fetch(`/api/products/${a.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sortOrder: b.sortOrder }) }),
      fetch(`/api/products/${b.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sortOrder: a.sortOrder }) }),
    ]);
    await loadData();
  };

  // Reordenar Categorías (arriba/abajo)
  const handleMoveCategory = async (categoryId: string, direction: 'up' | 'down') => {
    const idx = categories.findIndex((c) => c.id === categoryId);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const a = categories[idx];
    const b = categories[targetIdx];
    await Promise.all([
      fetch(`/api/categories/${a.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sortOrder: b.sortOrder }) }),
      fetch(`/api/categories/${b.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sortOrder: a.sortOrder }) }),
    ]);
    await loadData();
  };

  // Renombrar pantalla
  const handleRenameScreen = async (screenId: string, newName: string) => {
    if (!checkLicenseGuard()) return;
    await fetch(`/api/screens/${screenId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ screenName: newName }),
    });
    await loadData();
    triggerFeedback('Pantalla renombrada');
  };

  // Estado para feedback de copiado de código
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    triggerFeedback(`Código ${code} copiado`);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  // Desemparejar pantalla
  const handleUnpairScreen = async (screenId: string) => {
    if (!checkLicenseGuard()) return;
    if (!confirm('¿Desvincular esta pantalla? La TV volverá a solicitar el código para mostrar contenido.')) return;
    try {
      const res = await fetch(`/api/screens/${screenId}/unpair?slug=${slug}`, { method: 'DELETE' });
      if (res.ok) {
        await loadData();
        triggerFeedback('Pantalla desvinculada');
      } else {
        const data = await res.json();
        alert(data.error || 'No se pudo desvincular la pantalla');
      }
    } catch {
      alert('Error de conexión al desvincular');
    }
  };

  // Eliminar pantalla confirmada
  const confirmDeleteScreen = async () => {
    if (!checkLicenseGuard()) return;
    if (!screenToDelete) return;
    await fetch(`/api/screens/${screenToDelete.id}`, { method: 'DELETE' });
    await loadData();
    setScreenToDelete(null);
    triggerFeedback('Pantalla eliminada');
  };

  // Manejadores de Fusión Multipantalla
  const activeFusionGroup = screens.find((s) => s.fusionGroupId)?.fusionGroupId;
  const fusedScreens = screens.filter((s) => s.fusionGroupId === activeFusionGroup);

  const handleOpenFusionModal = () => {
    if (!checkLicenseGuard()) return;
    setSelectedScreensToFuse(screens.slice(0, 3).map((s) => s.id));
    setFusionModalOpen(true);
  };

  const handleApplyFusion = async () => {
    if (!checkLicenseGuard()) return;
    if (!currentTenant || selectedScreensToFuse.length < 2) return;
    try {
      const res = await fetch('/api/screens/fusion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'fuse',
          tenantId: currentTenant.id,
          screenIds: selectedScreensToFuse,
          layout: selectedFusionLayout,
        }),
      });
      if (res.ok) {
        await loadData();
        setFusionModalOpen(false);
        triggerFeedback(`¡${selectedScreensToFuse.length} pantallas fusionadas exitosamente!`);
      } else {
        const data = await res.json();
        alert(data.error || 'No se pudo fusionar pantallas');
      }
    } catch {
      alert('Error de conexión al fusionar pantallas');
    }
  };

  const handleDissolveFusion = async (groupId: string) => {
    if (!checkLicenseGuard()) return;
    if (!currentTenant) return;
    if (!confirm('¿Separar pantallas fusionadas? Volverán a funcionar de manera independiente con sus configuraciones individuales.')) return;
    try {
      const res = await fetch('/api/screens/fusion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'dissolve',
          tenantId: currentTenant.id,
          fusionGroupId: groupId,
        }),
      });
      if (res.ok) {
        await loadData();
        triggerFeedback('Fusión disuelta — Pantallas ahora independientes');
      } else {
        const data = await res.json();
        alert(data.error || 'Error al disolver fusión');
      }
    } catch {
      alert('Error de conexión al disolver fusión');
    }
  };

  // Reordenar Banners (arriba/abajo)
  const handleMoveBanner = async (bannerId: string, direction: 'up' | 'down') => {
    if (!checkLicenseGuard()) return;
    const idx = banners.findIndex((b) => b.id === bannerId);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= banners.length) return;
    const a = banners[idx];
    const b = banners[targetIdx];
    await Promise.all([
      fetch(`/api/banners/${a.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sortOrder: b.sortOrder }) }),
      fetch(`/api/banners/${b.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sortOrder: a.sortOrder }) }),
    ]);
    await loadData();
  };

  // Manejadores de TV
  const handleUpdateCurrentScreen = async (fields: Partial<Screen>) => {
    if (!checkLicenseGuard()) return;
    if (!currentScreen) return;
    await fetch(`/api/screens/${currentScreen.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    await loadData();
    triggerFeedback('Configuración de TV sincronizada');
  };

  const handleChangeDisplayMode = async (mode: DisplayMode) => {
    if (!checkLicenseGuard()) return;
    if (!currentScreen) return;
    if ((mode === 'cadena' || mode === 'reproductor') && !currentTenant?.isPremiumEnabled) {
      alert('Esta plantilla requiere el Módulo Premium Franquicia.');
      return;
    }
    await fetch(`/api/screens/${currentScreen.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayMode: mode }),
    });
    await loadData();
    triggerFeedback(`Plantilla cambiada a ${mode.toUpperCase()}`);
  };

  // Manejadores de Banners
  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkLicenseGuard()) return;
    setBannerError('');
    if (!currentTenant || !newBannerUrl.trim()) return;
    const res = await fetch('/api/banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tenantId: currentTenant.id,
        imageUrl: newBannerUrl.trim(),
        orientation: bannerOrientation,
        title: bannerTitle.trim() || undefined,
        isActive: true,
        sortOrder: banners.length + 1,
      }),
    });
    if (!res.ok) {
      const err = await res.json();
      setBannerError(err.error || `Límite alcanzado (${currentTenant.maxBanners} banners)`);
    } else {
      setNewBannerUrl('');
      setBannerTitle('');
      await loadData();
      triggerFeedback('¡Banner agregado correctamente!');
    }
  };

  const handleDeleteBanner = async (bannerId: string) => {
    if (!checkLicenseGuard()) return;
    if (confirm('¿Eliminar este banner publicitario?')) {
      await fetch(`/api/banners/${bannerId}`, { method: 'DELETE' });
      await loadData();
      triggerFeedback('Banner eliminado');
    }
  };

  const handleToggleBanner = async (bannerId: string) => {
    if (!checkLicenseGuard()) return;
    const b = banners.find((b) => b.id === bannerId);
    if (!b) return;
    await fetch(`/api/banners/${bannerId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !b.isActive }),
    });
    await loadData();
  };

  // Manejador Promo Móvil
  const handleSaveMobilePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkLicenseGuard()) return;
    if (!mobilePromo || !currentTenant) return;
    await fetch(`/api/mobile-promo/${currentTenant.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mobilePromo),
    });
    await loadData();
    triggerFeedback('Popup del menú móvil guardado');
  };

  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCatFilter === 'all' || p.categoryId === selectedCatFilter;
    const matchesSearch =
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.description.toLowerCase().includes(productSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 bg-amber-500/10 rounded-full border border-amber-500/30 mb-4">
          <StoreIcon className="w-12 h-12 text-amber-500" />
        </div>
        <h1 className="text-2xl font-bold">No se pudo cargar el panel</h1>
        <p className="text-zinc-400 mt-2 max-w-md text-sm leading-relaxed">
          {errorMsg}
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

  if (!currentTenant) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6 text-center">
        <p className="text-zinc-400">Cargando panel de administración para <span className="text-amber-400 font-mono">{slug}</span>...</p>
      </div>
    );
  }


  return (
    <div className="admin-theme min-h-screen bg-[#0e1015] text-zinc-100 font-sans pb-32 selection:bg-amber-500 selection:text-zinc-950 transition-colors duration-200">
      {/* MENSAJE FLOTANTE DE FEEDBACK */}
      {feedbackMsg && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-500 text-zinc-950 px-4 py-2 rounded-2xl font-black text-xs shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" /> {feedbackMsg}
        </div>
      )}

      {/* HEADER SUPERIOR */}
      <header className="sticky top-0 z-30 bg-[#14161f]/95 backdrop-blur-xl border-b border-white/[0.08] px-4 py-3 shadow-md flex items-center justify-between transition-colors duration-200">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-500 flex-shrink-0">
            <StoreIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-black text-white leading-tight truncate">
              {currentTenant.businessName}
            </h1>
            <p className="text-[11px] text-zinc-400 font-mono truncate">
              Licencia: <span className="text-amber-400 font-bold">{currentTenant.licenseKey}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <ThemeToggle variant="pill" size="md" />

          <Link
            href={`/m/${currentTenant.slug}`}
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs border border-zinc-700 transition"
          >
            <Smartphone className="w-3.5 h-3.5 text-amber-400" /> <span className="hidden sm:inline">Ver Menú QR</span>
          </Link>
          <Link
            href={`/tv/${currentTenant.slug}`}
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow-md transition"
          >
            <Tv className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Abrir TV</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </header>

      {/* ── BANNER DE LICENCIA VENCIDA ────────────────────────────────────── */}
      {isLicenseExpired && currentTenant && (
        <div className="bg-gradient-to-r from-rose-600 via-rose-700 to-amber-700 text-white px-4 py-3 border-b border-rose-400/30 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3 text-xs sm:text-sm font-bold">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-white animate-pulse" />
            </div>
            <div>
              <p className="font-black text-white flex items-center gap-2">
                <span>Suscripción ConvierTV Vencida ({licenseInfo?.humanStatus})</span>
              </p>
              <p className="text-[11px] text-white/80 font-normal">
                Tus Smart TVs están en pausa y la edición está bloqueada. Renueva tu membresía anual para reactivar la transmisión.
              </p>
            </div>
          </div>
          <a
            href={getRenewalWhatsAppUrl(currentTenant.businessName, currentTenant.licenseKey)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-white hover:bg-amber-100 text-zinc-950 text-xs font-black transition shrink-0 flex items-center gap-1.5 shadow"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" /> Renovar por WhatsApp ($1,500 MXN)
          </a>
        </div>
      )}

      {/* ── ONBOARDING ─────────────────────────────────────────────────────── */}
      {/* Se muestra solo si el tenant es nuevo (sin productos o sin TV emparejada) */}
      {showOnboarding && currentTenant && (() => {
        const hasCategories = categories.length > 0;
        const hasProducts   = products.length > 0;
        const hasPaired     = screens.some((s) => s.isPaired);

        const steps: {
          num: number;
          done: boolean;
          label: string;
          desc: string;
          action?: () => void;
          actionLabel?: string;
          tab?: 'categories' | 'screens';
        }[] = [
          {
            num: 1,
            done: hasCategories,
            label: 'Crea tu primera categoría',
            desc: 'Agrupa tus productos (ej. Desayunos, Bebidas, Postres). Sin categoría no puedes agregar productos.',
            action: () => { setActiveTab('categories'); },
            actionLabel: 'Ir a Categorías →',
          },
          {
            num: 2,
            done: hasProducts,
            label: 'Agrega tu primer producto',
            desc: 'Nombre, precio e imagen. Aparecerá de inmediato en tu menú QR y en la pantalla de TV.',
            action: hasCategories ? () => { handleOpenProductModal(); } : undefined,
            actionLabel: 'Agregar producto →',
          },
          {
            num: 3,
            done: hasPaired,
            label: 'Empareja tu primera Smart TV',
            desc: 'Abre el navegador de tu TV en la URL que verás en la pestaña Pantallas y escribe el código de emparejamiento.',
            action: () => { setActiveTab('screens'); },
            actionLabel: 'Ir a Pantallas →',
          },
        ];

        const completedCount = steps.filter((s) => s.done).length;
        const allDone = completedCount === steps.length;

        const handleDismiss = () => {
          sessionStorage.setItem(`onboarding-dismissed-${currentTenant.id}`, '1');
          setShowOnboarding(false);
        };

        return (
          <div className="bg-gradient-to-r from-amber-500/10 to-amber-600/5 border-b border-amber-500/20 px-4 py-4">
            <div className="max-w-2xl mx-auto">
              {/* Encabezado */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-xs font-black text-amber-400 uppercase tracking-widest mb-0.5">
                    {allDone ? '¡Todo listo! 🎉' : `Primeros pasos — ${completedCount} de ${steps.length} completados`}
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    {allDone
                      ? 'Tu sistema ya está operativo. Esta guía desaparecerá la próxima vez que entres.'
                      : 'Sigue estos pasos para dejar tu sistema funcionando en minutos.'}
                  </p>
                </div>
                <button
                  onClick={handleDismiss}
                  className="ml-3 p-1 rounded-lg text-zinc-500 hover:text-zinc-300 transition flex-shrink-0"
                  title="Cerrar guía"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Barra de progreso */}
              <div className="h-1 w-full rounded-full bg-white/[0.06] mb-3 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-500"
                  style={{ width: `${(completedCount / steps.length) * 100}%` }}
                />
              </div>

              {/* Pasos */}
              <div className="space-y-2">
                {steps.map((step) => (
                  <div
                    key={step.num}
                    className={`flex items-start gap-3 p-3 rounded-2xl border transition ${
                      step.done
                        ? 'bg-emerald-500/5 border-emerald-500/20'
                        : 'bg-white/[0.03] border-white/[0.06]'
                    }`}
                  >
                    {/* Indicador */}
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5 ${
                      step.done
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {step.done ? '✓' : step.num}
                    </div>

                    {/* Texto */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-black ${step.done ? 'text-zinc-400 line-through' : 'text-white'}`}>
                        {step.label}
                      </p>
                      {!step.done && (
                        <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">{step.desc}</p>
                      )}
                    </div>

                    {/* Botón de acción */}
                    {!step.done && step.action && (
                      <button
                        onClick={step.action}
                        className="shrink-0 px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-[10px] font-black transition active:scale-95 whitespace-nowrap"
                      >
                        {step.actionLabel}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* CONTENIDO PRINCIPAL */}
      <main className="p-4 max-w-2xl mx-auto space-y-6 mt-2">
        {/* ============================================================== */}
        {/* PESTAÑA 1: PRODUCTOS / PLATILLOS                               */}
        {/* ============================================================== */}

        {activeTab === 'products' && (
          <div className="space-y-5">
            {/* HEADER */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">Platillos & Categorías</h2>
                <p className="text-xs text-zinc-400">Gestiona tu menú y organiza por categorías</p>
              </div>
              <button
                onClick={() => handleOpenProductModal()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg transition"
              >
                <Plus className="w-4 h-4" /> Nuevo Platillo
              </button>
            </div>

            {/* SECCIÓN: CATEGORÍAS */}
            <div className="p-4 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-black text-white">Categorías</h3>
                  <span className="text-[11px] text-zinc-400 bg-white/[0.06] px-2 py-0.5 rounded-lg border border-white/[0.06]">
                    {categories.length} categorías
                  </span>
                </div>
                <button
                  onClick={() => handleOpenCategoryModal()}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/[0.08] hover:bg-amber-500/20 text-zinc-300 hover:text-amber-400 text-[11px] font-bold border border-white/[0.06] hover:border-amber-500/30 transition"
                >
                  <Plus className="w-3 h-3" /> Nueva Categoría
                </button>
              </div>

              {categories.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-xs text-zinc-500">Sin categorías. Crea una para organizar tu menú.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {categories.map((cat, idx) => {
                    const count = products.filter((p) => p.categoryId === cat.id).length;
                    return (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between p-2.5 rounded-2xl bg-[#12141c] border border-white/[0.06] hover:border-white/[0.12] transition group"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="flex flex-col gap-0.5 opacity-40 group-hover:opacity-100 transition">
                            <button
                              type="button"
                              onClick={() => handleMoveCategory(cat.id, 'up')}
                              disabled={idx === 0}
                              className="p-0.5 rounded hover:bg-white/[0.1] text-zinc-400 hover:text-white disabled:opacity-20 transition"
                              title="Subir orden"
                            >
                              <ChevronUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveCategory(cat.id, 'down')}
                              disabled={idx === categories.length - 1}
                              className="p-0.5 rounded hover:bg-white/[0.1] text-zinc-400 hover:text-white disabled:opacity-20 transition"
                              title="Bajar orden"
                            >
                              <ChevronDown className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="w-7 h-7 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center flex-shrink-0">
                            <Tag className="w-3.5 h-3.5 text-amber-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white">{cat.name}</p>
                            <p className="text-[11px] text-zinc-500">{count} platillos</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => handleOpenCategoryModal(cat)}
                            className="p-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white border border-white/[0.06] transition"
                            title="Editar categoría"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat.id, cat.name)}
                            className="p-1.5 rounded-xl bg-white/[0.06] hover:bg-rose-500/20 text-zinc-500 hover:text-rose-400 border border-white/[0.06] hover:border-rose-500/30 transition"
                            title="Eliminar categoría"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* BUSCADOR Y FILTRO DE CATEGORÍAS */}
            <div className="space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Buscar platillo o ingrediente..."
                  className="w-full bg-[#14161f] border border-white/[0.08] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30 shadow-inner"
                />
              </div>

              {/* Categorías pill-filter */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button
                  onClick={() => setSelectedCatFilter('all')}
                  className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap transition ${
                    selectedCatFilter === 'all'
                      ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                      : 'bg-[#181a24] text-zinc-400 hover:text-white border border-white/[0.08]'
                  }`}
                >
                  Todos ({products.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCatFilter(cat.id)}
                    className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap transition ${
                      selectedCatFilter === cat.id
                        ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                        : 'bg-[#181a24] text-zinc-400 hover:text-white border border-white/[0.08]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* LISTA DE PRODUCTOS */}
            <div className="space-y-3">
              {filteredProducts.map((product, idx) => (
                <div
                  key={product.id}
                  className={`p-3.5 rounded-3xl border transition flex items-center gap-3 group ${
                    product.isAvailable
                      ? 'bg-[#181a24] border-white/[0.08] shadow-sm hover:border-white/[0.16]'
                      : 'bg-[#181a24]/50 border-white/[0.04] opacity-60'
                  }`}
                >
                  {/* Botones de reordenar */}
                  <div className="flex flex-col gap-0.5 opacity-40 group-hover:opacity-100 transition flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMoveProduct(product.id, 'up')}
                      disabled={idx === 0}
                      className="p-0.5 rounded hover:bg-white/[0.1] text-zinc-400 hover:text-white disabled:opacity-20 transition"
                      title="Subir posición"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveProduct(product.id, 'down')}
                      disabled={idx === filteredProducts.length - 1}
                      className="p-0.5 rounded hover:bg-white/[0.1] text-zinc-400 hover:text-white disabled:opacity-20 transition"
                      title="Bajar posición"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-16 h-16 rounded-2xl object-cover bg-[#14161f] flex-shrink-0 shadow-sm"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-black text-white truncate">{product.name}</h3>
                      {product.badge && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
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
                    <button
                      onClick={() => handleToggleAvailable(product.id)}
                      className={`px-3 py-1.5 rounded-2xl text-xs font-black flex items-center gap-1.5 transition ${
                        product.isAvailable
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                          : 'bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25'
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

                    <button
                      onClick={() => handleOpenProductModal(product)}
                      className="p-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white border border-white/[0.06] transition"
                      title="Editar platillo"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setProductToDelete({ id: product.id, name: product.name })}
                      className="p-2.5 rounded-2xl bg-white/[0.06] hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 border border-white/[0.06] hover:border-rose-500/30 transition"
                      title="Eliminar platillo"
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
            <div>
              <h2 className="text-lg font-black text-white">Turnos (Dayparting)</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Programa en qué horario se muestra cada categoría en tus Smart TVs.
                <br />
                Para crear o eliminar categorías ve a la pestaña <strong className="text-amber-400">Platillos</strong>.
              </p>
            </div>

            {categories.length === 0 ? (
              <div className="text-center py-16 bg-[#181a24] rounded-3xl border border-white/[0.08]">
                <Clock className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
                <p className="text-sm font-bold text-zinc-400">Sin categorías disponibles</p>
                <p className="text-xs text-zinc-500 mt-1">Crea categorías en la pestaña Platillos primero.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {categories.map((category, idx) => {
                  const count = products.filter((p) => p.categoryId === category.id).length;
                  const hasSchedule = category.timeStart && category.timeEnd;
                  return (
                    <div
                      key={category.id}
                      className="p-4 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col gap-0.5 opacity-40 hover:opacity-100 transition">
                            <button
                              type="button"
                              onClick={() => handleMoveCategory(category.id, 'up')}
                              disabled={idx === 0}
                              className="p-0.5 rounded hover:bg-white/[0.1] text-zinc-400 hover:text-white disabled:opacity-20 transition"
                              title="Subir"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveCategory(category.id, 'down')}
                              disabled={idx === categories.length - 1}
                              className="p-0.5 rounded hover:bg-white/[0.1] text-zinc-400 hover:text-white disabled:opacity-20 transition"
                              title="Bajar"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-black text-white">{category.name}</h3>
                              <span className="text-[11px] text-zinc-300 bg-white/[0.08] px-2.5 py-0.5 rounded-lg border border-white/[0.06]">
                                {count} platillos
                              </span>
                            </div>
                            {hasSchedule ? (
                              <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{category.timeStart} — {category.timeEnd}</span>
                                <span className="text-[10px] font-medium text-amber-400/70 ml-1">programado</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Visible todo el día</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleOpenScheduleModal(category)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/[0.08] hover:bg-amber-500/20 text-zinc-300 hover:text-amber-400 text-xs font-bold border border-white/[0.08] hover:border-amber-500/30 transition flex-shrink-0 active:scale-95"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          {hasSchedule ? 'Editar turno' : 'Programar'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Nota informativa sobre dayparting */}
            <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-[11px] text-blue-300 leading-relaxed">
                <strong>Dayparting:</strong> Las categorías con horario solo se muestran en tu Smart TV durante ese rango. Categorías sin horario están visibles todo el día.
              </p>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA 3: CONTROL DE SMART TVS (PANTALLAS)                    */}
        {/* ============================================================== */}
        {activeTab === 'screens' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">Gestión de Smart TVs</h2>
                <p className="text-xs text-zinc-400">Administra de manera independiente o fusiona 2 o hasta 3 pantallas.</p>
              </div>
              {screens.length >= 2 && !activeFusionGroup && (
                <button
                  type="button"
                  onClick={handleOpenFusionModal}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition active:scale-95"
                >
                  <Layers className="w-4 h-4" /> Fusionar Pantallas
                </button>
              )}
            </div>

            {/* CARD DE FUSIÓN MULTIPANTALLA ACTIVA */}
            {activeFusionGroup && (
              <div className="p-4 rounded-3xl bg-gradient-to-br from-amber-500/15 via-[#181a24] to-zinc-900 border border-amber-500/30 shadow-xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex-shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-black text-white">
                          Fusión Multipantalla Activa ({fusedScreens.length} TVs)
                        </h3>
                        <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-md bg-amber-500 text-zinc-950 shadow">
                          {fusedScreens[0]?.fusionLayout === 'panoramic' ? 'Panorámico (Videowall)' : 'Tríptico Sincronizado'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                        {fusedScreens[0]?.fusionLayout === 'panoramic'
                          ? 'Un solo lienzo ultrawide continuo a lo largo de tus pantallas.'
                          : 'Sincronización complementaria: Menú principal + Video/Streaming + Postres, Promos y QR.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => setFusionSimulatorOpen(true)}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-200 text-xs font-bold border border-white/[0.08] transition flex items-center gap-1.5 active:scale-95"
                    >
                      <Monitor className="w-3.5 h-3.5 text-amber-400" /> Simular
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDissolveFusion(activeFusionGroup)}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-xs font-bold border border-rose-500/30 transition flex items-center gap-1.5 active:scale-95"
                    >
                      <Unlink className="w-3.5 h-3.5" /> Separar
                    </button>
                  </div>
                </div>

                {/* Visualización de las pantallas conectadas */}
                <div className={`grid gap-2 pt-1 ${fusedScreens.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                  {fusedScreens.map((fs) => (
                    <div
                      key={fs.id}
                      className="p-2.5 rounded-2xl bg-black/40 border border-amber-500/20 text-center space-y-0.5"
                    >
                      <span className="text-[9px] font-black uppercase tracking-wider text-amber-400 block truncate">
                        {fs.fusionRole === 'duo_left' && 'Izquierda (Menú)'}
                        {fs.fusionRole === 'duo_right' && 'Derecha (Promos & QR)'}
                        {fs.fusionRole === 'trio_left' && 'Canal 1 (Menú)'}
                        {fs.fusionRole === 'trio_center' && 'Canal 2 (Video/Spot)'}
                        {fs.fusionRole === 'trio_right' && 'Canal 3 (Promos & QR)'}
                      </span>
                      <p className="text-xs font-bold text-white truncate">{fs.screenName}</p>
                      <span className="text-[10px] font-mono text-zinc-400">{fs.pairingCode}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* GRID DE 4 SLOTS (3 pantallas + 1 tarjeta promo) */}
            <div className="grid grid-cols-2 gap-3">
              {/* SLOTS 1-3: Pantallas reales o por habilitar */}
              {[0, 1, 2].map((slotIndex) => {
                const sc = screens[slotIndex];
                const slotNames = ['Mostrador', 'Terraza / Bar', 'Comedor / Entrada'];
                if (sc) {
                  // Pantalla existente
                  const isSelected = currentScreen ? sc.id === currentScreen.id : false;
                  return (
                    <button
                      key={sc.id}
                      onClick={() => setSelectedScreenId(sc.id)}
                      className={`p-3.5 rounded-3xl text-left border transition ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500/40 shadow-md'
                          : 'bg-[#181a24] border-white/[0.08] hover:border-white/[0.18]'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${isSelected ? 'bg-amber-500/30' : 'bg-white/[0.08]'}`}>
                          <Tv className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-400' : 'text-zinc-400'}`} />
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-wider ${isSelected ? 'text-amber-400' : 'text-zinc-400'}`}>
                          TV {slotIndex + 1}
                        </span>
                        {isSelected && <span className="ml-auto text-[9px] font-black text-amber-400 bg-amber-500/20 px-1.5 py-0.5 rounded-md">ACTIVA</span>}
                        {sc.fusionGroupId && (
                          <span className="text-[9px] font-black text-amber-300 bg-amber-500/25 border border-amber-500/40 px-1.5 py-0.5 rounded-md flex items-center gap-1">
                            <Layers className="w-2.5 h-2.5" /> FUSIÓN
                          </span>
                        )}
                      </div>
                      <p className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-zinc-300'}`}>
                        {sc.screenName}
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[10px] text-zinc-400 font-mono font-bold bg-black/40 px-1.5 py-0.5 rounded border border-white/[0.06]">
                          {sc.pairingCode}
                        </span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          sc.isPaired
                            ? 'text-emerald-400 bg-emerald-500/10'
                            : 'text-amber-400 bg-amber-500/10'
                        }`}>
                          {sc.isPaired ? 'Vinculada' : 'Sin vincular'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-1.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${sc.isPaired ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                        <span className="text-[10px] text-zinc-400 font-medium capitalize">{sc.displayMode}</span>
                      </div>
                    </button>
                  );
                } else {
                  // Slot vacío — habilitar nueva pantalla
                  return (
                    <button
                      key={`empty-${slotIndex}`}
                      onClick={async () => {
                        if (!checkLicenseGuard()) return;
                        if (!currentTenant) return;
                        const slotNames = ['Mostrador', 'Terraza / Bar', 'Comedor / Entrada'];
                        try {
                          const res = await fetch('/api/screens', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              tenantId: currentTenant.id,
                              pairingCode: `TV-${Math.floor(1000 + Math.random() * 9000)}`,
                              isPaired: false,
                              screenName: `Pantalla ${slotIndex + 1} - ${slotNames[slotIndex]}`,
                              displayMode: 'super',
                              orientation: 'landscape',
                              carouselIntervalSeconds: 8,
                              liveVideoUrl: '',
                              livePipIntervalMinutes: 3,
                              livePipDurationSeconds: 15,
                              loopVideoUrl: '',
                              qrEnabled: true,
                              tickerEnabled: false,
                              tickerText: '',
                            }),
                          });
                          if (res.ok) {
                            const newSc = await res.json();
                            await loadData();
                            if (newSc?.id) setSelectedScreenId(newSc.id);
                            triggerFeedback(`Pantalla ${slotIndex + 1} habilitada`);
                          } else {
                            const data = await res.json();
                            alert(data.error || 'No se pudo crear la pantalla');
                          }
                        } catch {
                          alert('Error de conexión al habilitar la pantalla');
                        }
                      }}
                      className="p-3.5 rounded-3xl text-left border border-dashed border-white/[0.12] bg-[#181a24]/50 hover:border-amber-500/40 hover:bg-amber-500/[0.05] transition group"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 rounded-lg bg-white/[0.06] flex items-center justify-center group-hover:bg-amber-500/20 transition">
                          <Plus className="w-3.5 h-3.5 text-zinc-500 group-hover:text-amber-400 transition" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-zinc-600 group-hover:text-amber-400 transition">
                          TV {slotIndex + 1}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-zinc-500 group-hover:text-amber-300 transition">{slotNames[slotIndex]}</p>
                      <p className="text-[10px] text-zinc-600 mt-0.5 group-hover:text-amber-400/70 transition">Tap para habilitar</p>
                      <span className="mt-1.5 inline-block text-[9px] font-black text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md">
                        INCLUIDA EN TU PLAN
                      </span>
                    </button>
                  );
                }
              })}

              {/* SLOT 4: Tarjeta Promocional — Pantalla Extra */}
              <div className="p-3.5 rounded-3xl text-left border border-amber-500/20 bg-gradient-to-br from-amber-500/[0.08] to-orange-500/[0.04] relative overflow-hidden">
                <div className="absolute top-2 right-2 text-[9px] font-black text-orange-400 bg-orange-500/15 border border-orange-500/25 px-1.5 py-0.5 rounded-md">
                  ADICIONAL
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/20 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-500">
                    TV 4+
                  </span>
                </div>
                <p className="text-xs font-bold text-amber-300">Más pantallas</p>
                <p className="text-[10px] text-amber-400/70 mt-0.5 leading-relaxed">
                  $500 MXN / año por pantalla extra
                </p>
                <button
                  onClick={() => window.open('mailto:soporte@fluodelivery.com?subject=Solicitud%20pantalla%20extra', '_blank')}
                  className="mt-2.5 w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-[10px] font-black transition shadow-md"
                >
                  Solicitar pantalla extra
                </button>
              </div>
            </div>

            {/* DETALLES DE LA PANTALLA SELECCIONADA */}
            {currentScreen ? (
              <div className="p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div className="flex-1 min-w-0 mr-3">
                  <InlineRename
                    value={currentScreen.screenName}
                    onSave={(name) => handleRenameScreen(currentScreen.id, name)}
                  />
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Modo: <span className="text-amber-400 font-bold uppercase">{currentScreen.displayMode}</span>
                  </p>
                  {currentScreen.fusionGroupId && (
                    <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
                      <Layers className="w-3 h-3 text-amber-400" />
                      Rol: {
                        currentScreen.fusionRole === 'duo_left' ? 'Pantalla Izquierda (Menú)' :
                        currentScreen.fusionRole === 'duo_right' ? 'Pantalla Derecha (Promos & QR)' :
                        currentScreen.fusionRole === 'trio_left' ? 'Canal 1 (Menú Principal)' :
                        currentScreen.fusionRole === 'trio_center' ? 'Canal 2 (Video/Spot Central)' :
                        currentScreen.fusionRole === 'trio_right' ? 'Canal 3 (Promos, Postres & QR)' : 'Independiente'
                      }
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {currentScreen.isPaired ? (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1.5 rounded-2xl border border-emerald-500/20">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Vinculada
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold bg-amber-500/10 px-3 py-1.5 rounded-2xl border border-amber-500/20">
                      <div className="w-2 h-2 rounded-full bg-amber-400" /> Esperando TV
                    </div>
                  )}
                  {screens.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setScreenToDelete(currentScreen)}
                      className="p-2 rounded-xl bg-white/[0.06] hover:bg-rose-500/20 text-zinc-500 hover:text-rose-400 border border-white/[0.06] hover:border-rose-500/30 transition active:scale-95"
                      title="Eliminar pantalla"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* CÓDIGO DE EMPAREJAMIENTO / VINCULACIÓN */}
              <div className="p-4 rounded-2xl bg-black/40 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                    Código de Emparejamiento Smart TV
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black text-amber-400 font-mono tracking-wider">
                      {currentScreen.pairingCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(currentScreen.pairingCode)}
                      className="p-1.5 rounded-lg bg-white/[0.08] hover:bg-amber-500/20 text-zinc-300 hover:text-amber-400 transition"
                      title="Copiar código"
                    >
                      {copiedCode === currentScreen.pairingCode ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-500 leading-snug">
                    Ingresa este código en tu Smart TV al abrir <code className="text-zinc-300">/tv/{slug}</code>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {currentScreen.isPaired ? (
                    <button
                      type="button"
                      onClick={() => handleUnpairScreen(currentScreen.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-rose-500/15 border border-white/[0.08] hover:border-rose-500/30 text-zinc-300 hover:text-rose-400 text-xs font-bold transition active:scale-95"
                    >
                      <Unlink className="w-3.5 h-3.5" /> Desvincular TV
                    </button>
                  ) : (
                    <span className="text-[11px] text-amber-400 font-semibold bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                      Listo para enlazar
                    </span>
                  )}
                </div>
              </div>

              {/* SELECTOR DE PLANTILLA */}
              <div className="space-y-2">
                <label className="text-xs font-black text-zinc-300">Plantilla Activa en esta TV:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleChangeDisplayMode('super')}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      currentScreen.displayMode === 'super'
                        ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg'
                        : 'bg-[#12141c] border-white/[0.06] text-zinc-300 hover:border-white/[0.14]'
                    }`}
                  >
                    <p className="text-xs font-black">1. SUPER</p>
                    <p className="text-[10px] opacity-80 mt-0.5">Catálogo con fotos y precios dinámicos</p>
                  </button>

                  <button
                    onClick={() => handleChangeDisplayMode('banners')}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      currentScreen.displayMode === 'banners'
                        ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg'
                        : 'bg-[#12141c] border-white/[0.06] text-zinc-300 hover:border-white/[0.14]'
                    }`}
                  >
                    <p className="text-xs font-black">2. BANNERS</p>
                    <p className="text-[10px] opacity-80 mt-0.5">Carrusel publicitario 1080p pantalla completa</p>
                  </button>

                  <button
                    onClick={() => handleChangeDisplayMode('cadena')}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      currentScreen.displayMode === 'cadena'
                        ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg'
                        : 'bg-[#12141c] border-white/[0.06] text-zinc-300 hover:border-white/[0.14]'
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
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      currentScreen.displayMode === 'reproductor'
                        ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg'
                        : 'bg-[#12141c] border-white/[0.06] text-zinc-300 hover:border-white/[0.14]'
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
                  <MediaUpload
                    label="Video en Bucle (para plantilla CADENA)"
                    accept="video"
                    value={currentScreen.loopVideoUrl || ''}
                    onChange={(v) => handleUpdateCurrentScreen({ loopVideoUrl: v })}
                    placeholder="Sube un video MP4/WebM o pega una URL de video"
                    helpText="Sube un video promocional desde tu dispositivo o ingresa un enlace para reproducirlo en bucle continuo en la TV."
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
          ) : (
              <div className="p-8 text-center rounded-3xl bg-[#181a24] border border-dashed border-white/[0.12] space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                  <Tv className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">No tienes ninguna Smart TV activada</h3>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-1 leading-relaxed">
                    Usa los slots superiores o pulsa el botón de abajo para activar y vincular tu primera pantalla de mostrador en segundos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!checkLicenseGuard()) return;
                    if (!currentTenant) return;
                    try {
                      const res = await fetch('/api/screens', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          tenantId: currentTenant.id,
                          pairingCode: `TV-${Math.floor(1000 + Math.random() * 9000)}`,
                          isPaired: false,
                          screenName: 'Pantalla 1 - Mostrador Principal',
                          displayMode: 'super',
                          orientation: 'landscape',
                          carouselIntervalSeconds: 8,
                          liveVideoUrl: '',
                          loopVideoUrl: '',
                          livePipIntervalMinutes: 3,
                          livePipDurationSeconds: 15,
                          qrEnabled: true,
                          tickerEnabled: true,
                          tickerText: `¡Bienvenidos a ${currentTenant.businessName}!`,
                        }),
                      });
                      if (res.ok) {
                        const newSc = await res.json();
                        await loadData();
                        if (newSc?.id) setSelectedScreenId(newSc.id);
                        triggerFeedback('¡Pantalla 1 activada con éxito!');
                      } else {
                        const data = await res.json();
                        alert(data.error || 'No se pudo activar la pantalla');
                      }
                    } catch {
                      alert('Error de conexión al activar la pantalla');
                    }
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-zinc-950 font-black text-xs shadow-xl shadow-amber-500/20 transition active:scale-95"
                >
                  <Plus className="w-4 h-4" /> Activar Pantalla 1 (Mostrador)
                </button>
              </div>
            )}

            {/* PREVIEW EN VIVO DE SMART TV */}
            <div className="rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setShowTvPreview((v) => !v)}
                className="w-full flex items-center justify-between p-4 hover:bg-white/[0.03] transition"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
                    <Eye className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-black text-white">Vista Previa de TV en Vivo</p>
                    <p className="text-[11px] text-zinc-400">Previsualiza cómo se proyecta tu cartelera en tiempo real</p>
                  </div>
                </div>
                <div className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition ${showTvPreview ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-white/[0.06] text-zinc-400 border-white/[0.06]'}`}>
                  {showTvPreview ? 'Ocultar' : 'Ver'}
                </div>
              </button>

              {showTvPreview && (
                <div className="px-4 pb-4">
                  <ScaledTvPreview slug={currentTenant.slug} screen={currentScreen} />
                </div>
              )}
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
            <form onSubmit={handleAddBanner} className="p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-3.5">
              <h3 className="text-xs font-black text-white uppercase tracking-wider">Agregar Nuevo Banner</h3>
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Título o Campaña:</label>
                <input
                  type="text"
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  placeholder="Ej. Promoción 2x1 Jueves Taqueros"
                  className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <MediaUpload
                label="Archivo del Banner (Imagen o Video corto)"
                value={newBannerUrl}
                onChange={(url) => setNewBannerUrl(url)}
                accept="all"
                helpText="Sube una fotografía de alta resolución o un video MP4 corto desde tu teléfono, tablet o PC, o ingresa un enlace web."
                required
              />
              <div className="flex items-center justify-between pt-1">
                <select
                  value={bannerOrientation}
                  onChange={(e) => setBannerOrientation(e.target.value as ScreenOrientation)}
                  className="bg-[#12141c] border border-white/[0.08] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="landscape">Horizontal (16:9)</option>
                  <option value="portrait">Vertical (9:16)</option>
                </select>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-md transition active:scale-95"
                >
                  Subir Banner
                </button>
              </div>
              {bannerError && <p className="text-xs text-rose-400 font-medium">{bannerError}</p>}
            </form>

            {/* LISTADO VISUAL DE BANNERS CON REORDENAR */}
            <div className="space-y-3">
              {banners.map((b, idx) => (
                <div
                  key={b.id}
                  className={`rounded-3xl border overflow-hidden transition shadow-sm flex ${
                    b.isActive ? 'bg-[#181a24] border-white/[0.08]' : 'bg-[#181a24]/50 border-white/[0.04] opacity-50'
                  }`}
                >
                  {/* Columna de reordenar */}
                  <div className="flex flex-col items-center justify-center px-2.5 bg-white/[0.02] border-r border-white/[0.06] gap-1 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMoveBanner(b.id, 'up')}
                      disabled={idx === 0}
                      className="p-1 rounded hover:bg-white/[0.1] text-zinc-500 hover:text-white disabled:opacity-20 transition"
                      title="Subir posición"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <span className="text-[10px] font-mono text-zinc-500 font-bold">{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleMoveBanner(b.id, 'down')}
                      disabled={idx === banners.length - 1}
                      className="p-1 rounded hover:bg-white/[0.1] text-zinc-500 hover:text-white disabled:opacity-20 transition"
                      title="Bajar posición"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="relative h-36 w-full bg-[#14161f]">
                      <img src={b.imageUrl} alt={b.title || 'Banner'} className="w-full h-full object-cover" />
                      <span className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2.5 py-0.5 rounded-lg text-[10px] font-mono text-amber-400 uppercase border border-white/[0.08]">
                        {b.orientation}
                      </span>
                    </div>

                    <div className="p-3.5 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white truncate max-w-[180px]">
                          {b.title || 'Sin título'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleBanner(b.id)}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition active:scale-95 ${
                            b.isActive
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-white/[0.06] text-zinc-400 border border-white/[0.06]'
                          }`}
                        >
                          {b.isActive ? 'Activo' : 'Pausado'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteBanner(b.id)}
                          className="p-2 rounded-xl bg-white/[0.06] hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 border border-white/[0.06] hover:border-rose-500/30 transition active:scale-95"
                          title="Eliminar banner"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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

            <form onSubmit={handleSaveMobilePromo} className="p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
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
                  className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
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
                  className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                  placeholder="Describe los beneficios o descuentos para el comensal..."
                  required
                />
              </div>

              <MediaUpload
                label="Imagen Promocional del Popup"
                value={mobilePromo.popupImageUrl || ''}
                onChange={(url) => setMobilePromo({ ...mobilePromo, popupImageUrl: url })}
                accept="image"
                placeholder="https://images.unsplash.com/..."
                helpText="Esta imagen se mostrará al comensal en su teléfono al abrir el menú digital."
              />

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Texto del Botón:</label>
                <input
                  type="text"
                  value={mobilePromo.popupButtonText}
                  onChange={(e) => setMobilePromo({ ...mobilePromo, popupButtonText: e.target.value })}
                  className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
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
        {activeTab === 'stats' && (() => {
          // ── Preparar datos para gráficas ──────────────────────────────
          // Genera los últimos 30 días como eje X (con o sin datos reales)
          const today = new Date();
          const days30: { label: string; dateKey: string }[] = [];
          for (let i = 29; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            const label = d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
            days30.push({ label, dateKey: key });
          }
          const scanMap = Object.fromEntries(dailyQrScans.map((r) => [r.date, r.count]));
          const barValues = days30.map((d) => scanMap[d.dateKey] ?? 0);
          const maxBar = Math.max(...barValues, 1);

          // Top 8 productos por visitas con barra visual
          const topProducts = [...products]
            .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
            .slice(0, 8);
          const maxViews = Math.max(...topProducts.map((p) => p.viewsCount || 0), 1);

          // Escaneos en los últimos 7 días
          const last7Keys = days30.slice(-7).map((d) => d.dateKey);
          const scansLast7 = last7Keys.reduce((s, k) => s + (scanMap[k] ?? 0), 0);

          return (
            <div className="space-y-5 pb-2">
              <div>
                <h2 className="text-lg font-black text-white">Métricas de tu negocio</h2>
                <p className="text-xs text-zinc-400">Actividad de los últimos 30 días y productos más visitados</p>
              </div>

              {/* ── KPI CARDS ─────────────────────────────────────────── */}
              <div className="grid grid-cols-2 gap-3">
                {/* QR total */}
                <div className="p-4 rounded-3xl bg-[#181a24] border border-white/[0.08] text-center">
                  <QrCode className="w-7 h-7 text-amber-400 mx-auto mb-1.5" />
                  <p className="text-3xl font-black text-white font-mono leading-none">
                    {(currentTenant.totalQrScans || 0).toLocaleString()}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 font-semibold">Escaneos QR totales</p>
                </div>

                {/* QR últimos 7 días */}
                <div className="p-4 rounded-3xl bg-[#181a24] border border-white/[0.08] text-center">
                  <BarChart3 className="w-7 h-7 text-amber-400 mx-auto mb-1.5" />
                  <p className="text-3xl font-black text-white font-mono leading-none">
                    {scansLast7.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 font-semibold">Escaneos últimos 7 días</p>
                </div>

                {/* Smart TVs */}
                <div className="p-4 rounded-3xl bg-[#181a24] border border-white/[0.08] text-center">
                  <Monitor className="w-7 h-7 text-amber-400 mx-auto mb-1.5" />
                  <p className="text-3xl font-black text-white font-mono leading-none">
                    {screens.length}<span className="text-lg text-zinc-500">/{currentTenant.maxScreens}</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 font-semibold">Smart TVs conectadas</p>
                </div>

                {/* Productos activos */}
                <div className="p-4 rounded-3xl bg-[#181a24] border border-white/[0.08] text-center">
                  <UtensilsCrossed className="w-7 h-7 text-amber-400 mx-auto mb-1.5" />
                  <p className="text-3xl font-black text-white font-mono leading-none">
                    {products.filter((p) => p.isAvailable).length}
                    <span className="text-lg text-zinc-500">/{products.length}</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 font-semibold">Productos disponibles</p>
                </div>
              </div>

              {/* ── GRÁFICA DE BARRAS: escaneos QR últimos 30 días ────── */}
              <div className="p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5 text-amber-400" />
                    Escaneos QR — últimos 30 días
                  </h3>
                  {dailyQrScans.length === 0 && (
                    <span className="text-[10px] text-zinc-600 italic">
                      Aplica la migración para ver datos históricos
                    </span>
                  )}
                </div>

                {/* Barras */}
                <div className="flex items-end gap-px h-24 w-full" aria-label="Gráfica de escaneos QR">
                  {barValues.map((v, i) => {
                    const heightPct = Math.max(2, Math.round((v / maxBar) * 100));
                    const isToday = i === 29;
                    return (
                      <div
                        key={days30[i].dateKey}
                        className="flex-1 flex flex-col items-center justify-end group relative"
                        title={`${days30[i].label}: ${v} escaneos`}
                      >
                        <div
                          className={`w-full rounded-sm transition-all ${
                            isToday
                              ? 'bg-amber-400'
                              : v > 0
                              ? 'bg-amber-500/60 group-hover:bg-amber-400'
                              : 'bg-white/[0.05]'
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Etiquetas de fecha — solo inicio, mitad y hoy */}
                <div className="flex justify-between text-[9px] text-zinc-600 font-mono px-0.5">
                  <span>{days30[0].label}</span>
                  <span>{days30[14].label}</span>
                  <span className="text-amber-500">Hoy</span>
                </div>
              </div>

              {/* ── GRÁFICA HORIZONTAL: top productos por visitas ────── */}
              <div className="p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] space-y-3">
                <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
                  Productos más visitados en el catálogo QR
                </h3>

                {topProducts.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic">
                    Aún no hay visitas registradas.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {topProducts.map((p, idx) => {
                      const pct = Math.max(4, Math.round(((p.viewsCount || 0) / maxViews) * 100));
                      return (
                        <div key={p.id}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-zinc-300 truncate max-w-[65%]">
                              <span className="text-zinc-600 font-mono mr-1">{idx + 1}.</span>
                              {p.name}
                            </span>
                            <span className="text-xs font-mono font-black text-amber-400 shrink-0">
                              {(p.viewsCount || 0).toLocaleString()} visitas
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-white/[0.05] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ── TARJETA DE LICENCIA ───────────────────────────────── */}
              <div className={`p-5 rounded-3xl border space-y-3 ${
                isLicenseExpired
                  ? 'bg-rose-950/20 border-rose-500/30'
                  : 'bg-[#181a24] border-white/[0.08]'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Estado de licencia</span>
                  <span className={`text-[11px] font-black uppercase px-3 py-1 rounded-xl border ${
                    isLicenseExpired
                      ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 animate-pulse'
                      : currentTenant.licenseStatus === 'active'
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {isLicenseExpired
                      ? 'Vencida ✕'
                      : currentTenant.licenseStatus === 'active'
                      ? 'Activa ✓'
                      : 'Prueba gratuita'}
                  </span>
                </div>
                <p className="text-sm font-black text-white">{currentTenant.businessName}</p>
                <p className="text-xs text-zinc-500 font-mono">Licencia: {currentTenant.licenseKey}</p>
                <p className="text-xs text-zinc-400">
                  {isLicenseExpired ? 'Venció: ' : 'Vence: '}
                  <strong className={isLicenseExpired ? 'text-rose-400' : 'text-amber-400'}>
                    {licenseInfo?.expiresAt
                      ? new Date(licenseInfo.expiresAt).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })
                      : new Date(currentTenant.trialEndsAt).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </strong>
                </p>

                {isLicenseExpired && (
                  <div className="pt-2">
                    <a
                      href={getRenewalWhatsAppUrl(currentTenant.businessName, currentTenant.licenseKey)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs transition shadow-lg shadow-amber-500/20 active:scale-95"
                    >
                      <MessageCircle className="w-4 h-4" /> Renovar Licencia ($1,500 MXN)
                    </a>
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </main>

      {/* ============================================================== */}
      {/* BARRA DE NAVEGACIÓN INFERIOR TIPO APP (ESTILO APPLE)          */}
      {/* ============================================================== */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#12141a]/95 backdrop-blur-2xl border-t border-zinc-200 dark:border-white/[0.08] shadow-[0_-10px_30px_rgba(0,0,0,0.1)] dark:shadow-[0_-10px_30px_rgba(0,0,0,0.6)] px-2 py-2">
        <div className="max-w-xl mx-auto flex items-center justify-around gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all ${
              activeTab === 'products'
                ? 'text-amber-500 dark:text-amber-400 font-black bg-amber-500/15'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <div className="relative">
              <UtensilsCrossed className="w-5 h-5" />
              {products.length > 0 && (
                <span className="absolute -top-1 -right-2 text-[9px] font-black px-1.5 py-0.2 rounded-full bg-amber-500 text-zinc-950">
                  {products.length}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-1 tracking-tight">Platillos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all ${
              activeTab === 'categories'
                ? 'text-amber-500 dark:text-amber-400 font-black bg-amber-500/15'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span className="text-[10px] mt-1 tracking-tight">Turnos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('screens')}
            className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all ${
              activeTab === 'screens'
                ? 'text-amber-500 dark:text-amber-400 font-black bg-amber-500/15'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <div className="relative">
              <Tv className="w-5 h-5" />
              <span className="absolute -top-1 -right-2 text-[9px] font-black px-1.5 py-0.2 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-white">
                {screens.length}
              </span>
            </div>
            <span className="text-[10px] mt-1 tracking-tight">TVs</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('banners')}
            className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all ${
              activeTab === 'banners'
                ? 'text-amber-500 dark:text-amber-400 font-black bg-amber-500/15'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <div className="relative">
              <ImageIcon className="w-5 h-5" />
              <span className="absolute -top-1 -right-2 text-[9px] font-black px-1.5 py-0.2 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-white">
                {banners.length}
              </span>
            </div>
            <span className="text-[10px] mt-1 tracking-tight">Banners</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('mobile')}
            className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all ${
              activeTab === 'mobile'
                ? 'text-amber-500 dark:text-amber-400 font-black bg-amber-500/15'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Smartphone className="w-5 h-5" />
            <span className="text-[10px] mt-1 tracking-tight">Menú QR</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all ${
              activeTab === 'stats'
                ? 'text-amber-500 dark:text-amber-400 font-black bg-amber-500/15'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-[10px] mt-1 tracking-tight">Métricas</span>
          </button>
        </div>
      </nav>

      {/* ============================================================== */}
      {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN DE PLATILLO               */}
      {/* ============================================================== */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#181a24] border border-white/[0.1] rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">¿Eliminar platillo?</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Se eliminará <strong className="text-white">"{productToDelete.name}"</strong> del catálogo y de todas las Smart TVs sincronizadas.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="flex-1 py-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-300 font-bold text-xs transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleDeleteProduct(productToDelete.id, productToDelete.name)}
                className="flex-1 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs shadow-lg shadow-rose-500/25 transition"
              >
                Sí, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL CREAR / EDITAR PRODUCTO (ESTILO APPLE + PRESETS)         */}
      {/* ============================================================== */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#181a24] border border-white/[0.1] rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div>
                <h3 className="text-base font-black text-white">
                  {editingProduct ? 'Editar Platillo' : 'Nuevo Platillo para el Menú'}
                </h3>
                <p className="text-xs text-zinc-400">Aparecerá en Smart TVs y en el menú móvil QR</p>
              </div>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Nombre del Platillo:</label>
                <input
                  type="text"
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                  placeholder="Ej. Tacos al Pastor con Queso"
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
                    className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                    placeholder="35.00"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400 block mb-1">Precio Antes (Opcional tachado):</label>
                  <input
                    type="number"
                    step="0.5"
                    value={prodForm.originalPrice}
                    onChange={(e) => setProdForm({ ...prodForm, originalPrice: e.target.value })}
                    className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                    placeholder="45.00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Categoría / Turno:</label>
                  <select
                    value={prodForm.categoryId}
                    onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                    className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Etiqueta Especial (Badge):</label>
                  <input
                    type="text"
                    value={prodForm.badge}
                    onChange={(e) => setProdForm({ ...prodForm, badge: e.target.value })}
                    className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white uppercase focus:outline-none focus:border-amber-400"
                    placeholder="Ej. TOP, NUEVO, 2x1, RECOMENDADO"
                  />
                </div>
              </div>

              {/* Imagen con subida desde dispositivo, presets y preview */}
              <MediaUpload
                label="Fotografía del Platillo"
                value={prodForm.imageUrl}
                onChange={(url) => setProdForm({ ...prodForm, imageUrl: url })}
                accept="image"
                presets={IMAGE_PRESETS}
                helpText="Toma una foto con tu celular o elige un archivo desde tu dispositivo. También puedes ingresar un link web o elegir una foto rápida."
                required
              />

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Descripción / Ingredientes:</label>
                <textarea
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  rows={2}
                  className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                  placeholder="Describe los ingredientes, presentación o acompañamientos..."
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-white/[0.08]">
                <label className="flex items-center gap-2.5 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isAvailable}
                    onChange={(e) => setProdForm({ ...prodForm, isAvailable: e.target.checked })}
                    className="w-4 h-4 rounded accent-amber-500"
                  />
                  Disponible actualmente en mostrador
                </label>

                <label className="flex items-center gap-2.5 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isFeatured}
                    onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                    className="w-4 h-4 rounded accent-amber-500"
                  />
                  Destacado en Smart TV
                </label>

                <label className="flex items-center gap-2.5 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodForm.isMonthlyPromo}
                    onChange={(e) => setProdForm({ ...prodForm, isMonthlyPromo: e.target.checked })}
                    className="w-4 h-4 rounded accent-amber-500"
                  />
                  Promoción del mes en Menú QR
                </label>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="flex-1 py-3 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-300 text-xs font-bold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition"
                >
                  {editingProduct ? 'Guardar Cambios' : 'Crear Platillo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL CREAR / EDITAR CATEGORÍA (ESTILO APPLE)                  */}
      {/* ============================================================== */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#181a24] border border-white/[0.1] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div>
                <h3 className="text-base font-black text-white">
                  {editingCategory ? 'Editar Turno / Categoría' : 'Nueva Categoría'}
                </h3>
                <p className="text-xs text-zinc-400">Organiza platillos y turnos horarios</p>
              </div>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Nombre de la Categoría:</label>
                <input
                  type="text"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  placeholder="Ej. Desayunos / Bebidas / Tacos"
                  required
                />
              </div>

              <div className="p-3.5 bg-[#12141c] rounded-2xl border border-white/[0.08] space-y-2">
                <p className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Dayparting (Horario de visualización)
                </p>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Deja vacío si esta categoría debe estar visible todo el día en la TV.
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 block mb-1">Hora Inicio (ej. 08:00):</label>
                    <input
                      type="time"
                      value={catForm.timeStart}
                      onChange={(e) => setCatForm({ ...catForm, timeStart: e.target.value })}
                      className="w-full bg-[#181a24] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 block mb-1">Hora Fin (ej. 12:00):</label>
                    <input
                      type="time"
                      value={catForm.timeEnd}
                      onChange={(e) => setCatForm({ ...catForm, timeEnd: e.target.value })}
                      className="w-full bg-[#181a24] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="flex-1 py-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-300 text-xs font-bold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition"
                >
                  {editingCategory ? 'Guardar Cambios' : 'Crear Categoría'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL CONFIRMAR ELIMINACIÓN DE CATEGORÍA                       */}
      {/* ============================================================== */}
      {categoryToDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#181a24] border border-white/[0.1] rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">¿Eliminar categoría?</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Se eliminará <strong className="text-white">&quot;{categoryToDelete.name}&quot;</strong>. Los platillos asignados quedarán sin categoría.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCategoryToDelete(null)}
                className="flex-1 py-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-300 font-bold text-xs transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteCategory}
                className="flex-1 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs shadow-lg shadow-rose-500/25 transition"
              >
                Sí, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL PROGRAMAR TURNO / DAYPARTING                             */}
      {/* ============================================================== */}
      {scheduleModalOpen && schedulingCategory && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#181a24] border border-white/[0.1] rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div>
                <h3 className="text-base font-black text-white">Programar Turno</h3>
                <p className="text-xs text-zinc-400">{schedulingCategory.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              {/* Toggle Todo el día */}
              <label className="flex items-center justify-between p-3 bg-[#12141c] rounded-2xl border border-white/[0.08] cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-white">Todo el día</p>
                  <p className="text-[11px] text-zinc-400">Visible en TV sin restricción de horario</p>
                </div>
                <input
                  type="checkbox"
                  checked={scheduleForm.allDay}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, allDay: e.target.checked, timeStart: '', timeEnd: '' })}
                  className="w-5 h-5 accent-amber-500 cursor-pointer"
                />
              </label>

              {/* Horario específico */}
              {!scheduleForm.allDay && (
                <div className="space-y-2">
                  <p className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Rango horario
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 block mb-1">Hora Inicio:</label>
                      <input
                        type="time"
                        value={scheduleForm.timeStart}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, timeStart: e.target.value })}
                        className="w-full bg-[#12141c] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                        required={!scheduleForm.allDay}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 block mb-1">Hora Fin:</label>
                      <input
                        type="time"
                        value={scheduleForm.timeEnd}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, timeEnd: e.target.value })}
                        className="w-full bg-[#12141c] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                        required={!scheduleForm.allDay}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setScheduleModalOpen(false)}
                  className="flex-1 py-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-300 text-xs font-bold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition active:scale-95"
                >
                  Guardar Turno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: CONFIGURAR FUSIÓN MULTIPANTALLA                         */}
      {/* ============================================================== */}
      {fusionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#181a24] border border-white/[0.1] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Fusionar Pantallas</h3>
                  <p className="text-xs text-zinc-400">Une 2 o 3 pantallas en un sistema coordinado</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFusionModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* Selección de pantallas */}
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-2">
                  Selecciona las pantallas a fusionar:
                </label>
                <div className="space-y-2">
                  {screens.map((sc) => {
                    const isChecked = selectedScreensToFuse.includes(sc.id);
                    return (
                      <label
                        key={sc.id}
                        className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition ${
                          isChecked
                            ? 'bg-amber-500/10 border-amber-500/40 text-white'
                            : 'bg-[#12141c] border-white/[0.06] text-zinc-400 hover:border-white/[0.12]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                if (selectedScreensToFuse.length >= 3) {
                                  alert('Puedes fusionar hasta 3 pantallas');
                                  return;
                                }
                                setSelectedScreensToFuse([...selectedScreensToFuse, sc.id]);
                              } else {
                                setSelectedScreensToFuse(selectedScreensToFuse.filter((id) => id !== sc.id));
                              }
                            }}
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                          <span className="text-xs font-bold">{sc.screenName}</span>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-500">{sc.pairingCode}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Selección de modo de fusión */}
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-2">
                  Modo de Contenido Fusionado:
                </label>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setSelectedFusionLayout('complementary')}
                    className={`w-full p-3 rounded-2xl border text-left transition ${
                      selectedFusionLayout === 'complementary'
                        ? 'bg-amber-500/15 border-amber-500 text-white'
                        : 'bg-[#12141c] border-white/[0.06] text-zinc-400 hover:border-white/[0.12]'
                    }`}
                  >
                    <p className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Tríptico / Díptico Sincronizado (Recomendado)
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                      Pantalla Izq: Menú principal • Centro: Video publicitario o YouTube • Der: Postres, Promos y QR grande.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedFusionLayout('panoramic')}
                    className={`w-full p-3 rounded-2xl border text-left transition ${
                      selectedFusionLayout === 'panoramic'
                        ? 'bg-amber-500/15 border-amber-500 text-white'
                        : 'bg-[#12141c] border-white/[0.06] text-zinc-400 hover:border-white/[0.12]'
                    }`}
                  >
                    <p className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                      <Tv className="w-3.5 h-3.5" /> Videowall Panorámico Continuo (32:9 / 48:9)
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                      Un solo banner o video ultrawide que se expande a través de las 2 o 3 pantallas sincronizadas.
                    </p>
                  </button>
                </div>
              </div>

              <div className="flex gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setFusionModalOpen(false)}
                  className="flex-1 py-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-300 font-bold text-xs transition"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleApplyFusion}
                  disabled={selectedScreensToFuse.length < 2}
                  className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 font-black text-xs shadow-lg shadow-amber-500/20 transition active:scale-95"
                >
                  Activar Fusión ({selectedScreensToFuse.length} TVs)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: SIMULADOR DE VIDEOWALL EN VIVO                          */}
      {/* ============================================================== */}
      {fusionSimulatorOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col p-6 animate-in fade-in">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.1] mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Monitor className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  Simulador de Videowall Multipantalla
                  <span className="text-xs px-2 py-0.5 rounded-md bg-amber-500 text-zinc-950 font-black uppercase">
                    {fusedScreens.length} TVs Sincronizadas
                  </span>
                </h3>
                <p className="text-xs text-zinc-400">
                  Previsualización en tiempo real de cómo ven tus clientes tus pantallas colocadas una al lado de la otra
                </p>
              </div>
            </div>
            <button
              onClick={() => setFusionSimulatorOpen(false)}
              className="px-4 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-bold transition active:scale-95"
            >
              Cerrar Simulador
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center p-2 overflow-hidden">
            <div className={`w-full max-w-6xl grid gap-3 h-[420px] ${fusedScreens.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {fusedScreens.map((fs) => (
                <div key={fs.id} className="h-full rounded-3xl overflow-hidden border-2 border-zinc-800 bg-zinc-950 shadow-2xl relative">
                  <div className="absolute top-2 left-2 z-20 px-2 py-1 rounded-lg bg-black/80 backdrop-blur-md text-[10px] font-black text-amber-400 border border-white/[0.1] shadow">
                    {fs.screenName}
                  </div>
                  <iframe
                    src={`/tv/${slug}?preview=${fs.id}`}
                    title={fs.screenName}
                    className="w-full h-full border-0 pointer-events-none scale-[0.6] origin-top-left"
                    style={{ width: '166.66%', height: '166.66%' }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: CONFIRMAR ELIMINACIÓN DE PANTALLA                       */}
      {/* ============================================================== */}
      {screenToDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#181a24] border border-white/[0.1] rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
              <Tv className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">¿Eliminar pantalla?</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Se desvinculará <strong className="text-white">&quot;{screenToDelete.screenName}&quot;</strong> y se removerá su configuración.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setScreenToDelete(null)}
                className="flex-1 py-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-300 font-bold text-xs transition active:scale-95"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteScreen}
                className="flex-1 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs shadow-lg shadow-rose-500/25 transition active:scale-95"
              >
                Sí, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
