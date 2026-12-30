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
  Package,
  ShoppingBag,
  LayoutGrid,
  Film,
  RotateCw,
  Play,
  ChevronUp,
  ChevronDown,
  Pencil,
  X,
  Copy,
  Unlink,
  Check,
  AlertTriangle,
  MessageCircle,
  Download,
  TrendingUp,
  Award,
  Calendar,
  Zap,
  Settings,
  ShieldCheck,
  EyeOff,
  Mail,
  UploadCloud,
  Info,
  Loader2,
  Clipboard,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { ThemeToggle } from '@/lib/theme';
import { MediaUpload } from '@/components/MediaUpload';
import { checkTenantLicense, getRenewalWhatsAppUrl, getBannerPackageWhatsAppUrl } from '@/lib/license';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { ToggleSwitch } from '@/components/admin/ToggleSwitch';
import { SortableItem } from '@/components/admin/SortableItem';
import { TvSetupWizard } from '@/components/admin/TvSetupWizard';
import {
  CatalogTab,
  ScreensTab,
  MarketingTab,
  StatsTab,
  SettingsTab,
} from '@/components/admin/tabs';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';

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

// Presets de etiquetas / badges rápidos para cualquier tipo de negocio
const BADGE_PRESETS = ['OFERTA', 'NUEVO', 'PROMO', '2x1', 'DESCUENTO', 'LIQUIDACIÓN', 'DESTACADO', 'MÁS VENDIDO'];

export default function AdminSlugPage() {
  const params = useParams<{ slug: string }>();
  const slug = (params?.slug as string) || '';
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

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const cleaned = text.replace(/\D/g, '').slice(0, 6);
      if (cleaned.length === 6) {
        setPin(cleaned);
        setError('');
        submitPin(cleaned);
      } else if (cleaned.length > 0) {
        setPin(cleaned);
        setError('');
      } else {
        setError('No hay un PIN válido en el portapapeles');
      }
    } catch {
      setError('No se pudo acceder al portapapeles');
    }
  };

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

          {/* Botón pegar PIN */}
          <button
            disabled={loading}
            onClick={handlePaste}
            className="w-full flex items-center justify-center gap-2 h-11 rounded-2xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-sm font-semibold transition active:scale-95 disabled:opacity-40"
          >
            <Clipboard className="w-4 h-4" />
            Pegar PIN del portapapeles
          </button>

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

  return <AdminDashboard slug={slug} onLock={() => setAuthenticated(false)} />;
}

// ─── Dashboard real (solo se monta cuando está autenticado) ──────────────────

function AdminDashboard({ slug, onLock }: { slug: string; onLock: () => void }) {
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

  type AdminTab = 'products' | 'screens' | 'marketing' | 'banners' | 'mobile' | 'stats' | 'settings';
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [screenSubTab, setScreenSubTab] = useState<'content' | 'hardware'>('content');
  const [marketingSubTab, setMarketingSubTab] = useState<'banners' | 'mobile'>('banners');

  // Configuración & Logotipo
  const [logoInput, setLogoInput] = useState('');
  const [logoPreviewTheme, setLogoPreviewTheme] = useState<'dark' | 'light'>('dark');
  const [isSavingLogo, setIsSavingLogo] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);
  const [logoDimensions, setLogoDimensions] = useState<{ width: number; height: number; isSquare: boolean } | null>(null);
  const [showAdminPin, setShowAdminPin] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');
  const [isChangingPin, setIsChangingPin] = useState(false);
  const [pinChangeOpen, setPinChangeOpen] = useState(false);
  const [pinError, setPinError] = useState('');

  // Filtros de productos
  const [productSearch, setProductSearch] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'tv' | 'qr_only' | 'available' | 'out_of_stock' | 'promo'>('all');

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
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Estados para Fusión de Pantallas (Videowall / Díptico / Tríptico)
  const [fusionModalOpen, setFusionModalOpen] = useState(false);
  const [fusionSimulatorOpen, setFusionSimulatorOpen] = useState(false);
  const [selectedScreensToFuse, setSelectedScreensToFuse] = useState<string[]>([]);
  const [selectedFusionLayout, setSelectedFusionLayout] = useState<FusionLayout>('complementary');
  const [tvWizardOpen, setTvWizardOpen] = useState(false);

  // Estados de carga y feedback visual inmediato
  const [globalLoading, setGlobalLoading] = useState(false);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);

  const triggerFeedback = (msg: string, type: 'success' | 'error' = 'success') => {
    setFeedbackMsg({ text: msg, type });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // Onboarding: se muestra cuando el tenant no tiene productos O no tiene pantallas.
  // Se oculta al cerrar manualmente (sessionStorage para no volver a molestar en la misma sesión).
  const [showOnboarding, setShowOnboarding] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Loading state for screen config updates (prevents double-click)
  const [updatingScreen, setUpdatingScreen] = useState(false);

  // ConfirmDialog states — replace all alert()/confirm() calls
  const [unpairConfirmId, setUnpairConfirmId] = useState<string | null>(null);
  const [dissolveConfirmGroupId, setDissolveConfirmGroupId] = useState<string | null>(null);
  const [bannerToDelete, setBannerToDelete] = useState<{ id: string; title?: string } | null>(null);

  // Filters accordion
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Dayparting accordion (inside Products tab)
  const [daypartingOpen, setDaypartingOpen] = useState(false);

  // DnD sensors — require 8px movement before activating (prevents accidental drags)
  const dndSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  );

  const handleProductDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = filteredProducts.findIndex((p) => p.id === active.id);
    const newIdx = filteredProducts.findIndex((p) => p.id === over.id);
    if (oldIdx === -1 || newIdx === -1) return;
    // Optimistic UI
    const reordered = arrayMove([...filteredProducts], oldIdx, newIdx);
    setProducts((prev) => {
      const otherProducts = prev.filter((p) => !filteredProducts.some((fp) => fp.id === p.id));
      return [...otherProducts, ...reordered].sort((a, b) => {
        const aIdx = reordered.findIndex((r) => r.id === a.id);
        const bIdx = reordered.findIndex((r) => r.id === b.id);
        if (aIdx === -1 && bIdx === -1) return 0;
        if (aIdx === -1) return 1;
        if (bIdx === -1) return -1;
        return aIdx - bIdx;
      });
    });
    // Persist
    await Promise.all(
      reordered.map((p, i) =>
        fetch(`/api/products/${p.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sortOrder: i + 1 }),
        })
      )
    );
  };

  const handleCategoryDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = categories.findIndex((c) => c.id === active.id);
    const newIdx = categories.findIndex((c) => c.id === over.id);
    if (oldIdx === -1 || newIdx === -1) return;
    const reordered = arrayMove([...categories], oldIdx, newIdx);
    setCategories(reordered);
    await Promise.all(
      reordered.map((c, i) =>
        fetch(`/api/categories/${c.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sortOrder: i + 1 }),
        })
      )
    );
  };

  const handleBannerDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = banners.findIndex((b) => b.id === active.id);
    const newIdx = banners.findIndex((b) => b.id === over.id);
    if (oldIdx === -1 || newIdx === -1) return;
    const reordered = arrayMove([...banners], oldIdx, newIdx);
    setBanners(reordered);
    await Promise.all(
      reordered.map((b, i) =>
        fetch(`/api/banners/${b.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sortOrder: i + 1 }),
        })
      )
    );
  };
  const loadData = async () => {
    if (!slug) return;
    setGlobalLoading(true);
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
    } finally {
      setGlobalLoading(false);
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

  // Muestra el onboarding solo si faltan pasos básicos y no ha sido completado/descartado previamente
  useEffect(() => {
    if (!activeTenantId) return;
    if (typeof window !== 'undefined') {
      const isDismissed =
        localStorage.getItem(`onboarding-dismissed-${activeTenantId}`) ||
        localStorage.getItem(`onboarding-completed-${activeTenantId}`) ||
        sessionStorage.getItem(`onboarding-dismissed-${activeTenantId}`);
      if (isDismissed) {
        setShowOnboarding(false);
        return;
      }
    }
    const hasCategories = categories.length > 0;
    const hasProducts = products.length > 0;
    const hasPaired = screens.some((s) => s.isPaired);

    // Si ya completó las 3 tareas, guardar como completado de forma permanente y ocultar
    if (hasCategories && hasProducts && hasPaired) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(`onboarding-completed-${activeTenantId}`, '1');
      }
      setShowOnboarding(false);
      return;
    }

    setShowOnboarding(true);
  }, [activeTenantId, categories.length, products.length, screens]);

  const currentTenant = tenants.find((t) => t.id === activeTenantId);
  const currentScreen = screens.find((s) => s.id === selectedScreenId) || screens[0];

  // Candado de licencia vencida
  const licenseInfo = currentTenant ? checkTenantLicense(currentTenant) : null;
  const isLicenseExpired = licenseInfo?.isExpired ?? false;

  const checkLicenseGuard = (): boolean => {
    if (isLicenseExpired && currentTenant) {
      triggerFeedback(`La suscripción de "${currentTenant.businessName}" ha vencido. Renueva para continuar.`, 'error');
      return false;
    }
    return true;
  };

  // Manejadores de Producto
  const handleOpenProductModal = (product?: Product) => {
    if (!checkLicenseGuard()) return;
    if (!product && categories.length === 0) {
      triggerFeedback('Primero debes crear al menos una categoría o departamento antes de agregar productos.', 'error');
      handleOpenCategoryModal();
      return;
    }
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
        imageUrl: '',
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
    if (categories.length === 0) {
      triggerFeedback('No puedes ingresar un producto sin haber creado antes una categoría.', 'error');
      setProductModalOpen(false);
      handleOpenCategoryModal();
      return;
    }
    const targetCatId = prodForm.categoryId || categories[0]?.id;
    if (!targetCatId) {
      triggerFeedback('Debes asignar una categoría válida al producto.', 'error');
      return;
    }
    const priceNum = parseFloat(prodForm.price);
    if (!prodForm.name || isNaN(priceNum)) {
      triggerFeedback('Por favor indica un nombre y un precio válido.', 'error');
      return;
    }
    const origPriceNum = prodForm.originalPrice ? parseFloat(prodForm.originalPrice) : undefined;

    setIsSavingProduct(true);
    setGlobalLoading(true);
    try {
      if (editingProduct) {
        const res = await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: prodForm.name.trim(),
            categoryId: targetCatId,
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
        if (res.ok) {
          setProductModalOpen(false);
          triggerFeedback('Producto actualizado correctamente');
          await loadData();
        } else {
          const data = await res.json().catch(() => ({}));
          triggerFeedback(data.error || 'Error al actualizar producto', 'error');
        }
      } else {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tenantId: currentTenant.id,
            categoryId: targetCatId,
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
        if (res.ok) {
          setProductModalOpen(false);
          triggerFeedback('Producto agregado al catálogo con éxito');
          await loadData();
        } else {
          const data = await res.json().catch(() => ({}));
          triggerFeedback(data.error || 'Error al agregar producto', 'error');
        }
      }
    } catch {
      triggerFeedback('Error de conexión al guardar producto', 'error');
    } finally {
      setIsSavingProduct(false);
      setGlobalLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string, name: string) => {
    if (!checkLicenseGuard()) return;
    await fetch(`/api/products/${productId}`, { method: 'DELETE' });
    await loadData();
    setProductToDelete(null);
    triggerFeedback(`"${name}" eliminado del catálogo`);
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

  const handleToggleFeatured = async (productId: string) => {
    if (!checkLicenseGuard()) return;
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const newFeatured = !prod.isFeatured;
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, isFeatured: newFeatured } : p)));
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: newFeatured }),
      });
      if (res.ok) {
        triggerFeedback(newFeatured ? `"${prod.name}" añadido a la pantalla TV` : `"${prod.name}" retirado de la pantalla TV`);
      }
    } catch (err) {
      console.error('Error al cambiar estado de TV:', err);
    }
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

    setIsSavingCategory(true);
    setGlobalLoading(true);
    try {
      if (editingCategory) {
        const res = await fetch(`/api/categories/${editingCategory.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: catForm.name.trim(),
            timeStart: catForm.timeStart || undefined,
            timeEnd: catForm.timeEnd || undefined,
            isActive: catForm.isActive,
          }),
        });
        if (res.ok) {
          setCategoryModalOpen(false);
          triggerFeedback('Categoría actualizada con éxito');
          await loadData();
        } else {
          const data = await res.json().catch(() => ({}));
          triggerFeedback(data.error || 'Error al actualizar categoría', 'error');
        }
      } else {
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tenantId: currentTenant.id,
            name: catForm.name.trim(),
            timeStart: catForm.timeStart || undefined,
            timeEnd: catForm.timeEnd || undefined,
            sortOrder: categories.length + 1,
          }),
        });
        if (res.ok) {
          setCategoryModalOpen(false);
          triggerFeedback('Nueva categoría creada con éxito');
          await loadData();
        } else {
          const data = await res.json().catch(() => ({}));
          triggerFeedback(data.error || 'Error al crear categoría', 'error');
        }
      }
    } catch {
      triggerFeedback('Error de conexión al guardar categoría', 'error');
    } finally {
      setIsSavingCategory(false);
      setGlobalLoading(false);
    }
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

    setIsSavingSchedule(true);
    setGlobalLoading(true);
    try {
      const res = await fetch(`/api/categories/${schedulingCategory.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timeStart: scheduleForm.allDay ? undefined : scheduleForm.timeStart || undefined,
          timeEnd: scheduleForm.allDay ? undefined : scheduleForm.timeEnd || undefined,
        }),
      });
      if (res.ok) {
        setScheduleModalOpen(false);
        triggerFeedback('Horario de turno actualizado con éxito');
        await loadData();
      } else {
        const data = await res.json().catch(() => ({}));
        triggerFeedback(data.error || 'Error al actualizar horario', 'error');
      }
    } catch {
      triggerFeedback('Error de conexión al actualizar horario', 'error');
    } finally {
      setIsSavingSchedule(false);
      setGlobalLoading(false);
    }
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
    setUnpairConfirmId(screenId);
  };

  const handleUnpairScreenConfirmed = async (screenId: string) => {
    setUnpairConfirmId(null);
    try {
      const res = await fetch(`/api/screens/${screenId}/unpair?slug=${slug}`, { method: 'DELETE' });
      if (res.ok) {
        await loadData();
        triggerFeedback('Pantalla desvinculada');
      } else {
        const data = await res.json();
        triggerFeedback(data.error || 'No se pudo desvincular la pantalla', 'error');
      }
    } catch {
      triggerFeedback('Error de conexión al desvincular', 'error');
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
        triggerFeedback(data.error || 'No se pudo fusionar pantallas', 'error');
      }
    } catch {
      triggerFeedback('Error de conexión al fusionar pantallas', 'error');
    }
  };

  const handleDissolveFusion = async (groupId: string) => {
    if (!checkLicenseGuard()) return;
    if (!currentTenant) return;
    setDissolveConfirmGroupId(groupId);
  };

  const handleDissolveFusionConfirmed = async (groupId: string) => {
    setDissolveConfirmGroupId(null);
    if (!currentTenant) return;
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
        triggerFeedback(data.error || 'Error al disolver fusión', 'error');
      }
    } catch {
      triggerFeedback('Error de conexión al disolver fusión', 'error');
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
    setUpdatingScreen(true);
    try {
      await fetch(`/api/screens/${currentScreen.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      await loadData();
      triggerFeedback('Configuración de TV sincronizada');
    } catch {
      triggerFeedback('Error al guardar configuración', 'error');
    } finally {
      setUpdatingScreen(false);
    }
  };

  const handleChangeDisplayMode = async (mode: DisplayMode) => {
    if (!checkLicenseGuard()) return;
    if (!currentScreen) return;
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
    setGlobalLoading(true);
    try {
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
    } catch {
      triggerFeedback('Error de conexión al agregar banner', 'error');
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleDeleteBanner = (bannerId: string, title?: string) => {
    if (!checkLicenseGuard()) return;
    setBannerToDelete({ id: bannerId, title });
  };

  const handleDeleteBannerConfirmed = async () => {
    if (!bannerToDelete) return;
    const { id, title } = bannerToDelete;
    setBannerToDelete(null);
    setGlobalLoading(true);
    try {
      await fetch(`/api/banners/${id}`, { method: 'DELETE' });
      await loadData();
      triggerFeedback(title ? `"${title}" eliminado` : 'Banner eliminado');
    } catch {
      triggerFeedback('Error al eliminar banner', 'error');
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleToggleBanner = async (bannerId: string) => {
    if (!checkLicenseGuard()) return;
    const b = banners.find((b) => b.id === bannerId);
    if (!b) return;
    setGlobalLoading(true);
    try {
      await fetch(`/api/banners/${bannerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !b.isActive }),
      });
      await loadData();
    } catch {
      triggerFeedback('Error al cambiar estado del banner', 'error');
    } finally {
      setGlobalLoading(false);
    }
  };

  // Manejador Promo Móvil
  const handleSaveMobilePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkLicenseGuard()) return;
    if (!mobilePromo || !currentTenant) return;
    setGlobalLoading(true);
    try {
      await fetch(`/api/mobile-promo/${currentTenant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mobilePromo),
      });
      await loadData();
      triggerFeedback('Popup del menú móvil guardado');
    } catch {
      triggerFeedback('Error al guardar popup móvil', 'error');
    } finally {
      setGlobalLoading(false);
    }
  };

  // ── Handlers de Configuración y Logotipo ────────────────────────────────────

  useEffect(() => {
    if (!logoInput.trim()) {
      setLogoDimensions(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const isSquare = Math.abs(img.naturalWidth - img.naturalHeight) <= Math.max(img.naturalWidth, img.naturalHeight) * 0.05;
      setLogoDimensions({ width: img.naturalWidth, height: img.naturalHeight, isSquare });
    };
    img.onerror = () => {
      setLogoDimensions(null);
    };
    img.src = logoInput.trim();
  }, [logoInput]);

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploadError(null);
    setIsUploadingLogo(true);

    try {
      const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
      if (!isPng) {
        setLogoUploadError('Aviso: Has seleccionado un archivo que no es PNG. Te recomendamos formato PNG con fondo transparente en proporción 1:1 para evitar parches blancos en tus Smart TVs.');
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'pantalla-tv/logos');

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al subir la imagen');

      setLogoInput(data.url);
      triggerFeedback('Imagen cargada. Revisa la previsualización y haz clic en "Guardar Logotipo".', 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setLogoUploadError(msg || 'Error al subir el archivo');
    } finally {
      setIsUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSaveLogo = async (newUrl?: string) => {
    if (!checkLicenseGuard()) return;
    if (!currentTenant) return;
    const urlToSave = newUrl !== undefined ? newUrl : logoInput.trim();
    setIsSavingLogo(true);
    try {
      const res = await fetch(`/api/tenants/${currentTenant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logoUrl: urlToSave || null }),
      });
      if (res.ok) {
        const updated = await res.json();
        setTenants([updated]);
        setLogoInput(updated.logoUrl || '');
        triggerFeedback(
          urlToSave ? '¡Logotipo oficial guardado con éxito!' : 'Logotipo eliminado correctamente',
          'success'
        );
      } else {
        const err = await res.json().catch(() => ({}));
        triggerFeedback(err.error || 'Error al guardar el logotipo', 'error');
      }
    } catch {
      triggerFeedback('Error de conexión al guardar el logotipo', 'error');
    } finally {
      setIsSavingLogo(false);
    }
  };

  const handleUpdatePin = async () => {
    if (!checkLicenseGuard()) return;
    if (!currentTenant) return;
    if (!/^\d{6}$/.test(newPinInput.trim())) {
      setPinError('El PIN debe componerse exactamente de 6 dígitos numéricos.');
      return;
    }
    setIsChangingPin(true);
    setPinError('');
    try {
      const res = await fetch(`/api/tenants/${currentTenant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminPin: newPinInput.trim() }),
      });
      if (res.ok) {
        const updated = await res.json();
        setTenants([updated]);
        setPinChangeOpen(false);
        setNewPinInput('');
        triggerFeedback('PIN de administrador actualizado correctamente', 'success');
      } else {
        const err = await res.json().catch(() => ({}));
        setPinError(err.error || 'Error al actualizar el PIN');
      }
    } catch {
      setPinError('Error de conexión con el servidor');
    } finally {
      setIsChangingPin(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCatFilter === 'all' || p.categoryId === selectedCatFilter;
    const q = productSearch.toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.badge && p.badge.toLowerCase().includes(q));

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'tv'
        ? p.isFeatured
        : statusFilter === 'qr_only'
        ? !p.isFeatured && p.isAvailable
        : statusFilter === 'available'
        ? p.isAvailable
        : statusFilter === 'out_of_stock'
        ? !p.isAvailable
        : statusFilter === 'promo'
        ? Boolean(p.badge || p.originalPrice || p.isMonthlyPromo)
        : true;

    return matchesCat && matchesSearch && matchesStatus;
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


  // Lista estructurada de módulos para Sidebar (Desktop) y Barra de Navegación (Mobile)
  const navItems: {
    id: AdminTab;
    label: string;
    shortLabel: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeColor?: string;
  }[] = [
    {
      id: 'products',
      label: 'Productos & Catálogo',
      shortLabel: 'Catálogo',
      description: 'Gestiona tu inventario, precios y departamentos de venta',
      icon: Package,
      badge: products.length,
    },
    {
      id: 'screens',
      label: 'Smart TVs & Pantallas',
      shortLabel: 'TVs',
      description: 'Control visual de pantallas, plantillas y sincronización',
      icon: Tv,
      badge: screens.length,
      badgeColor: screens.some((s) => s.isPaired)
        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
        : undefined,
    },
    {
      id: 'marketing',
      label: 'Marketing & Promociones',
      shortLabel: 'Marketing',
      description: 'Banners publicitarios de TV y catálogo emergente para clientes móviles',
      icon: Sparkles,
      badge: banners.length,
    },
    {
      id: 'stats',
      label: 'Métricas & Estadísticas',
      shortLabel: 'Métricas',
      description: 'Historial de escaneos de los últimos 30 días y productos más vistos',
      icon: BarChart3,
    },
    {
      id: 'settings',
      label: 'Configuración & Cuenta',
      shortLabel: 'Ajustes',
      description: 'Identidad de marca, logotipo oficial, credenciales y suscripción',
      icon: Settings,
    },
  ];

  const activeNavItem = navItems.find((item) => {
    if (activeTab === 'banners' || activeTab === 'mobile') return item.id === 'marketing';
    return item.id === activeTab;
  }) || navItems[0];

  return (
    <div className="admin-theme min-h-screen bg-[#0e1015] text-zinc-100 font-sans pb-28 lg:pb-0 selection:bg-amber-500 selection:text-zinc-950 transition-colors duration-200 flex flex-col lg:flex-row">
      {/* BARRA SUPERIOR DE PROGRESO / CARGA VISUAL INMEDIATA */}
      {(globalLoading || isSavingCategory || isSavingProduct || isSavingSchedule || updatingScreen) && (
        <div className="fixed top-0 left-0 right-0 h-1 z-[100] bg-amber-500 shadow-[0_0_12px_#f59e0b] animate-pulse pointer-events-none" />
      )}

      {/* TOAST DE FEEDBACK MODERNO (z-[100] PARA SUPERAR MODALES Y BACKDROPS) */}
      {feedbackMsg && (
        <div className={`fixed top-5 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-[100] flex items-center gap-3 backdrop-blur-xl border text-white px-4 py-3 rounded-2xl shadow-2xl shadow-black/40 transition-all duration-300 animate-in slide-in-from-top-3 fade-in ${
          feedbackMsg.type === 'error'
            ? 'bg-rose-950/95 border-rose-500/40'
            : 'bg-zinc-900/95 dark:bg-[#181a24]/95 border-emerald-500/40'
        }`}>
          <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
            feedbackMsg.type === 'error'
              ? 'bg-rose-500/20 border-rose-500/30 text-rose-400'
              : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
          }`}>
            {feedbackMsg.type === 'error' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          </div>
          <div>
            <p className="text-xs font-black text-white">{feedbackMsg.text}</p>
            <p className="text-[10px] text-zinc-400">{feedbackMsg.type === 'error' ? 'Ocurrió un error' : 'Sincronizado en tiempo real'}</p>
          </div>
        </div>
      )}

      {/* ── BARRA LATERAL DESKTOP (SIDEBAR) ─────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-64 xl:w-72 shrink-0 border-r border-white/[0.08] bg-[#14161f]/95 dark:bg-[#12141a]/95 backdrop-blur-xl h-screen sticky top-0 z-30 transition-colors duration-200">
        {/* Encabezado de marca y negocio */}
        <div className="p-5 border-b border-white/[0.08] space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-zinc-950 shadow-lg shadow-amber-500/20 font-black shrink-0">
              <Tv className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-black text-white tracking-tight flex items-center gap-1.5">
                ConvierTV <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">PRO</span>
              </span>
              <p className="text-[10px] text-zinc-400">Panel de Administración</p>
            </div>
          </div>

          {/* Tarjeta del negocio actual */}
          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full shrink-0 overflow-hidden border border-white/10 bg-zinc-800 flex items-center justify-center shadow-sm">
                {currentTenant.logoUrl ? (
                  <img
                    src={currentTenant.logoUrl}
                    alt={currentTenant.businessName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <StoreIcon className="w-5 h-5 text-zinc-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-white truncate" title={currentTenant.businessName}>
                  {currentTenant.businessName}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(currentTenant.licenseKey)}
                    className="text-[10px] text-zinc-400 hover:text-amber-400 font-mono flex items-center gap-1 transition group"
                    title="Clic para copiar PIN / Licencia"
                  >
                    <span>{currentTenant.licenseKey}</span>
                    {copiedCode === currentTenant.licenseKey ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-[10px] border-t border-white/[0.04]">
              <span className="text-zinc-500 font-medium">Estado:</span>
              {isLicenseExpired ? (
                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" /> Vencida
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Activa
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Lista de navegación principal */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 text-[10px] font-black uppercase tracking-wider text-zinc-500">Módulos</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || ((activeTab === 'banners' || activeTab === 'mobile') && item.id === 'marketing');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-black transition-all group ${
                  isActive
                    ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 shrink-0 ${
                      isActive ? 'text-zinc-950' : 'text-zinc-400 group-hover:text-amber-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                      isActive
                        ? 'bg-zinc-950/20 text-zinc-950'
                        : item.badgeColor || 'bg-white/[0.08] text-zinc-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 pb-2 px-3">
            <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Transmisión en Vivo</p>
          </div>

          <Link
            href={`/tv/${currentTenant.slug}`}
            target="_blank"
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/[0.06] transition group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Tv className="w-4 h-4 text-amber-400 group-hover:scale-110 transition shrink-0" />
              <span className="truncate">Abrir Smart TV</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300 shrink-0" />
          </Link>

          <Link
            href={`/m/${currentTenant.slug}`}
            target="_blank"
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/[0.06] transition group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Smartphone className="w-4 h-4 text-amber-400 group-hover:scale-110 transition shrink-0" />
              <span className="truncate">Ver Menú QR</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300 shrink-0" />
          </Link>
        </nav>

        {/* Pie de barra lateral */}
        <div className="p-3.5 border-t border-white/[0.08] space-y-2.5">
          {isLicenseExpired && (
            <a
              href={getRenewalWhatsAppUrl(currentTenant.businessName, currentTenant.licenseKey)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-[11px] font-black flex items-center justify-center gap-1.5 shadow-lg shadow-rose-500/20 transition"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Renovar por WhatsApp
            </a>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/m/${currentTenant.slug}`}
              target="_blank"
              className="flex items-center justify-center gap-1.5 py-2 px-1 rounded-xl bg-white/[0.04] hover:bg-amber-500/10 hover:text-amber-400 hover:border-amber-500/20 text-zinc-300 text-[10px] font-bold transition border border-white/[0.04]"
              title="Ver Catálogo QR Móvil"
            >
              <QrCode className="w-3.5 h-3.5 text-amber-400" /> Menú QR
            </Link>
            <button
              onClick={onLock}
              className="flex items-center justify-center gap-1.5 py-2 px-1 rounded-xl bg-white/[0.04] hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/20 text-zinc-300 text-[10px] font-bold transition border border-white/[0.04]"
              title="Bloquear sesión de seguridad"
            >
              <Lock className="w-3.5 h-3.5 text-rose-400" /> Bloquear
            </button>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-zinc-400 font-medium">Tema visual</span>
            <ThemeToggle variant="pill" size="md" />
          </div>
        </div>
      </aside>

      {/* ── COLUMNA DE CONTENIDO PRINCIPAL ──────────────────────────────────── */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* HEADER SUPERIOR EN MÓVIL */}
        <header className="sticky top-0 z-30 lg:hidden bg-[#14161f]/95 backdrop-blur-xl border-b border-white/[0.08] px-4 py-3 shadow-md flex items-center justify-between transition-colors duration-200">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full flex-shrink-0 overflow-hidden border border-white/10 bg-zinc-800 flex items-center justify-center shadow-sm">
              {currentTenant.logoUrl ? (
                <img
                  src={currentTenant.logoUrl}
                  alt={currentTenant.businessName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <StoreIcon className="w-5 h-5 text-zinc-400" />
              )}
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

        {/* HEADER SUPERIOR EN DESKTOP (BARRA DE TÍTULO Y ACCIONES CONTEXTUALES) */}
        <header className="sticky top-0 z-20 hidden lg:flex items-center justify-between border-b border-white/[0.08] px-8 py-3.5 bg-[#14161f]/80 dark:bg-[#12141a]/80 backdrop-blur-xl transition-colors duration-200">
          <div>
            <h1 className="text-base font-black text-white tracking-tight">
              {activeNavItem.label}
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              {activeNavItem.description}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Botones de acción contextuales según pestaña activa */}
            {activeTab === 'products' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenCategoryModal()}
                  className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white text-xs font-bold border border-white/[0.08] transition flex items-center gap-1.5 active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-400" /> Nueva Categoría
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenProductModal()}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition flex items-center gap-1.5 active:scale-95"
                >
                  <Plus className="w-4 h-4" /> Nuevo Producto
                </button>
              </div>
            )}

            {activeTab === 'screens' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTvWizardOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-black transition flex items-center gap-1.5 active:scale-95"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Configurar TV (Paso a Paso)
                </button>
                {screens.length >= 2 && !activeFusionGroup && (
                  <button
                    type="button"
                    onClick={handleOpenFusionModal}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition flex items-center gap-1.5 active:scale-95"
                  >
                    <Layers className="w-4 h-4" /> Fusionar Pantallas
                  </button>
                )}
              </div>
            )}

            {(activeTab === 'marketing' || activeTab === 'banners' || activeTab === 'mobile') && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/[0.08]">
                  Cupo de Banners: <strong className="text-amber-400 font-mono font-black">{banners.length}</strong> / <span className="font-mono">{currentTenant.maxBanners}</span>
                </span>
                <Link
                  href={`/m/${currentTenant.slug}`}
                  target="_blank"
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition flex items-center gap-1.5 active:scale-95"
                >
                  <Smartphone className="w-4 h-4" /> Probar Menú QR
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            )}

            {activeTab === 'stats' && (
              <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-white/[0.06] text-zinc-300 border border-white/[0.08] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                Últimos 30 días
              </span>
            )}

            {activeTab === 'settings' && (
              <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-white/[0.06] text-zinc-300 border border-white/[0.08] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Configuración del Negocio
              </span>
            )}

            <div className="h-6 w-px bg-white/[0.1] mx-1" />
            <ThemeToggle variant="pill" size="md" />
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
            tab?: 'products' | 'screens';
          }[] = [
            {
              num: 1,
              done: hasCategories,
              label: 'Crea tu primera categoría',
              desc: 'Agrupa tus productos (ej. Desayunos, Bebidas, Postres). Sin categoría no puedes agregar productos.',
              action: () => { setActiveTab('products'); },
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

          // Si ya se completaron los 3 pasos, persistir de por vida en localStorage y ocultar el bloque
          if (allDone) {
            if (typeof window !== 'undefined') {
              localStorage.setItem(`onboarding-completed-${currentTenant.id}`, '1');
            }
            return null;
          }

          const handleDismiss = () => {
            if (typeof window !== 'undefined') {
              localStorage.setItem(`onboarding-dismissed-${currentTenant.id}`, '1');
              sessionStorage.setItem(`onboarding-dismissed-${currentTenant.id}`, '1');
            }
            setShowOnboarding(false);
          };

          return (
            <div className="bg-gradient-to-r from-amber-500/10 to-amber-600/5 border-b border-amber-500/20 px-4 py-4">
              <div className="max-w-4xl mx-auto">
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {steps.map((step) => (
                    <div
                      key={step.num}
                      className={`flex flex-col justify-between p-3 rounded-2xl border transition ${
                        step.done
                          ? 'bg-emerald-500/5 border-emerald-500/20'
                          : 'bg-white/[0.03] border-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 mb-2">
                        {/* Indicador */}
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5 ${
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
                            <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">{step.desc}</p>
                          )}
                        </div>
                      </div>

                      {/* Botón de acción */}
                      {!step.done && step.action && (
                        <button
                          onClick={step.action}
                          className="w-full mt-2 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-[11px] font-black transition active:scale-95 text-center"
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
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-28 lg:pb-8 max-w-7xl w-full mx-auto space-y-6">
          {/* ============================================================== */}
          {/* PESTAÑA 1: PRODUCTOS & CATÁLOGO                                */}
          {/* ============================================================== */}
          {activeTab === 'products' && (
            <CatalogTab
              categories={categories}
              products={products}
              filteredProducts={filteredProducts}
              productSearch={productSearch}
              setProductSearch={setProductSearch}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              selectedCatFilter={selectedCatFilter}
              setSelectedCatFilter={setSelectedCatFilter}
              filtersOpen={filtersOpen}
              setFiltersOpen={setFiltersOpen}
              daypartingOpen={daypartingOpen}
              setDaypartingOpen={setDaypartingOpen}
              dndSensors={dndSensors}
              handleCategoryDragEnd={handleCategoryDragEnd}
              handleProductDragEnd={handleProductDragEnd}
              handleOpenProductModal={handleOpenProductModal}
              handleOpenCategoryModal={handleOpenCategoryModal}
              handleOpenScheduleModal={handleOpenScheduleModal}
              handleDeleteCategory={handleDeleteCategory}
              handleToggleFeatured={handleToggleFeatured}
              handleToggleAvailable={handleToggleAvailable}
              setProductToDelete={setProductToDelete}
            />
          )}

          {/* ============================================================== */}
          {/* PESTAÑA 2: CONTROL DE SMART TVS (PANTALLAS)                    */}
          {/* ============================================================== */}
          {activeTab === 'screens' && (
            <ScreensTab
              screens={screens}
              setScreens={setScreens}
              currentScreen={currentScreen}
              currentTenant={currentTenant}
              slug={slug}
              activeFusionGroup={activeFusionGroup}
              fusedScreens={fusedScreens}
              screenSubTab={screenSubTab}
              setScreenSubTab={setScreenSubTab}
              updatingScreen={updatingScreen}
              showTvPreview={showTvPreview}
              setShowTvPreview={setShowTvPreview}
              copiedCode={copiedCode}
              categories={categories}
              products={products}
              setTvWizardOpen={setTvWizardOpen}
              handleOpenFusionModal={handleOpenFusionModal}
              setFusionSimulatorOpen={setFusionSimulatorOpen}
              handleDissolveFusion={handleDissolveFusion}
              setSelectedScreenId={setSelectedScreenId}
              checkLicenseGuard={checkLicenseGuard}
              loadData={loadData}
              triggerFeedback={triggerFeedback}
              handleUpdateCurrentScreen={handleUpdateCurrentScreen}
              setScreenToDelete={setScreenToDelete}
              handleChangeDisplayMode={handleChangeDisplayMode}
              handleCopyCode={handleCopyCode}
              handleUnpairScreen={handleUnpairScreen}
            />
          )}

          {/* ============================================================== */}
          {/* PESTAÑA 3: MARKETING & PROMOCIONES (BANNERS + POP-UP QR)       */}
          {/* ============================================================== */}
          {(activeTab === 'marketing' || activeTab === 'banners' || activeTab === 'mobile') && (
            <MarketingTab
              currentTenant={currentTenant}
              banners={banners}
              products={products}
              marketingSubTab={marketingSubTab}
              setMarketingSubTab={setMarketingSubTab}
              bannerTitle={bannerTitle}
              setBannerTitle={setBannerTitle}
              newBannerUrl={newBannerUrl}
              setNewBannerUrl={setNewBannerUrl}
              bannerOrientation={bannerOrientation}
              setBannerOrientation={setBannerOrientation}
              bannerError={bannerError}
              handleAddBanner={handleAddBanner}
              handleToggleBanner={handleToggleBanner}
              handleDeleteBanner={handleDeleteBanner}
              handleBannerDragEnd={handleBannerDragEnd}
              dndSensors={dndSensors}
              mobilePromo={mobilePromo}
              setMobilePromo={setMobilePromo}
              handleSaveMobilePromo={handleSaveMobilePromo}
              triggerFeedback={triggerFeedback}
            />
          )}

          {/* ============================================================== */}
          {/* PESTAÑA 4: ESTADÍSTICAS & MÉTRICAS EN VIVO                     */}
          {/* ============================================================== */}
          {activeTab === 'stats' && (
            <StatsTab
              currentTenant={currentTenant}
              products={products}
              categories={categories}
              screens={screens}
              dailyQrScans={dailyQrScans}
              licenseInfo={licenseInfo}
              isLicenseExpired={isLicenseExpired}
              copiedCode={copiedCode}
              handleCopyCode={handleCopyCode}
            />
          )}

          {/* ============================================================== */}
          {/* PESTAÑA 5: AJUSTES & MEMBRESÍA                                 */}
          {/* ============================================================== */}
          {activeTab === 'settings' && (
            <SettingsTab
              currentTenant={currentTenant}
              screens={screens}
              banners={banners}
              products={products}
              logoInput={logoInput}
              setLogoInput={setLogoInput}
              logoPreviewTheme={logoPreviewTheme}
              setLogoPreviewTheme={setLogoPreviewTheme}
              isSavingLogo={isSavingLogo}
              isUploadingLogo={isUploadingLogo}
              logoUploadError={logoUploadError}
              setLogoUploadError={setLogoUploadError}
              logoDimensions={logoDimensions}
              handleLogoFileChange={handleLogoFileChange}
              handleSaveLogo={handleSaveLogo}
              showAdminPin={showAdminPin}
              setShowAdminPin={setShowAdminPin}
              newPinInput={newPinInput}
              setNewPinInput={setNewPinInput}
              isChangingPin={isChangingPin}
              pinChangeOpen={pinChangeOpen}
              setPinChangeOpen={setPinChangeOpen}
              pinError={pinError}
              setPinError={setPinError}
              handleUpdatePin={handleUpdatePin}
              copiedCode={copiedCode}
              handleCopyCode={handleCopyCode}
              onLock={onLock}
            />
          )}
        
      </main>
      </div>

      {/* ============================================================== */}
      {/* BARRA DE NAVEGACIÓN INFERIOR TIPO APP (SOLO MÓVIL)             */}
      {/* ============================================================== */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 dark:bg-[#12141a]/95 backdrop-blur-2xl border-t border-zinc-200 dark:border-white/[0.08] shadow-[0_-10px_30px_rgba(0,0,0,0.1)] dark:shadow-[0_-10px_30px_rgba(0,0,0,0.6)] px-2 py-2">
        <div className="max-w-xl mx-auto flex items-center justify-around gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || ((activeTab === 'banners' || activeTab === 'mobile') && item.id === 'marketing');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all ${
                  isActive
                    ? 'text-amber-500 dark:text-amber-400 font-black bg-amber-500/15'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1 -right-2 text-[9px] font-black px-1.5 py-0.2 rounded-full bg-amber-500 text-zinc-950">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] mt-1 tracking-tight">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ============================================================== */}
      {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN DE PRODUCTO               */}
      {/* ============================================================== */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#181a24] border border-white/[0.1] rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">¿Eliminar producto?</h3>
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
      {/* MODAL CREAR / EDITAR PRODUCTO (MULTI-GIRO + PRESETS)           */}
      {/* ============================================================== */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#181a24] border border-white/[0.1] rounded-3xl max-w-4xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div>
                <h3 className="text-base font-black text-white">
                  {editingProduct ? 'Editar Producto' : 'Nuevo Producto / Artículo'}
                </h3>
                <p className="text-xs text-zinc-400">Aparecerá en Smart TVs y en el catálogo móvil QR</p>
              </div>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white flex items-center justify-center transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* COLUMNA IZQUIERDA: Campos de texto */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Nombre del Producto / Artículo:</label>
                  <input
                    type="text"
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                    placeholder="Ej. Tenis Deportivos, Café Americano, Paracetamol 500mg, Refresco 600ml..."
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

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1">
                      Departamento / Categoría: <span className="text-rose-400 font-bold">*</span>
                    </label>
                    {categories.length === 0 ? (
                      <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-2">
                        <p className="text-xs text-rose-300 font-black flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                          No tienes ninguna categoría creada aún
                        </p>
                        <p className="text-[11px] text-zinc-300 leading-snug">
                          El sistema no permite crear productos sin antes registrar al menos una categoría o departamento.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setProductModalOpen(false);
                            handleOpenCategoryModal();
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs transition active:scale-95 flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" /> Crear Primera Categoría
                        </button>
                      </div>
                    ) : (
                      <select
                        value={prodForm.categoryId || categories[0]?.id}
                        onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                        className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                        required
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-zinc-300">Etiqueta Especial (Badge):</label>
                      <span className="text-[10px] text-zinc-500">Opcional</span>
                    </div>
                    <input
                      type="text"
                      value={prodForm.badge}
                      onChange={(e) => setProdForm({ ...prodForm, badge: e.target.value })}
                      className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white uppercase focus:outline-none focus:border-amber-400"
                      placeholder="Ej. OFERTA, NUEVO, 2x1, RECOMENDADO"
                    />

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {BADGE_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            setProdForm({ ...prodForm, badge: prodForm.badge === preset ? '' : preset })
                          }
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition ${
                            prodForm.badge === preset
                              ? 'bg-amber-500 text-zinc-950 font-black shadow-sm'
                              : 'bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 border border-white/[0.08]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Descripción / Especificaciones:</label>
                  <textarea
                    value={prodForm.description}
                    onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                    rows={2}
                    className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                    placeholder="Describe especificaciones, presentación, ingredientes, tallas o detalles relevantes..."
                  />
                </div>

                <div className="space-y-2.5 pt-3 border-t border-white/[0.08]">
                  <p className="text-[11px] font-black uppercase tracking-wider text-zinc-400">Canales de Visualización:</p>

                  <label className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition ${
                    prodForm.isFeatured
                      ? 'bg-blue-500/15 border-blue-500/40'
                      : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05]'
                  }`}>
                    <input
                      type="checkbox"
                      checked={prodForm.isFeatured}
                      onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                      className="w-4 h-4 rounded accent-blue-500 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-black text-white flex items-center gap-1.5">
                        <Tv className="w-3.5 h-3.5 text-blue-400" /> Proyectar en Pantalla Smart TV
                      </span>
                      <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">
                        Rotará en el carrusel de tus pantallas físicas en el local (ideal para ofertas y combos estrella).
                      </p>
                    </div>
                  </label>

                  <label className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition ${
                    prodForm.isAvailable
                      ? 'bg-amber-500/15 border-amber-500/40'
                      : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05]'
                  }`}>
                    <input
                      type="checkbox"
                      checked={prodForm.isAvailable}
                      onChange={(e) => setProdForm({ ...prodForm, isAvailable: e.target.checked })}
                      className="w-4 h-4 rounded accent-amber-500 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-black text-white flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-amber-400" /> Disponible en Catálogo QR Móvil
                      </span>
                      <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">
                        Visible para clientes que escaneen el código QR desde su celular (inventario general).
                      </p>
                    </div>
                  </label>

                  <label className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition ${
                    prodForm.isMonthlyPromo
                      ? 'bg-purple-500/15 border-purple-500/40'
                      : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05]'
                  }`}>
                    <input
                      type="checkbox"
                      checked={prodForm.isMonthlyPromo}
                      onChange={(e) => setProdForm({ ...prodForm, isMonthlyPromo: e.target.checked })}
                      className="w-4 h-4 rounded accent-purple-500 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-black text-white flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Destacar en sección "🔥 Promos del Mes" del Catálogo QR
                      </span>
                      <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">
                        Se agrupará en el filtro especial de ofertas en el celular del cliente y rotará en tu Smart TV física.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* COLUMNA DERECHA: Imagen sticky y botones de acción */}
              <div className="md:col-span-5 space-y-4 md:sticky md:top-0">
                <MediaUpload
                  label="Fotografía del Producto"
                  value={prodForm.imageUrl}
                  onChange={(url) => setProdForm({ ...prodForm, imageUrl: url })}
                  accept="image"
                  helpText="Toma una foto con tu celular o elige una imagen desde tu dispositivo (PNG, JPG o WebP)."
                  required
                />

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
                    disabled={categories.length === 0 || isSavingProduct}
                    className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2"
                  >
                    {isSavingProduct ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-zinc-950" />
                        <span>Guardando...</span>
                      </>
                    ) : (
                      editingProduct ? 'Guardar Cambios' : 'Crear Producto'
                    )}
                  </button>
                </div>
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
                  {editingCategory ? 'Editar Turno / Categoría' : 'Nueva Categoría / Departamento'}
                </h3>
                <p className="text-xs text-zinc-400">Organiza productos, departamentos y horarios</p>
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
                <label className="text-xs font-bold text-zinc-300 block mb-1">Nombre de la Categoría o Departamento:</label>
                <input
                  type="text"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  placeholder="Ej. Calzado / Bebidas / Medicamentos / Electrónica"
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
                  disabled={isSavingCategory}
                  className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2"
                >
                  {isSavingCategory ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-zinc-950" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    editingCategory ? 'Guardar Cambios' : 'Crear Categoría'
                  )}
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
                Se eliminará <strong className="text-white">&quot;{categoryToDelete.name}&quot;</strong>. Los productos asignados quedarán sin categoría.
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
                <ToggleSwitch
                  checked={scheduleForm.allDay}
                  onChange={(val) => setScheduleForm({ ...scheduleForm, allDay: val, timeStart: '', timeEnd: '' })}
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
                  disabled={isSavingSchedule}
                  className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition active:scale-95 flex items-center justify-center gap-2"
                >
                  {isSavingSchedule ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-zinc-950" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    'Guardar Turno'
                  )}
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
          <div className="bg-[#181a24] border border-white/[0.1] rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Fusionar Pantallas</h3>
                  <p className="text-xs text-zinc-400">Une 2–4 pantallas en un sistema coordinado</p>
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

            <div className="space-y-5">
              {/* PASO 1: Selección de pantallas */}
              <div>
                <p className="text-xs font-bold text-zinc-300 block mb-2 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-black flex items-center justify-center shrink-0">1</span>
                  Selecciona las pantallas a fusionar:
                  <span className="text-zinc-500 font-normal ml-1">(2–4 pantallas, de izquierda a derecha)</span>
                </p>
                <div className="space-y-1.5">
                  {screens.map((sc) => {
                    const isChecked = selectedScreensToFuse.includes(sc.id);
                    const order = selectedScreensToFuse.indexOf(sc.id) + 1;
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
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition flex-shrink-0 ${
                            isChecked ? 'bg-amber-500 border-amber-500 text-zinc-950' : 'border-zinc-600'
                          }`}>
                            {isChecked ? order : ''}
                          </div>
                          <div>
                            <span className="text-xs font-bold">{sc.screenName}</span>
                            <span className="text-[10px] text-zinc-500 ml-2 font-mono">{sc.pairingCode}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${sc.isPaired ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-500 bg-zinc-800'}`}>
                            {sc.isPaired ? '● Online' : '○ Offline'}
                          </span>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                if (selectedScreensToFuse.length >= 4) {
                                  triggerFeedback('Máximo 4 pantallas por grupo de fusión', 'error');
                                  return;
                                }
                                setSelectedScreensToFuse([...selectedScreensToFuse, sc.id]);
                              } else {
                                setSelectedScreensToFuse(selectedScreensToFuse.filter((id) => id !== sc.id));
                              }
                            }}
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                        </div>
                      </label>
                    );
                  })}
                </div>
                {/* Preview visual del muro de pantallas */}
                {selectedScreensToFuse.length >= 2 && (
                  <div className="mt-3 p-3 rounded-2xl bg-black/40 border border-white/[0.05]">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Vista previa del muro:</p>
                    <div className="flex items-center gap-1 justify-center">
                      {selectedScreensToFuse.map((id, i) => {
                        const sc = screens.find(s => s.id === id);
                        return (
                          <React.Fragment key={id}>
                            <div className="flex flex-col items-center gap-1">
                              <div className="relative w-12 h-8 rounded bg-amber-500/20 border-2 border-amber-500/50 flex items-center justify-center shadow-lg">
                                <Tv className="w-4 h-4 text-amber-400" />
                                <span className="absolute -top-2 -right-1.5 w-4 h-4 rounded-full bg-amber-500 text-zinc-950 text-[9px] font-black flex items-center justify-center shadow">{i+1}</span>
                              </div>
                              <span className="text-[9px] text-zinc-400 max-w-[3rem] truncate text-center font-medium">{sc?.screenName}</span>
                            </div>
                            {i < selectedScreensToFuse.length - 1 && (
                              <div className="w-4 h-0.5 bg-amber-500/40 mb-4 flex-shrink-0" />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* PASO 2: Modo de fusión con ilustraciones */}
              <div>
                <p className="text-xs font-bold text-zinc-300 block mb-3 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-black flex items-center justify-center shrink-0">2</span>
                  Elige el modo de sincronización:
                </p>
                <div className="space-y-2.5">

                  {/* MODO 1: Secciones por Categoría (como Starbucks / cafetería) */}
                  <button
                    type="button"
                    onClick={() => setSelectedFusionLayout('category_split')}
                    className={`w-full p-3.5 rounded-2xl border text-left transition group ${
                      selectedFusionLayout === 'category_split'
                        ? 'bg-amber-500/15 border-amber-500 text-white ring-1 ring-amber-500/30'
                        : 'bg-[#12141c] border-white/[0.06] text-zinc-400 hover:border-white/[0.18]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Ilustración: Secciones de menú */}
                      <div className="flex-shrink-0 flex gap-0.5 items-stretch h-10">
                        {[
                          { bg: 'bg-blue-500', lines: ['w-full', 'w-3/4', 'w-full', 'w-2/3', 'w-full'] },
                          { bg: 'bg-rose-500', lines: ['w-full', 'w-2/3', 'w-full', 'w-3/4', 'w-1/2'] },
                          { bg: 'bg-emerald-500', lines: ['w-full', 'w-full', 'w-2/3', 'w-full', 'w-3/4'] },
                        ].map((col, ci) => (
                          <div key={ci} className={`w-7 rounded-sm ${col.bg}/20 border ${col.bg}/40 flex flex-col gap-0.5 p-1 ${selectedFusionLayout === 'category_split' ? 'opacity-100' : 'opacity-40 group-hover:opacity-70'} transition`}>
                            <div className={`h-1.5 rounded-full ${col.bg}/70 ${col.lines[0]}`} />
                            {col.lines.slice(1).map((w, i) => <div key={i} className={`h-1 rounded-full ${col.bg}/35 ${w}`} />)}
                          </div>
                        ))}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-black flex items-center gap-1.5 ${selectedFusionLayout === 'category_split' ? 'text-amber-400' : 'text-zinc-300 group-hover:text-zinc-100'}`}>
                          <LayoutGrid className="w-3.5 h-3.5 shrink-0" /> Menú por Secciones / Departamentos
                          <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-black uppercase tracking-wide shrink-0">⭐ Recomendado</span>
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                          Cada TV muestra una categoría diferente: <strong className="text-zinc-300">Cookies · Promo del Día · Café · Bebidas</strong>. Funciona como el sistema de Starbucks y McDonald's.
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* MODO 2: Complementario (Catálogo + Video + QR) */}
                  <button
                    type="button"
                    onClick={() => setSelectedFusionLayout('complementary')}
                    className={`w-full p-3.5 rounded-2xl border text-left transition group ${
                      selectedFusionLayout === 'complementary'
                        ? 'bg-amber-500/15 border-amber-500 text-white ring-1 ring-amber-500/30'
                        : 'bg-[#12141c] border-white/[0.06] text-zinc-400 hover:border-white/[0.18]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Ilustración: Menú | Video | Promo & QR */}
                      <div className={`flex-shrink-0 flex gap-0.5 items-stretch h-10 transition ${selectedFusionLayout === 'complementary' ? 'opacity-100' : 'opacity-40 group-hover:opacity-70'}`}>
                        <div className="w-7 h-10 rounded-sm bg-zinc-600/40 border border-zinc-500/50 flex flex-col gap-0.5 p-1">
                          <div className="h-1 rounded-full bg-zinc-300/50 w-full" />
                          <div className="h-1 rounded-full bg-zinc-300/30 w-2/3" />
                          <div className="h-1 rounded-full bg-zinc-300/30 w-3/4" />
                          <div className="h-1 rounded-full bg-zinc-300/30 w-1/2" />
                          <div className="h-1 rounded-full bg-zinc-300/30 w-full" />
                        </div>
                        <div className="w-9 h-10 rounded-sm bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
                          <Play className="w-4 h-4 text-rose-400 fill-rose-400" />
                        </div>
                        <div className="w-7 h-10 rounded-sm bg-emerald-600/20 border border-emerald-500/40 flex flex-col gap-0.5 p-1 items-center justify-center">
                          <QrCode className="w-4 h-4 text-emerald-400" />
                          <div className="h-1 rounded-full bg-emerald-400/40 w-full" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-black flex items-center gap-1.5 ${selectedFusionLayout === 'complementary' ? 'text-amber-400' : 'text-zinc-300 group-hover:text-zinc-100'}`}>
                          <Sparkles className="w-3.5 h-3.5 shrink-0" /> Complementario: Catálogo + Video + QR
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                          Izquierda: Catálogo principal · Centro: Video o YouTube en bucle · Derecha: Ofertas destacadas + QR grande para escanear.
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* MODO 3: Videowall Panorámico */}
                  <button
                    type="button"
                    onClick={() => setSelectedFusionLayout('panoramic')}
                    className={`w-full p-3.5 rounded-2xl border text-left transition group ${
                      selectedFusionLayout === 'panoramic'
                        ? 'bg-amber-500/15 border-amber-500 text-white ring-1 ring-amber-500/30'
                        : 'bg-[#12141c] border-white/[0.06] text-zinc-400 hover:border-white/[0.18]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Ilustración: Imagen continua dividida en 3 */}
                      <div className={`flex-shrink-0 flex items-stretch h-10 transition ${selectedFusionLayout === 'panoramic' ? 'opacity-100' : 'opacity-40 group-hover:opacity-70'}`}>
                        <div className="w-7 h-10 rounded-l-sm bg-gradient-to-r from-purple-700/50 to-purple-600/50 border border-purple-500/50 border-r-0" />
                        <div className="w-7 h-10 bg-gradient-to-r from-purple-600/50 via-purple-500/70 to-purple-600/50 border-y border-purple-500/50" />
                        <div className="w-7 h-10 rounded-r-sm bg-gradient-to-r from-purple-600/50 to-purple-700/50 border border-purple-500/50 border-l-0" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-black flex items-center gap-1.5 ${selectedFusionLayout === 'panoramic' ? 'text-amber-400' : 'text-zinc-300 group-hover:text-zinc-100'}`}>
                          <Monitor className="w-3.5 h-3.5 shrink-0" /> Videowall Panorámico Continuo
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                          Un solo banner o video ultrawide que se expande a través de todas las pantallas. Máximo impacto visual en eventos, lobbies y tiendas flagship.
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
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
                  className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 font-black text-xs shadow-lg shadow-amber-500/20 transition active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Activar Fusión ({selectedScreensToFuse.length} {selectedScreensToFuse.length === 1 ? 'TV' : 'TVs'})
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
            <div className={`w-full max-w-6xl grid gap-2 h-[420px] ${
              fusedScreens.length === 2 ? 'grid-cols-2' :
              fusedScreens.length === 4 ? 'grid-cols-4' :
              'grid-cols-3'
            }`}>
              {fusedScreens.map((fs) => (
                <div key={fs.id} className="h-full rounded-2xl overflow-hidden border-2 border-zinc-800 bg-zinc-950 shadow-2xl relative">
                  <div className="absolute top-2 left-2 z-20 px-2 py-1 rounded-lg bg-black/80 backdrop-blur-md text-[10px] font-black text-amber-400 border border-white/[0.1] shadow">
                    {fs.screenName}
                  </div>
                  <iframe
                    src={`/tv/${slug}?screenId=${fs.id}`}
                    title={fs.screenName}
                    className="border-0 pointer-events-none origin-top-left"
                    style={{ width: '166.66%', height: '166.66%', transform: 'scale(0.6)', transformOrigin: 'top left' }}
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

      <ConfirmDialog
        open={unpairConfirmId !== null}
        title="¿Desvincular pantalla?"
        description="La TV volverá a solicitar el código para mostrar contenido."
        confirmLabel="Sí, desvincular"
        variant="warning"
        icon={<Unlink className="w-6 h-6" />}
        onConfirm={() => {
          if (unpairConfirmId) {
            handleUnpairScreenConfirmed(unpairConfirmId);
          }
        }}
        onCancel={() => setUnpairConfirmId(null)}
      />

      <ConfirmDialog
        open={dissolveConfirmGroupId !== null}
        title="¿Separar pantallas fusionadas?"
        description="Volverán a funcionar de manera independiente con sus configuraciones individuales."
        confirmLabel="Sí, separar"
        variant="warning"
        icon={<Layers className="w-6 h-6" />}
        onConfirm={() => {
          if (dissolveConfirmGroupId) {
            handleDissolveFusionConfirmed(dissolveConfirmGroupId);
          }
        }}
        onCancel={() => setDissolveConfirmGroupId(null)}
      />

      <ConfirmDialog
        open={bannerToDelete !== null}
        title="¿Eliminar banner publicitario?"
        description="El banner se eliminará de la rotación permanentemente."
        confirmLabel="Sí, eliminar"
        variant="danger"
        onConfirm={() => {
          handleDeleteBannerConfirmed();
        }}
        onCancel={() => setBannerToDelete(null)}
      />

      {/* ASISTENTE PASO A PASO PARA SMART TVS */}
      <TvSetupWizard
        open={tvWizardOpen}
        onClose={() => setTvWizardOpen(false)}
        screen={currentScreen}
        tenantSlug={slug}
        categories={categories}
        onUpdateScreen={handleUpdateCurrentScreen}
      />
    </div>
  );
}
