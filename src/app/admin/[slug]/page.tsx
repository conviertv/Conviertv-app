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
import { Loader2 } from 'lucide-react';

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

  const triggerFeedback = (msg: string, type: 'success' | 'error' = 'success') => {
    setFeedbackMsg({ text: msg, type });
    setTimeout(() => setFeedbackMsg(null), 3500);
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
        triggerFeedback('Producto actualizado correctamente');
      } else {
        const data = await res.json().catch(() => ({}));
        triggerFeedback(data.error || 'Error al actualizar producto', 'error');
        return;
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
        triggerFeedback('Producto agregado al catálogo');
      } else {
        const data = await res.json().catch(() => ({}));
        triggerFeedback(data.error || 'Error al agregar producto', 'error');
        return;
      }
    }
    await loadData();
    setProductModalOpen(false);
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

  const handleDeleteBanner = (bannerId: string, title?: string) => {
    if (!checkLicenseGuard()) return;
    setBannerToDelete({ id: bannerId, title });
  };

  const handleDeleteBannerConfirmed = async () => {
    if (!bannerToDelete) return;
    const { id, title } = bannerToDelete;
    setBannerToDelete(null);
    await fetch(`/api/banners/${id}`, { method: 'DELETE' });
    await loadData();
    triggerFeedback(title ? `"${title}" eliminado` : 'Banner eliminado');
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
      {/* TOAST DE FEEDBACK MODERNO */}
      {feedbackMsg && (
        <div className={`fixed top-5 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-50 flex items-center gap-3 backdrop-blur-xl border text-white px-4 py-3 rounded-2xl shadow-2xl shadow-black/40 transition-all duration-300 animate-in slide-in-from-top-3 fade-in ${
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
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0 overflow-hidden">
                {currentTenant.logoUrl ? (
                  <img src={currentTenant.logoUrl} alt={currentTenant.businessName} className="w-full h-full object-contain p-0.5" />
                ) : (
                  <StoreIcon className="w-4 h-4" />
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
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-500 flex-shrink-0 overflow-hidden">
              {currentTenant.logoUrl ? (
                <img src={currentTenant.logoUrl} alt={currentTenant.businessName} className="w-full h-full object-contain p-0.5" />
              ) : (
                <StoreIcon className="w-5 h-5" />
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
          <div className="space-y-5">
            {/* HEADER MÓVIL (En desktop ya se muestra en la barra superior unificada) */}
            <div className="flex items-center justify-between lg:hidden">
              <div>
                <h2 className="text-lg font-black text-white">Productos & Catálogo</h2>
                <p className="text-xs text-zinc-400">Gestiona inventario, precios y departamentos de venta</p>
              </div>
              <button
                onClick={() => handleOpenProductModal()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg transition active:scale-95"
              >
                <Plus className="w-4 h-4" /> Nuevo Producto
              </button>
            </div>

            {/* SECCIÓN: CATEGORÍAS / DEPARTAMENTOS */}
            <div className="p-4 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-black text-white">Departamentos & Categorías</h3>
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
                  <p className="text-xs text-zinc-500">Sin categorías. Crea una para organizar tus productos o departamentos.</p>
                </div>
              ) : (
                <DndContext sensors={dndSensors} collisionDetection={closestCenter} onDragEnd={handleCategoryDragEnd}>
                  <SortableContext items={categories.map((c) => c.id)} strategy={verticalListSortingStrategy}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {categories.map((cat, idx) => {
                        const count = products.filter((p) => p.categoryId === cat.id).length;
                        return (
                          <SortableItem key={cat.id} id={cat.id}>
                            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#12141c] border border-white/[0.06] hover:border-white/[0.12] transition group">
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-7 h-7 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center flex-shrink-0 cursor-grab active:cursor-grabbing">
                                  <Tag className="w-3.5 h-3.5 text-amber-400" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-white truncate">{cat.name}</p>
                                  <p className="text-[11px] text-zinc-500">{count} productos</p>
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
                          </SortableItem>
                        );
                      })}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>

            {/* DAYPARTING ACCORDION — Horarios de Turno */}
            <div className="rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setDaypartingOpen((v) => !v)}
                className="w-full flex items-center justify-between p-4 hover:bg-white/[0.02] transition"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-black text-white">Horarios & Turnos (Dayparting)</h3>
                  <span className="text-[11px] text-zinc-400 bg-white/[0.06] px-2 py-0.5 rounded-lg border border-white/[0.06]">
                    {categories.filter((c) => c.timeStart && c.timeEnd).length} programados
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${
                    daypartingOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {daypartingOpen && (
                <div className="px-4 pb-4 space-y-3">
                  {categories.length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-xs text-zinc-500">Crea categorías arriba para programar sus horarios.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {categories.map((category, idx) => {
                        const count = products.filter((p) => p.categoryId === category.id).length;
                        const hasSchedule = category.timeStart && category.timeEnd;
                        return (
                          <div
                            key={category.id}
                            className="p-4 rounded-2xl bg-[#12141c] border border-white/[0.06] flex items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-black text-white">{category.name}</h4>
                                <span className="text-[10px] text-zinc-400 bg-white/[0.06] px-1.5 py-0.5 rounded border border-white/[0.06]">
                                  {count} productos
                                </span>
                              </div>
                              {hasSchedule ? (
                                <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold">
                                  <Clock className="w-3 h-3" />
                                  <span>{category.timeStart} — {category.timeEnd}</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Todo el día</span>
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => handleOpenScheduleModal(category)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-amber-500/20 text-zinc-300 hover:text-amber-400 text-[11px] font-bold border border-white/[0.06] hover:border-amber-500/30 transition flex-shrink-0"
                            >
                              <Clock className="w-3 h-3" />
                              {hasSchedule ? 'Editar' : 'Programar'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] text-blue-300 leading-relaxed">
                      <strong>Dayparting:</strong> Las categorías con horario solo se muestran en TV durante ese rango. Sin horario = visible todo el día.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* BUSCADOR Y FILTROS */}
            <div className="space-y-2">
              {/* Row 1: búsqueda + accesos rápidos + toggle acordeón */}
              <div className="flex gap-2 items-center">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Buscar por nombre, descripción o etiqueta..."
                    className="w-full bg-[#181a24] border border-white/[0.08] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition"
                  />
                </div>

                {/* Chips rápidos — solo los más usados */}
                <div className="hidden sm:flex items-center gap-1.5">
                  {([
                    { id: 'all', label: 'Todos' },
                    { id: 'tv', label: '📺 TV' },
                    { id: 'out_of_stock', label: 'Agotados' },
                  ] as { id: typeof statusFilter; label: string }[]).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                        statusFilter === f.id
                          ? 'bg-amber-500 text-zinc-950 font-black shadow-sm'
                          : 'bg-white/[0.05] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.06]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Botón acordeón de filtros */}
                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition whitespace-nowrap flex-shrink-0 ${
                    filtersOpen || statusFilter !== 'all' || selectedCatFilter !== 'all'
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                      : 'bg-white/[0.05] border-white/[0.06] text-zinc-300 hover:bg-white/[0.08]'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  Filtros
                  {(statusFilter !== 'all' || selectedCatFilter !== 'all') && (
                    <span className="w-4 h-4 rounded-full bg-amber-500 text-zinc-950 text-[9px] font-black flex items-center justify-center">
                      {[statusFilter !== 'all' ? 1 : 0, selectedCatFilter !== 'all' ? 1 : 0].reduce((a, b) => a + b, 0)}
                    </span>
                  )}
                  <ChevronDown className={`w-3 h-3 transition-transform ${filtersOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {/* Acordeón expandible con todos los filtros */}
              {filtersOpen && (
                <div className="p-3.5 rounded-2xl bg-[#181a24] border border-white/[0.08] space-y-3 animate-in slide-in-from-top-1 duration-150">
                  {/* Filtros de estado */}
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider mr-1">Estado:</span>
                    {[
                      { id: 'all', label: `Todos (${products.length})` },
                      { id: 'tv', label: `📺 En TV (${products.filter((p) => p.isFeatured).length})` },
                      { id: 'qr_only', label: `📱 Solo QR (${products.filter((p) => !p.isFeatured && p.isAvailable).length})` },
                      { id: 'promo', label: `🏷️ Promos (${products.filter((p) => p.badge || p.originalPrice || p.isMonthlyPromo).length})` },
                      { id: 'available', label: `Disponibles (${products.filter((p) => p.isAvailable).length})` },
                      { id: 'out_of_stock', label: `Agotados (${products.filter((p) => !p.isAvailable).length})` },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id as typeof statusFilter)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                          statusFilter === tab.id
                            ? 'bg-amber-500 text-zinc-950 font-black shadow-sm'
                            : 'bg-white/[0.05] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.06]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Filtro por categoría */}
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none items-center">
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider mr-1 shrink-0">Depto:</span>
                    <button
                      onClick={() => setSelectedCatFilter('all')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                        selectedCatFilter === 'all'
                          ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                          : 'bg-[#12141c] text-zinc-400 hover:text-white border border-white/[0.08]'
                      }`}
                    >
                      Todas ({products.length})
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCatFilter(cat.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                          selectedCatFilter === cat.id
                            ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                            : 'bg-[#12141c] text-zinc-400 hover:text-white border border-white/[0.08]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>

                  {/* Limpiar filtros */}
                  {(statusFilter !== 'all' || selectedCatFilter !== 'all') && (
                    <button
                      onClick={() => { setStatusFilter('all'); setSelectedCatFilter('all'); }}
                      className="text-[11px] text-zinc-400 hover:text-white transition"
                    >
                      ✕ Limpiar filtros
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* LISTA DE PRODUCTOS EN GRID RESPONSIVO */}
            <DndContext sensors={dndSensors} collisionDetection={closestCenter} onDragEnd={handleProductDragEnd}>
              <SortableContext items={filteredProducts.map((p) => p.id)} strategy={verticalListSortingStrategy}>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
                  {filteredProducts.map((product, idx) => {
                    const catName = categories.find((c) => c.id === product.categoryId)?.name;
                    return (
                      <SortableItem key={product.id} id={product.id}>
                        <div
                          className={`p-4 rounded-3xl border transition flex flex-col justify-between gap-3 ${
                            product.isAvailable
                              ? 'bg-[#181a24] border-white/[0.08] shadow-sm hover:border-white/[0.16]'
                              : 'bg-[#181a24]/50 border-white/[0.04] opacity-65'
                          }`}
                        >
                          {/* FILA SUPERIOR: Foto + Información Principal + Reordenar */}
                          <div className="flex items-start gap-3 min-w-0">
                            {/* Botón de arrastre */}
                            <div className="flex flex-col gap-0.5 opacity-40 hover:opacity-100 transition flex-shrink-0 pt-0.5 cursor-grab active:cursor-grabbing">
                              <div className="w-5 h-5 flex items-center justify-center text-zinc-500 hover:text-white">
                                <span className="text-lg">⋮⋮</span>
                              </div>
                            </div>

                            {/* Foto del producto */}
                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[#14161f] flex-shrink-0 border border-white/[0.08] shadow-sm flex items-center justify-center p-1">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>

                      {/* Contenido: Nombre, Badges, Precio y Descripción */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-black text-white leading-snug line-clamp-2">
                          {product.name}
                        </h3>

                        {/* Badges de etiquetas y categorías */}
                        <div className="flex items-center gap-1.5 flex-wrap mt-1">
                          {product.badge && (
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
                              {product.badge}
                            </span>
                          )}
                          {catName && (
                            <span className="text-[10px] text-zinc-400 bg-white/[0.06] px-2 py-0.5 rounded-md border border-white/[0.08] truncate max-w-[140px]">
                              {catName}
                            </span>
                          )}
                          {product.isMonthlyPromo && (
                            <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded-md bg-purple-500/20 text-purple-400 border border-purple-500/30" title="Promoción destacada en Catálogo QR">
                              PROMO
                            </span>
                          )}
                        </div>

                        {/* Precios */}
                        <div className="flex items-baseline gap-2 mt-1.5">
                          <span className="text-base sm:text-lg font-black text-amber-400 font-mono">
                            ${Number(product.price).toFixed(2)}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-zinc-500 line-through font-mono">
                              ${Number(product.originalPrice).toFixed(2)}
                            </span>
                          )}
                        </div>

                        {/* Descripción legible */}
                        {product.description && (
                          <p className="text-[11px] text-zinc-400 line-clamp-2 mt-1 leading-snug">
                            {product.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* BARRA INFERIOR DE ACCIONES Y ESTADOS */}
                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/[0.06] flex-wrap sm:flex-nowrap">
                      {/* Controles de visualización y disponibilidad */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Toggle de pantalla TV vs Solo QR */}
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(product.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition active:scale-95 ${
                            product.isFeatured
                              ? 'bg-blue-500/20 text-blue-400 dark:text-blue-300 border border-blue-500/40 hover:bg-blue-500/30 shadow-sm'
                              : 'bg-white/[0.05] text-zinc-400 border border-white/[0.1] hover:text-white hover:border-white/[0.2]'
                          }`}
                          title={product.isFeatured ? 'Quitar de la pantalla TV' : 'Mostrar en la pantalla TV'}
                        >
                          <Tv className="w-3.5 h-3.5" />
                          <span>{product.isFeatured ? 'En TV' : 'Solo QR'}</span>
                        </button>

                        {/* Toggle de Disponibilidad */}
                        <button
                          type="button"
                          onClick={() => handleToggleAvailable(product.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition active:scale-95 ${
                            product.isAvailable
                              ? 'bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                              : 'bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/25'
                          }`}
                          title={product.isAvailable ? 'Marcar como agotado' : 'Marcar como disponible'}
                        >
                          {product.isAvailable ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              <span>Disponible</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 text-rose-500" />
                              <span>Agotado</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Botones de gestión */}
                      <div className="flex items-center gap-1.5 ml-auto">
                        <button
                          type="button"
                          onClick={() => handleOpenProductModal(product)}
                          className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white border border-white/[0.08] transition active:scale-95"
                          title="Editar producto"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setProductToDelete({ id: product.id, name: product.name })}
                          className="p-2 rounded-xl bg-white/[0.06] hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 border border-white/[0.08] hover:border-rose-500/30 transition active:scale-95"
                          title="Eliminar producto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                        </div>
                        </div>
                      </SortableItem>
                    );
                  })}
                </div>
              </SortableContext>
            </DndContext>

            {filteredProducts.length === 0 && (
              <div className="col-span-full text-center py-12 bg-[#181a24] rounded-3xl border border-white/[0.08] space-y-3 p-6">
                <Package className="w-10 h-10 text-zinc-600 mx-auto" />
                {categories.length === 0 ? (
                  <div className="space-y-3 max-w-md mx-auto">
                    <p className="text-base font-black text-amber-400">Paso 1: Crea tu primera categoría</p>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      El sistema requiere que primero crees una categoría o departamento (ej. Bebidas, Desayunos, Postres, Calzado) antes de poder registrar tus productos.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleOpenCategoryModal()}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow-lg shadow-amber-500/20 transition active:scale-95"
                    >
                      <Plus className="w-4 h-4" /> Crear Primera Categoría Ahora
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-zinc-300">No se encontraron productos</p>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                      Prueba cambiando los términos de búsqueda o los filtros de estado y categoría.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}


        {/* ============================================================== */}
        {/* PESTAÑA 3: CONTROL DE SMART TVS (PANTALLAS)                    */}
        {/* ============================================================== */}
        {activeTab === 'screens' && (
          <div className="space-y-5">
            {/* ENCABEZADO DE SECCIÓN CON ACCIONES (Solo móvil; en desktop ya está en barra superior unificada) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 lg:hidden">
              <div>
                <h2 className="text-lg font-black text-white">Smart TVs & Pantallas Digitales</h2>
                <p className="text-xs text-zinc-400">
                  Administra pantallas individuales, tótems verticales y videowalls sincronizados.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setTvWizardOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-black transition active:scale-95"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Configurar TV
                </button>
                {screens.length >= 2 && !activeFusionGroup && (
                  <button
                    type="button"
                    onClick={handleOpenFusionModal}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition active:scale-95"
                  >
                    <Layers className="w-4 h-4" /> Fusionar
                  </button>
                )}
              </div>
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
                          {fusedScreens[0]?.fusionLayout === 'panoramic' && 'Videowall Panorámico'}
                          {fusedScreens[0]?.fusionLayout === 'complementary' && 'Complementario'}
                          {fusedScreens[0]?.fusionLayout === 'category_split' && '⭐ Menú por Secciones'}
                          {!fusedScreens[0]?.fusionLayout && 'Fusionado'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                        {fusedScreens[0]?.fusionLayout === 'panoramic' && 'Un solo lienzo ultrawide continuo a lo largo de tus pantallas.'}
                        {fusedScreens[0]?.fusionLayout === 'complementary' && 'Catálogo principal + Video/Streaming + Promos destacadas y QR.'}
                        {fusedScreens[0]?.fusionLayout === 'category_split' && 'Cada pantalla muestra una sección diferente del catálogo (Cookies · Promo · Café · Bebidas).'}
                        {!fusedScreens[0]?.fusionLayout && 'Pantallas sincronizadas.'}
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
                <div className={`grid gap-2 pt-1 ${
                  fusedScreens.length === 2 ? 'grid-cols-2' :
                  fusedScreens.length === 4 ? 'grid-cols-4' :
                  'grid-cols-3'
                }`}>
                  {fusedScreens.map((fs, idx) => (
                    <div
                      key={fs.id}
                      className="p-2.5 rounded-2xl bg-black/40 border border-amber-500/20 text-center space-y-0.5"
                    >
                      <span className="text-[9px] font-black uppercase tracking-wider text-amber-400 block truncate">
                        {fs.fusionRole === 'duo_left' && (fusedScreens[0]?.fusionLayout === 'category_split' ? 'Sección 1' : 'Izquierda')}
                        {fs.fusionRole === 'duo_right' && (fusedScreens[0]?.fusionLayout === 'category_split' ? 'Sección 2' : 'Derecha (QR)')}
                        {fs.fusionRole === 'trio_left' && (fusedScreens[0]?.fusionLayout === 'category_split' ? 'Sección 1' : 'Canal 1 (Catálogo)')}
                        {fs.fusionRole === 'trio_center' && (fusedScreens[0]?.fusionLayout === 'category_split' ? 'Sección 2' : 'Canal 2 (Video)')}
                        {fs.fusionRole === 'trio_right' && (fusedScreens[0]?.fusionLayout === 'category_split' ? 'Sección 3' : 'Canal 3 (QR)')}
                        {fs.fusionRole === 'quad_left' && `Sección 1`}
                        {fs.fusionRole === 'quad_center_left' && `Sección 2`}
                        {fs.fusionRole === 'quad_center_right' && `Sección 3`}
                        {fs.fusionRole === 'quad_right' && `Sección 4`}
                        {fs.fusionRole === 'independent' && `Pantalla ${idx + 1}`}
                      </span>
                      <p className="text-xs font-bold text-white truncate">{fs.screenName}</p>
                      <span className="text-[10px] font-mono text-zinc-400">{fs.pairingCode}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}


            {/* SELECTOR HORIZONTAL DE PANTALLAS (DEVICE PILL BAR) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-black uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Tv className="w-3.5 h-3.5 text-amber-500" /> Pantallas Disponibles:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTvWizardOpen(true)}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 transition flex items-center gap-1 py-1 px-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 active:scale-95"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Asistente Paso a Paso
                  </button>
                  {screens.length >= 2 && !activeFusionGroup && (
                    <button
                      type="button"
                      onClick={handleOpenFusionModal}
                      className="text-xs font-bold text-zinc-300 hover:text-white transition flex items-center gap-1 py-1 px-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] active:scale-95"
                    >
                      <Layers className="w-3.5 h-3.5 text-amber-400" /> Fusionar
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {[0, 1, 2].map((slotIndex) => {
                  const sc = screens[slotIndex];
                  const defaultNames = ['Entrada / Mostrador', 'Piso de Venta / Pasillo', 'Caja / Atención'];
                  if (sc) {
                    const isSelected = currentScreen ? sc.id === currentScreen.id : false;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setSelectedScreenId(sc.id)}
                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border text-xs font-bold transition shrink-0 ${
                          isSelected
                            ? 'bg-amber-500/15 border-amber-500 text-white shadow-md shadow-amber-500/10 ring-1 ring-amber-500/30 font-black'
                            : 'bg-white dark:bg-[#181a24] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-amber-400/40'
                        }`}
                      >
                        <div className={`w-2 h-2 rounded-full shrink-0 ${sc.isPaired ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50 animate-pulse' : 'bg-amber-400'}`} />
                        <span className="truncate max-w-[140px] sm:max-w-[200px]">{sc.screenName}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/20 text-zinc-400 border border-white/[0.06]">
                          {sc.orientation === 'portrait' ? '9:16' : '16:9'}
                        </span>
                      </button>
                    );
                  } else {
                    return (
                      <button
                        key={`empty-${slotIndex}`}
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
                                screenName: `Pantalla ${slotIndex + 1} - ${defaultNames[slotIndex]}`,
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
                              triggerFeedback(data.error || 'No se pudo crear la pantalla', 'error');
                            }
                          } catch {
                            triggerFeedback('Error de conexión al habilitar la pantalla', 'error');
                          }
                        }}
                        className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border border-dashed border-white/[0.15] bg-white/[0.02] hover:bg-amber-500/[0.08] hover:border-amber-500/40 text-xs font-bold text-zinc-400 hover:text-amber-400 transition shrink-0 active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Habilitar TV {slotIndex + 1}</span>
                      </button>
                    );
                  }
                })}

                <a
                  href={getRenewalWhatsAppUrl(currentTenant.businessName, currentTenant.licenseKey)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl border border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 text-xs font-bold transition shrink-0"
                  title="Solicitar pantallas adicionales ($500 MXN / año)"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>+ TV 4 (Expansión)</span>
                </a>
              </div>
            </div>

            {/* DETALLES Y CONFIGURACIÓN DE LA PANTALLA SELECCIONADA */}
            {currentScreen ? (
              <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#181a24] border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-5">
                {/* 1. ENCABEZADO DE LA PANTALLA SELECCIONADA */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-white/[0.08]">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-black uppercase text-amber-500 tracking-wider flex items-center gap-1">
                        <Tv className="w-3.5 h-3.5" /> Control de Pantalla
                      </span>
                      <span className="text-slate-300 dark:text-zinc-600">•</span>
                      <span className="text-[11px] font-mono text-zinc-400 bg-black/20 px-2 py-0.5 rounded-lg border border-white/[0.06]">
                        {currentScreen.orientation === 'portrait' ? 'Vertical (9:16 Tótem)' : 'Horizontal (16:9 TV)'}
                      </span>
                      <span className="text-slate-300 dark:text-zinc-600">•</span>
                      {currentScreen.isPaired ? (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Sincronizada
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-400 bg-amber-500/15 border border-amber-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Esperando TV
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={currentScreen.screenName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setScreens((prev) =>
                            prev.map((s) => (s.id === currentScreen.id ? { ...s, screenName: val } : s))
                          );
                        }}
                        onBlur={(e) => handleUpdateCurrentScreen({ screenName: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                        className="bg-transparent hover:bg-white/[0.04] focus:bg-black/30 border border-transparent hover:border-white/[0.1] focus:border-amber-400 rounded-xl px-2 py-1 text-base sm:text-lg font-black text-slate-900 dark:text-white transition focus:outline-none w-full max-w-md"
                        title="Toca para renombrar pantalla"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Link
                      href={`/tv/${currentTenant.slug}`}
                      target="_blank"
                      className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 text-xs font-bold transition flex items-center gap-1.5 active:scale-95"
                      title="Abrir TV en el navegador"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Abrir en TV</span>
                    </Link>

                    {screens.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setScreenToDelete(currentScreen)}
                        className="p-2 rounded-xl bg-white/[0.06] hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 border border-white/[0.06] transition active:scale-95"
                        title="Eliminar pantalla"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 2. SUB-PESTAÑAS DE PANTALLA: CONTENIDO vs DISPOSITIVO */}
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-black/20 border border-white/[0.08] rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setScreenSubTab('content')}
                    className={`py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
                      screenSubTab === 'content'
                        ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                        : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Contenido a Proyectar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreenSubTab('hardware')}
                    className={`py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
                      screenSubTab === 'hardware'
                        ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                        : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Dispositivo & Red</span>
                  </button>
                </div>

                {/* 3. CONTENIDO SEGÚN SUB-PESTAÑA */}
                {screenSubTab === 'content' && (
                  <div className="space-y-5">
                    {/* SELECTOR COMPACTO DE PLANTILLAS */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-black text-white uppercase tracking-wider">
                          Plantilla Visual:
                        </label>
                        <span className="text-[10px] text-zinc-400">Modo de visualización</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {/* 1. Super */}
                        <button
                          type="button"
                          disabled={updatingScreen}
                          onClick={() => handleChangeDisplayMode('super')}
                          className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                            currentScreen.displayMode === 'super'
                              ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg shadow-amber-500/20'
                              : 'bg-black/30 border-white/[0.08] text-zinc-300 hover:border-white/[0.16]'
                          } ${updatingScreen ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div className={`p-1.5 rounded-lg ${currentScreen.displayMode === 'super' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-amber-500/15 text-amber-400'}`}>
                              {updatingScreen && currentScreen.displayMode === 'super' ? <Loader2 className="w-4 h-4 animate-spin" /> : <LayoutGrid className="w-4 h-4" />}
                            </div>
                            {currentScreen.displayMode === 'super' && (
                              <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-zinc-950/20">ACTIVA ✓</span>
                            )}
                          </div>
                          <p className="text-xs font-black leading-tight">1. Catálogo Digital</p>
                          <p className={`text-[10px] mt-0.5 line-clamp-2 ${currentScreen.displayMode === 'super' ? 'text-zinc-900' : 'text-zinc-400'}`}>
                            Cuadrícula de productos con precios y fotos HD.
                          </p>
                        </button>

                        {/* 2. Banners */}
                        <button
                          type="button"
                          disabled={updatingScreen}
                          onClick={() => handleChangeDisplayMode('banners')}
                          className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                            currentScreen.displayMode === 'banners'
                              ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg shadow-amber-500/20'
                              : 'bg-black/30 border-white/[0.08] text-zinc-300 hover:border-white/[0.16]'
                          } ${updatingScreen ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div className={`p-1.5 rounded-lg ${currentScreen.displayMode === 'banners' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-amber-500/15 text-amber-400'}`}>
                              {updatingScreen && currentScreen.displayMode === 'banners' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                            </div>
                            {currentScreen.displayMode === 'banners' && (
                              <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-zinc-950/20">ACTIVA ✓</span>
                            )}
                          </div>
                          <p className="text-xs font-black leading-tight">2. Banners & Spots</p>
                          <p className={`text-[10px] mt-0.5 line-clamp-2 ${currentScreen.displayMode === 'banners' ? 'text-zinc-900' : 'text-zinc-400'}`}>
                            Carrusel publicitario a pantalla completa 1080p.
                          </p>
                        </button>

                        {/* 3. Cadena */}
                        <button
                          type="button"
                          disabled={updatingScreen}
                          onClick={() => handleChangeDisplayMode('cadena')}
                          className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                            currentScreen.displayMode === 'cadena'
                              ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg shadow-amber-500/20'
                              : 'bg-black/30 border-white/[0.08] text-zinc-300 hover:border-white/[0.16]'
                          } ${updatingScreen ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div className={`p-1.5 rounded-lg ${currentScreen.displayMode === 'cadena' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-amber-500/15 text-amber-400'}`}>
                              {updatingScreen && currentScreen.displayMode === 'cadena' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
                            </div>
                            {currentScreen.displayMode === 'cadena' && (
                              <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-zinc-950/20">ACTIVA ✓</span>
                            )}
                          </div>
                          <p className="text-xs font-black leading-tight">3. Cadena Franquicia</p>
                          <p className={`text-[10px] mt-0.5 line-clamp-2 ${currentScreen.displayMode === 'cadena' ? 'text-zinc-900' : 'text-zinc-400'}`}>
                            Video promocional (máx. 1 min) + Menú continuo.
                          </p>
                        </button>

                        {/* 4. Reproductor */}
                        <button
                          type="button"
                          disabled={updatingScreen}
                          onClick={() => handleChangeDisplayMode('reproductor')}
                          className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                            currentScreen.displayMode === 'reproductor'
                              ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg shadow-amber-500/20'
                              : 'bg-black/30 border-white/[0.08] text-zinc-300 hover:border-white/[0.16]'
                          } ${updatingScreen ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div className={`p-1.5 rounded-lg ${currentScreen.displayMode === 'reproductor' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-amber-500/15 text-amber-400'}`}>
                              {updatingScreen && currentScreen.displayMode === 'reproductor' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                            </div>
                            {currentScreen.displayMode === 'reproductor' && (
                              <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-zinc-950/20">ACTIVA ✓</span>
                            )}
                          </div>
                          <p className="text-xs font-black leading-tight">4. Reproductor & Live</p>
                          <p className={`text-[10px] mt-0.5 line-clamp-2 ${currentScreen.displayMode === 'reproductor' ? 'text-zinc-900' : 'text-zinc-400'}`}>
                            Video continuo o transmisión web / YouTube.
                          </p>
                        </button>
                      </div>
                    </div>

                    {/* FILTRO DE PRODUCTOS A PROYECTAR */}
                    {(currentScreen.displayMode === 'super' || currentScreen.displayMode === 'cadena') && (
                      <div className="pt-3 border-t border-white/[0.06] space-y-2.5">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <label className="text-xs font-black text-white flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-amber-400" />
                            Productos a Proyectar en esta Pantalla:
                          </label>
                          {currentScreen.assignedCategoryId === '__featured__' ? (
                            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                              <Tv className="w-3 h-3" /> Modo Promociones ({products.filter((p) => p.isFeatured).length} en TV)
                            </span>
                          ) : !currentScreen.assignedCategoryId ? (
                            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                              Todo el Catálogo ({products.filter((p) => p.isAvailable).length})
                            </span>
                          ) : (
                            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              Por Departamento
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {/* Opción 1: Solo Promociones en TV */}
                          <button
                            type="button"
                            onClick={() => handleUpdateCurrentScreen({ assignedCategoryId: '__featured__' })}
                            className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                              currentScreen.assignedCategoryId === '__featured__'
                                ? 'bg-blue-500/15 border-blue-500/50 text-white shadow-sm ring-1 ring-blue-500/30'
                                : 'bg-black/30 border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/[0.16]'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-black text-blue-400 flex items-center gap-1">
                                  <Sparkles className="w-3.5 h-3.5" /> Solo Promociones en TV
                                </span>
                                {currentScreen.assignedCategoryId === '__featured__' && (
                                  <Check className="w-3.5 h-3.5 text-blue-400" />
                                )}
                              </div>
                              <p className="text-[10px] text-zinc-400 leading-snug">
                                Artículos con distintivo [📺 En TV]. Ideal para ofertas del día.
                              </p>
                            </div>
                            <div className="mt-2 text-[10px] font-mono text-blue-300/80 font-bold">
                              {products.filter((p) => p.isFeatured).length} artículos marcados
                            </div>
                          </button>

                          {/* Opción 2: Todo el Catálogo */}
                          <button
                            type="button"
                            onClick={() => handleUpdateCurrentScreen({ assignedCategoryId: null })}
                            className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                              !currentScreen.assignedCategoryId
                                ? 'bg-amber-500/15 border-amber-500/50 text-white shadow-sm ring-1 ring-amber-500/30'
                                : 'bg-black/30 border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/[0.16]'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-black text-amber-400 flex items-center gap-1">
                                  <Package className="w-3.5 h-3.5" /> Todo el Catálogo
                                </span>
                                {!currentScreen.assignedCategoryId && (
                                  <Check className="w-3.5 h-3.5 text-amber-400" />
                                )}
                              </div>
                              <p className="text-[10px] text-zinc-400 leading-snug">
                                Rota todos los productos disponibles en inventario en bloques continuos.
                              </p>
                            </div>
                            <div className="mt-2 text-[10px] font-mono text-amber-300/80 font-bold">
                              {products.filter((p) => p.isAvailable).length} artículos disponibles
                            </div>
                          </button>

                          {/* Opción 3: Departamento Específico */}
                          <div className={`p-3 rounded-2xl border flex flex-col justify-between ${
                            currentScreen.assignedCategoryId && currentScreen.assignedCategoryId !== '__featured__'
                              ? 'bg-purple-500/15 border-purple-500/50 text-white shadow-sm ring-1 ring-purple-500/30'
                              : 'bg-black/30 border-white/[0.08] text-zinc-400'
                          }`}>
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-black text-purple-400 flex items-center gap-1">
                                  <Tag className="w-3.5 h-3.5" /> Por Departamento
                                </span>
                                {currentScreen.assignedCategoryId && currentScreen.assignedCategoryId !== '__featured__' && (
                                  <Check className="w-3.5 h-3.5 text-purple-400" />
                                )}
                              </div>
                              <p className="text-[10px] text-zinc-400 leading-snug mb-2">
                                Muestra solo los artículos de una sección específica.
                              </p>
                            </div>
                            <select
                              value={currentScreen.assignedCategoryId && currentScreen.assignedCategoryId !== '__featured__' ? currentScreen.assignedCategoryId : ''}
                              onChange={(e) => handleUpdateCurrentScreen({ assignedCategoryId: e.target.value || null })}
                              className="w-full bg-[#12141c] border border-white/[0.08] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                            >
                              <option value="">Seleccionar departamento...</option>
                              {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* MULTIMEDIA & VIDEO (CONDICIONAL LIMPIO) */}
                    {(currentScreen.displayMode === 'cadena' || currentScreen.displayMode === 'reproductor') && (
                      <div className="space-y-3 pt-3 border-t border-white/[0.06]">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-2">
                            Configuración Multimedia & Video
                          </h4>
                          <span className="text-[10px] font-bold text-zinc-400 bg-white/[0.06] px-2 py-0.5 rounded-lg">
                            1 video incluido (máx. 1 min)
                          </span>
                        </div>

                        {currentScreen.displayMode === 'cadena' && (
                          <MediaUpload
                            label="Video Promocional en Bucle (Plantilla Cadena Franquicia)"
                            accept="video"
                            value={currentScreen.loopVideoUrl || ''}
                            onChange={(v) => handleUpdateCurrentScreen({ loopVideoUrl: v })}
                            helpText="Sube tu spot comercial (máx. 1 min, formato MP4 o WebM) directamente desde tu dispositivo para proyectarlo en bucle continuo junto al catálogo de productos."
                            allowUrl={false}
                          />
                        )}

                        {currentScreen.displayMode === 'reproductor' && (
                          <div className="space-y-3">
                            <MediaUpload
                              label="Video desde Dispositivo (para Reproductor)"
                              accept="video"
                              value={currentScreen.loopVideoUrl || ''}
                              onChange={(v) => handleUpdateCurrentScreen({ loopVideoUrl: v })}
                              helpText="Sube un video desde tu dispositivo (MP4/WebM, hasta 60 MB) para reproducirlo en bucle continuo a pantalla completa."
                              allowUrl={false}
                            />

                            <div className="p-3.5 rounded-2xl bg-black/20 border border-white/[0.08] space-y-2">
                              <label className="text-xs font-bold text-zinc-200 block">
                                O Transmisión en Vivo / Video de YouTube:
                              </label>
                              <ScreenUrlInput
                                value={currentScreen.liveVideoUrl || ''}
                                onSave={(v) => handleUpdateCurrentScreen({ liveVideoUrl: v })}
                                placeholder="https://www.youtube.com/watch?v=... o https://www.youtube.com/live/..."
                              />
                              <p className="text-[10px] text-zinc-400 leading-relaxed">
                                Ideal para transmitir YouTube Live, canales informativos públicos o videos musicales de ambientación.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* CONTROLES RÁPIDOS DE PANTALLA: MARQUESINA, QR & ROTACIÓN */}
                    <div className="pt-3 border-t border-white/[0.06] space-y-3">
                      <h4 className="text-xs font-black text-white uppercase tracking-wider">
                        Elementos Visuales en Pantalla:
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* Marquesina */}
                        <div className="p-3.5 rounded-2xl bg-black/20 border border-white/[0.08] space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">Marquesina Informativa (Ticker)</span>
                            <ToggleSwitch
                              checked={currentScreen.tickerEnabled}
                              onChange={(val) => handleUpdateCurrentScreen({ tickerEnabled: val })}
                            />
                          </div>
                          <p className="text-[10px] text-zinc-400 leading-tight">Texto continuo en el pie de la TV</p>
                          {currentScreen.tickerEnabled && (
                            <div className="pt-1">
                              <TickerTextArea
                                value={currentScreen.tickerText}
                                onSave={(v) => handleUpdateCurrentScreen({ tickerText: v })}
                              />
                            </div>
                          )}
                        </div>

                        {/* Código QR Flotante */}
                        <div className="p-3.5 rounded-2xl bg-black/20 border border-white/[0.08] space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">Código QR para Clientes</span>
                            <ToggleSwitch
                              checked={currentScreen.qrEnabled}
                              onChange={(val) => handleUpdateCurrentScreen({ qrEnabled: val })}
                            />
                          </div>
                          <p className="text-[10px] text-zinc-400 leading-relaxed">
                            Proyecta el código QR para que los comensales y clientes abran el catálogo digital en sus celulares.
                          </p>
                        </div>
                      </div>

                      {/* Tiempo de Rotación (solo si aplica) */}
                      {currentScreen.displayMode !== 'reproductor' && (
                        <div className="p-3.5 rounded-2xl bg-black/20 border border-white/[0.08] flex items-center justify-between gap-4">
                          <div>
                            <span className="text-xs font-bold text-white block">Tiempo de Rotación</span>
                            <span className="text-[10px] text-zinc-400">Segundos por diapositiva (Recomendado: 6 a 12s)</span>
                          </div>
                          <div className="w-24">
                            <IntervalInput
                              value={currentScreen.carouselIntervalSeconds}
                              onSave={(v) => handleUpdateCurrentScreen({ carouselIntervalSeconds: v })}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 4. SUB-PESTAÑA: DISPOSITIVO & RED (HARDWARE) */}
                {screenSubTab === 'hardware' && (
                  <div className="space-y-5">
                    {/* ORIENTACIÓN FÍSICA */}
                    <div className="space-y-2">
                      <label className="text-xs font-black text-white uppercase tracking-wider block">
                        Orientación Física de la Pantalla:
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateCurrentScreen({ orientation: 'landscape' })}
                          className={`p-3.5 rounded-2xl border text-center transition flex items-center justify-center gap-2 ${
                            currentScreen.orientation === 'landscape'
                              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold ring-1 ring-amber-500/30'
                              : 'bg-black/30 border-white/[0.08] text-zinc-400 hover:text-white'
                          }`}
                        >
                          <Tv className="w-4 h-4" />
                          <span className="text-xs">Horizontal (16:9 Estándar)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleUpdateCurrentScreen({ orientation: 'portrait' })}
                          className={`p-3.5 rounded-2xl border text-center transition flex items-center justify-center gap-2 ${
                            currentScreen.orientation === 'portrait'
                              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold ring-1 ring-amber-500/30'
                              : 'bg-black/30 border-white/[0.08] text-zinc-400 hover:text-white'
                          }`}
                        >
                          <Smartphone className="w-4 h-4 rotate-90" />
                          <span className="text-xs">Vertical (Tótem 9:16)</span>
                        </button>
                      </div>
                    </div>

                    {/* TARJETA DE EMPAREJAMIENTO */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-black/30 border border-white/[0.08] space-y-3">
                      <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                        <Tv className="w-3.5 h-3.5 text-amber-500" /> Código de Emparejamiento Smart TV
                      </span>

                      <div className="flex items-center gap-3">
                        <span className="text-3xl font-black text-amber-400 font-mono tracking-wider">
                          {currentScreen.pairingCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(currentScreen.pairingCode)}
                          className="p-2 rounded-xl bg-white/[0.08] hover:bg-amber-500/20 text-zinc-300 hover:text-amber-400 transition"
                          title="Copiar código de emparejamiento"
                        >
                          {copiedCode === currentScreen.pairingCode ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <p className="text-[11px] text-zinc-400 leading-snug">
                        En el navegador de tu Smart TV, visita <code className="text-white bg-white/[0.08] px-1.5 py-0.5 rounded font-mono">/tv/{slug}</code> e introduce este código para sincronizar.
                      </p>

                      <div className="pt-2 flex items-center gap-3">
                        {currentScreen.isPaired ? (
                          <button
                            type="button"
                            onClick={() => handleUnpairScreen(currentScreen.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-bold transition active:scale-95"
                          >
                            <Unlink className="w-3.5 h-3.5" /> Desvincular TV
                          </button>
                        ) : (
                          <span className="text-xs text-amber-400 font-bold bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20">
                            Esperando conexión desde la Smart TV
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center rounded-3xl bg-[#181a24] border border-dashed border-white/[0.12] space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                  <Tv className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">No tienes ninguna Smart TV activada</h3>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-1 leading-relaxed">
                    Usa los slots superiores o pulsa el botón de abajo para activar y vincular tu primera pantalla en segundos.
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
                          screenName: 'Pantalla 1 - Entrada / Mostrador Principal',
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
                        triggerFeedback(data.error || 'No se pudo activar la pantalla', 'error');
                      }
                    } catch {
                      triggerFeedback('Error de conexión al activar la pantalla', 'error');
                    }
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-zinc-950 font-black text-xs shadow-xl shadow-amber-500/20 transition active:scale-95"
                >
                  <Plus className="w-4 h-4" /> Activar Pantalla 1 (Entrada / Mostrador)
                </button>
              </div>
            )}

            {/* PREVIEW EN VIVO DE SMART TV */}
            <div className="rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setShowTvPreview((v) => !v)}
                className="w-full flex items-center justify-between p-4 sm:p-5 hover:bg-white/[0.03] transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
                    <Eye className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-black text-white flex items-center gap-2">
                      Vista Previa de TV en Vivo
                      {currentScreen && (
                        <span className="text-[10px] font-mono text-zinc-400 bg-white/[0.06] px-2 py-0.5 rounded-md border border-white/[0.06]">
                          {currentScreen.orientation === 'portrait' ? 'Vertical 9:16' : 'Horizontal 16:9'}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-zinc-400">Previsualiza exactamente lo que se proyecta en tus Smart TVs</p>
                  </div>
                </div>
                <div className={`text-xs font-bold px-3.5 py-1.5 rounded-xl border transition ${showTvPreview ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-white/[0.06] text-zinc-400 border-white/[0.06]'}`}>
                  {showTvPreview ? 'Ocultar Preview' : 'Ver TV en Vivo'}
                </div>
              </button>

              {showTvPreview && (
                <div className="px-4 pb-5 sm:px-6 sm:pb-6">
                  <ScaledTvPreview slug={currentTenant.slug} screen={currentScreen} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PESTAÑA: MARKETING & PROMOCIONES (BANNERS + POP-UP QR)          */}
        {/* ============================================================== */}
        {(activeTab === 'marketing' || activeTab === 'banners' || activeTab === 'mobile') && (
          <div className="space-y-5">
            {/* ENCABEZADO Y SUB-NAVEGACIÓN DE MARKETING */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="lg:hidden">
                <h2 className="text-lg font-black text-white">Marketing & Promociones</h2>
                <p className="text-xs text-zinc-400">
                  Banners para tus Smart TVs y catálogo QR para tus clientes en smartphone.
                </p>
              </div>

              {/* Selector de Sub-pestaña */}
              <div className="flex items-center gap-1.5 p-1 bg-[#14161f] border border-white/[0.08] rounded-2xl w-full sm:w-fit">
                <button
                  type="button"
                  onClick={() => { setActiveTab('marketing'); setMarketingSubTab('banners'); }}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                    marketingSubTab === 'banners' && activeTab !== 'mobile'
                      ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-4 h-4" /> Banners de TV ({banners.length})
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('marketing'); setMarketingSubTab('mobile'); }}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                    marketingSubTab === 'mobile' || activeTab === 'mobile'
                      ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-4 h-4" /> Pop-up y Menú QR
                </button>
              </div>
            </div>

            {/* VISTA 1: BANNERS DE PANTALLAS */}
            {(marketingSubTab === 'banners' && activeTab !== 'mobile') && (
              <div className="space-y-5">
            {/* PANEL DE CUPO Y PAQUETES DE BANNERS */}
            <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500/10 via-[#181a24] to-[#181a24] border border-amber-500/20 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" /> Banners & Carteleras Publicitarias
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono font-black">
                    Cupo: {banners.length} / {currentTenant.maxBanners} activos
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Los banners se adquieren como add-on independiente: <strong className="text-zinc-200">1 x $105</strong> · <strong className="text-zinc-200">5 x $457</strong> · <strong className="text-zinc-200">10 x $899</strong> MXN. El SuperAdmin libera tu paquete al instante tras confirmar tu pago.
                </p>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto justify-end flex-wrap">
                <div className="w-36 hidden sm:block">
                  <div className="h-2 w-full bg-white/[0.08] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (banners.length / Math.max(1, currentTenant.maxBanners)) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-zinc-500 mt-1 block text-right font-mono">
                    {Math.max(0, currentTenant.maxBanners - banners.length)} espacios disponibles
                  </span>
                </div>

                <a
                  href={getBannerPackageWhatsAppUrl(currentTenant.businessName, `Ampliación de cupo (actual: ${banners.length}/${currentTenant.maxBanners})`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition flex items-center gap-1.5 active:scale-95 whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-zinc-950" /> Adquirir más banners
                  <ExternalLink className="w-3 h-3 text-zinc-900" />
                </a>
              </div>
            </div>

            {/* GRID RESPONSIVO: FORMULARIO Y LISTA DE BANNERS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* FORMULARIO NUEVO BANNER */}
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <form onSubmit={handleAddBanner} className="p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
                    <div className="w-7 h-7 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400">
                      <Plus className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-black text-white uppercase tracking-wider">Crear Nuevo Banner</h3>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1">Título o Campaña Comercial:</label>
                    <input
                      type="text"
                      value={bannerTitle}
                      onChange={(e) => setBannerTitle(e.target.value)}
                      placeholder="Ej. Promoción 2x1 en Calzado / Descuento Fin de Mes / Oferta Hot Sale"
                      className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <MediaUpload
                    label="Archivo del Banner (Imagen o Video corto MP4)"
                    value={newBannerUrl}
                    onChange={(url) => setNewBannerUrl(url)}
                    accept="all"
                    helpText="Sube una fotografía de alta resolución o un video corto directamente desde tu dispositivo."
                    required
                    allowUrl={false}
                  />

                  {/* Selector visual de orientación */}
                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Orientación del Banner:</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBannerOrientation('landscape')}
                        className={`p-2.5 rounded-2xl border text-center transition flex items-center justify-center gap-1.5 ${
                          bannerOrientation === 'landscape'
                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold'
                            : 'bg-[#12141c] border-white/[0.08] text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Tv className="w-3.5 h-3.5" />
                        <span className="text-[11px]">Horizontal (16:9)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setBannerOrientation('portrait')}
                        className={`p-2.5 rounded-2xl border text-center transition flex items-center justify-center gap-1.5 ${
                          bannerOrientation === 'portrait'
                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold'
                            : 'bg-[#12141c] border-white/[0.08] text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5 rotate-90" />
                        <span className="text-[11px]">Vertical (9:16)</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Agregar Banner a la Rotación
                  </button>

                  {bannerError && <p className="text-xs text-rose-400 font-medium text-center">{bannerError}</p>}
                </form>
              </div>

              {/* LISTADO VISUAL DE BANNERS CON REORDENAR */}
              <div className="lg:col-span-7 space-y-3">
                {banners.length === 0 ? (
                  <div className="p-10 rounded-3xl bg-[#181a24] border border-white/[0.08] text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/[0.04] flex items-center justify-center mx-auto text-zinc-600">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-zinc-300">Sin banners configurados</p>
                    <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                      Crea tu primer banner publicitario con el formulario para mostrar anuncios a pantalla completa en tus Smart TVs.
                    </p>
                  </div>
                ) : (
                  <DndContext sensors={dndSensors} collisionDetection={closestCenter} onDragEnd={handleBannerDragEnd}>
                    <SortableContext items={banners.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                      {banners.map((b, idx) => (
                        <SortableItem key={b.id} id={b.id}>
                          <div
                            className={`rounded-3xl border overflow-hidden transition shadow-sm flex ${
                              b.isActive ? 'bg-[#181a24] border-white/[0.08]' : 'bg-[#181a24]/50 border-white/[0.04] opacity-60'
                            }`}
                          >
                            {/* Columna de reordenar */}
                            <div className="flex flex-col items-center justify-center px-2.5 bg-white/[0.02] border-r border-white/[0.06] gap-1 flex-shrink-0 cursor-grab active:cursor-grabbing">
                              <div className="w-5 h-5 flex items-center justify-center text-zinc-500 hover:text-white">
                                <span className="text-lg">⋮⋮</span>
                              </div>
                              <span className="text-[10px] font-mono text-zinc-400 font-bold">#{idx + 1}</span>
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div className="relative h-40 w-full bg-[#14161f] overflow-hidden group">
                                <img src={b.imageUrl} alt={b.title || 'Banner'} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                                  <span className="bg-black/70 backdrop-blur-md px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold text-amber-400 uppercase border border-white/[0.1]">
                                    {b.orientation === 'portrait' ? 'Vertical 9:16' : 'Horizontal 16:9'}
                                  </span>
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg backdrop-blur-md border ${
                                    b.isActive
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                      : 'bg-black/70 text-zinc-400 border-white/[0.1]'
                                  }`}>
                                    {b.isActive ? 'Activo en TV' : 'Pausado'}
                                  </span>
                                </div>
                              </div>

                              <div className="p-3.5 flex items-center justify-between gap-3">
                                <p className="text-xs font-black text-white truncate max-w-[240px]">
                                  {b.title || 'Banner sin título'}
                                </p>

                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleBanner(b.id)}
                                    className={`px-3 py-1 rounded-xl text-xs font-bold transition active:scale-95 ${
                                      b.isActive
                                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                        : 'bg-white/[0.06] text-zinc-400 border border-white/[0.06]'
                                    }`}
                                  >
                                    {b.isActive ? 'Pausar' : 'Activar'}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteBanner(b.id, b.title)}
                                    className="p-2 rounded-xl bg-white/[0.06] hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 border border-white/[0.06] hover:border-rose-500/30 transition active:scale-95"
                                    title="Eliminar banner"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </SortableItem>
                      ))}
                    </SortableContext>
                  </DndContext>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VISTA 2: CATÁLOGO DIGITAL QR MÓVIL & POP-UP */}
        {(marketingSubTab === 'mobile' || activeTab === 'mobile') && mobilePromo && (
          <div className="space-y-5">
            <div className="lg:hidden">
              <h2 className="text-lg font-black text-white">Catálogo QR Móvil & Pop-up Promocional</h2>
              <p className="text-xs text-zinc-400">
                Configura la experiencia de tus clientes al escanear el código QR con su smartphone en tu establecimiento.
              </p>
            </div>

            {/* GRID RESPONSIVO: FORMULARIO Y COLUMNA MÓVIL / QR */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* FORMULARIO DE POPUP */}
              <div className="lg:col-span-7">
                <form onSubmit={handleSaveMobilePromo} className="p-5 sm:p-6 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <div>
                      <label className="text-xs font-black text-white block">Activar Pop-up Promocional de Bienvenida</label>
                      <p className="text-[11px] text-zinc-400">
                        Muestra un aviso emergente con tus mejores ofertas al abrir el catálogo móvil
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={mobilePromo.popupEnabled}
                      onChange={(val) => setMobilePromo({ ...mobilePromo, popupEnabled: val })}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1">Título del Anuncio / Oferta:</label>
                    <input
                      type="text"
                      value={mobilePromo.popupTitle}
                      onChange={(e) => setMobilePromo({ ...mobilePromo, popupTitle: e.target.value })}
                      className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      placeholder="Ej. 🔥 ¡Promoción Exclusiva de Hoy!"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1">Detalles de la Promoción o Beneficio:</label>
                    <textarea
                      value={mobilePromo.popupDescription}
                      onChange={(e) => setMobilePromo({ ...mobilePromo, popupDescription: e.target.value })}
                      rows={3}
                      className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                      placeholder="Describe promociones, descuentos, cupones, horarios o avisos importantes para tus clientes..."
                      required
                    />
                  </div>

                  <MediaUpload
                    label="Fotografía Promocional del Pop-up"
                    value={mobilePromo.popupImageUrl || ''}
                    onChange={(url) => setMobilePromo({ ...mobilePromo, popupImageUrl: url })}
                    accept="image"
                    helpText="Sube una fotografía desde tu dispositivo para mostrar en el teléfono de tus clientes al escanear el código QR."
                    allowUrl={false}
                  />

                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1">Texto del Botón de Acción:</label>
                    <input
                      type="text"
                      value={mobilePromo.popupButtonText}
                      onChange={(e) => setMobilePromo({ ...mobilePromo, popupButtonText: e.target.value })}
                      className="w-full bg-[#12141c] border border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      placeholder="¡Aprovechar Promoción!"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs shadow-lg shadow-amber-500/20 transition active:scale-95"
                  >
                    Guardar Configuración de Catálogo Móvil
                  </button>
                </form>
              </div>

              {/* COLUMNA DERECHA: PREVIEW DE SMARTPHONE + TARJETA DE CÓDIGO QR */}
              <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
                {/* PREVIEW DEL TELÉFONO EN VIVO */}
                <div className="p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-4 text-center">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <span className="text-xs font-black text-white flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-amber-400" /> Vista Previa en Smartphone
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      mobilePromo.popupEnabled
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-zinc-800 text-zinc-500'
                    }`}>
                      {mobilePromo.popupEnabled ? 'Pop-up Activo' : 'Desactivado'}
                    </span>
                  </div>

                  {/* Mockup de pantalla de smartphone */}
                  <div className="mx-auto w-[240px] rounded-[32px] border-4 border-zinc-700 bg-zinc-950 p-3 shadow-2xl overflow-hidden text-left relative">
                    <div className="w-16 h-3 bg-zinc-800 rounded-full mx-auto mb-2.5" />
                    {mobilePromo.popupEnabled ? (
                      <div className="rounded-2xl bg-[#181a24] border border-white/[0.1] p-3 space-y-2 shadow-lg">
                        {mobilePromo.popupImageUrl && (
                          <img
                            src={mobilePromo.popupImageUrl}
                            alt="Promo"
                            className="w-full h-24 object-cover rounded-xl"
                          />
                        )}
                        <p className="text-xs font-black text-white leading-tight">
                          {mobilePromo.popupTitle || 'Título de tu promoción'}
                        </p>
                        <p className="text-[10px] text-zinc-400 leading-snug line-clamp-3">
                          {mobilePromo.popupDescription || 'Descripción de la promoción...'}
                        </p>
                        <button
                          type="button"
                          className="w-full py-1.5 rounded-xl bg-amber-500 text-zinc-950 text-[10px] font-black text-center shadow"
                        >
                          {mobilePromo.popupButtonText || '¡Aprovechar Promo!'}
                        </button>
                      </div>
                    ) : (
                      <div className="py-12 text-center">
                        <Smartphone className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
                        <p className="text-[11px] text-zinc-400 font-bold">Pop-up Desactivado</p>
                        <p className="text-[9px] text-zinc-500 mt-0.5">Activa la casilla para previsualizar</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* TARJETA DE CÓDIGO QR OFICIAL DEL NEGOCIO */}
                <div className="p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-3.5 text-center">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                    <span className="text-xs font-black text-white flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5 text-amber-400" /> Código QR Oficial
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">/m/{currentTenant.slug}</span>
                  </div>

                  {/* QR SVG Renderizado */}
                  <div className="p-3 bg-white rounded-2xl w-fit mx-auto shadow-xl">
                    <QRCodeSVG
                      value={typeof window !== 'undefined' ? `${window.location.origin}/m/${currentTenant.slug}` : `/m/${currentTenant.slug}`}
                      size={130}
                      level="M"
                    />
                  </div>

                  <p className="text-[11px] text-zinc-400 leading-snug">
                    Tus clientes pueden escanear este código con su cámara en acrílicos de mostrador, mesas o volantes.
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const url = typeof window !== 'undefined' ? `${window.location.origin}/m/${currentTenant.slug}` : `/m/${currentTenant.slug}`;
                        navigator.clipboard.writeText(url);
                        triggerFeedback('Enlace copiado al portapapeles');
                      }}
                      className="flex-1 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-200 text-xs font-bold border border-white/[0.08] transition flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      <Copy className="w-3.5 h-3.5 text-amber-400" /> Copiar Enlace
                    </button>

                    <Link
                      href={`/m/${currentTenant.slug}`}
                      target="_blank"
                      className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black transition flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-amber-500/10"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Probar Menú
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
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
          const scans30Total = barValues.reduce((s, c) => s + c, 0);

          // Top 8 productos por visitas con barra visual
          const topProducts = [...products]
            .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
            .slice(0, 8);
          const maxViews = Math.max(...topProducts.map((p) => p.viewsCount || 0), 1);
          const totalViews = products.reduce((acc, p) => acc + (p.viewsCount || 0), 0);

          // Escaneos en los últimos 7 días
          const last7Keys = days30.slice(-7).map((d) => d.dateKey);
          const scansLast7 = last7Keys.reduce((s, k) => s + (scanMap[k] ?? 0), 0);
          const dailyAvg7 = (scansLast7 / 7).toFixed(1);

          // Cálculo de días restantes de licencia
          const expDate = licenseInfo?.expiresAt
            ? new Date(licenseInfo.expiresAt)
            : new Date(currentTenant.trialEndsAt);
          const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

          return (
            <div className="space-y-6 pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 lg:hidden">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-amber-400" />
                    Métricas & Tráfico de tu Negocio
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Monitoreo en tiempo real de escaneos móviles, popularidad de artículos y estado de pantallas.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-white/[0.06] text-zinc-300 border border-white/[0.08] flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-amber-400" />
                    Últimos 30 días
                  </span>
                </div>
              </div>

              {/* ── KPI CARDS (DISEÑO MODERNO CON GRADIENT ACCENTS) ────────── */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* QR total */}
                <div className="p-4 sm:p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm relative overflow-hidden group hover:border-amber-500/40 transition">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      Total
                    </span>
                  </div>
                  <p className="text-3xl sm:text-4xl font-black text-white font-mono leading-none tracking-tight">
                    {(currentTenant.totalQrScans || 0).toLocaleString()}
                  </p>
                  <p className="text-xs text-zinc-400 mt-2 font-bold">Escaneos QR Totales</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Acumulado en mostrador y TVs</p>
                </div>

                {/* QR últimos 7 días */}
                <div className="p-4 sm:p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm relative overflow-hidden group hover:border-emerald-500/40 transition">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      7 Días
                    </span>
                  </div>
                  <p className="text-3xl sm:text-4xl font-black text-white font-mono leading-none tracking-tight">
                    {scansLast7.toLocaleString()}
                  </p>
                  <p className="text-xs text-zinc-400 mt-2 font-bold">Escaneos Semanales</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Promedio de {dailyAvg7} escaneos / día</p>
                </div>

                {/* Smart TVs */}
                <div className="p-4 sm:p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm relative overflow-hidden group hover:border-cyan-500/40 transition">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center text-cyan-400">
                      <Monitor className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      Hardware
                    </span>
                  </div>
                  <p className="text-3xl sm:text-4xl font-black text-white font-mono leading-none tracking-tight">
                    {screens.length}<span className="text-lg text-zinc-500 font-normal">/{currentTenant.maxScreens}</span>
                  </p>
                  <p className="text-xs text-zinc-400 mt-2 font-bold">Smart TVs Conectadas</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {screens.filter((s) => s.isPaired).length} vinculadas y transmitiendo
                  </p>
                </div>

                {/* Catálogo de productos */}
                <div className="p-4 sm:p-5 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm relative overflow-hidden group hover:border-purple-500/40 transition">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-purple-400">
                      <Package className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      Inventario
                    </span>
                  </div>
                  <p className="text-3xl sm:text-4xl font-black text-white font-mono leading-none tracking-tight">
                    {products.filter((p) => p.isAvailable).length}
                    <span className="text-lg text-zinc-500 font-normal">/{products.length}</span>
                  </p>
                  <p className="text-xs text-zinc-400 mt-2 font-bold">Artículos Disponibles</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">En {categories.length} categorías activas</p>
                </div>
              </div>

              {/* ── GRÁFICAS EN GRID RESPONSIVO (LADO A LADO EN DESKTOP) ── */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                {/* ── GRÁFICA DE BARRAS: escaneos QR últimos 30 días ────── */}
                <div className="p-5 sm:p-6 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-amber-400" />
                        Historial de Escaneos (30 Días)
                      </h3>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        {scans30Total} {scans30Total === 1 ? 'escaneo total registrado' : 'escaneos totales registrados'} en este periodo
                      </p>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      Pico: {maxBar} / día
                    </span>
                  </div>

                  {/* Barras interactivas con tooltips */}
                  <div className="pt-4">
                    <div className="flex items-end gap-1 h-36 w-full border-b border-white/[0.06] pb-1.5" aria-label="Gráfica de escaneos QR">
                      {barValues.map((v, i) => {
                        const heightPct = Math.max(4, Math.round((v / maxBar) * 100));
                        const isToday = i === 29;
                        const isPeak = v === maxBar && v > 0;
                        return (
                          <div
                            key={days30[i].dateKey}
                            className="flex-1 flex flex-col items-center justify-end group relative h-full cursor-pointer"
                          >
                            {/* Tooltip flotante */}
                            <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center z-20 pointer-events-none transition-all">
                              <div className="bg-zinc-900 border border-white/20 text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-xl shadow-2xl whitespace-nowrap">
                                <div>{days30[i].label}</div>
                                <div className="text-amber-400">{v} {v === 1 ? 'escaneo' : 'escaneos'}</div>
                              </div>
                              <div className="w-1.5 h-1.5 bg-zinc-900 border-r border-b border-white/20 rotate-45 -mt-1" />
                            </div>

                            <div
                              className={`w-full rounded-t-sm transition-all duration-200 ${
                                isToday
                                  ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]'
                                  : isPeak
                                  ? 'bg-amber-300 group-hover:bg-amber-400'
                                  : v > 0
                                  ? 'bg-amber-500/60 group-hover:bg-amber-400'
                                  : 'bg-white/[0.04] group-hover:bg-white/[0.1]'
                              }`}
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                        );
                      })}
                    </div>

                    {/* Etiquetas de fecha de referencia */}
                    <div className="flex justify-between text-[10px] text-zinc-500 font-mono px-0.5 mt-2">
                      <span>{days30[0].label}</span>
                      <span>{days30[9].label}</span>
                      <span>{days30[19].label}</span>
                      <span className="text-amber-400 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                        Hoy
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-2 border-t border-white/[0.04]">
                    <span>Pasa el cursor por las barras para ver detalles por fecha</span>
                    {dailyQrScans.length === 0 && (
                      <span className="text-amber-500/80 italic">Aún no hay escaneos recientes</span>
                    )}
                  </div>
                </div>

                {/* ── GRÁFICA HORIZONTAL: top productos por visitas ────── */}
                <div className="p-5 sm:p-6 rounded-3xl bg-[#181a24] border border-white/[0.08] shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                        <Award className="w-4 h-4 text-amber-400" />
                        Artículos Más Consultados
                      </h3>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Interés e impresiones registradas en el catálogo digital
                      </p>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-white/[0.06] text-zinc-400 border border-white/[0.06]">
                      {totalViews.toLocaleString()} visitas
                    </span>
                  </div>

                  {topProducts.length === 0 ? (
                    <div className="py-12 text-center space-y-2">
                      <div className="w-10 h-10 rounded-2xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center mx-auto text-zinc-600">
                        <Package className="w-5 h-5" />
                      </div>
                      <p className="text-xs text-zinc-400 font-bold">Aún no hay visitas registradas</p>
                      <p className="text-[11px] text-zinc-500 max-w-xs mx-auto">
                        Cuando tus clientes escaneen el código QR y abran los artículos, aparecerán aquí ordenados por interés.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {topProducts.map((p, idx) => {
                        const pct = Math.max(4, Math.round(((p.viewsCount || 0) / maxViews) * 100));
                        const cat = categories.find((c) => c.id === p.categoryId);
                        return (
                          <div key={p.id} className="group">
                            <div className="flex items-center justify-between mb-1.5 gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className={`text-[10px] font-mono font-black w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                                  idx === 0
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                    : idx === 1
                                    ? 'bg-slate-400/20 text-slate-300 border border-slate-400/30'
                                    : idx === 2
                                    ? 'bg-amber-700/20 text-amber-500 border border-amber-700/30'
                                    : 'bg-white/[0.05] text-zinc-500 border border-white/[0.06]'
                                }`}>
                                  {idx + 1}
                                </span>
                                <span className="text-xs font-bold text-zinc-200 truncate group-hover:text-white transition">
                                  {p.name}
                                </span>
                                {cat && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-400 border border-white/[0.04] shrink-0 hidden sm:inline">
                                    {cat.name}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                {p.price > 0 && (
                                  <span className="text-[10px] font-mono text-zinc-400 font-bold">
                                    ${Number(p.price).toFixed(2)}
                                  </span>
                                )}
                                <span className="text-xs font-mono font-black text-amber-400">
                                  {(p.viewsCount || 0).toLocaleString()} <span className="text-[10px] text-zinc-500 font-normal">visitas</span>
                                </span>
                              </div>
                            </div>
                            <div className="h-2 w-full rounded-full bg-white/[0.05] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-300 group-hover:brightness-110"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* ── TARJETA DE LICENCIA & SUSCRIPCIÓN ──────────────────── */}
              <div className={`p-6 rounded-3xl border shadow-sm transition ${
                isLicenseExpired
                  ? 'bg-rose-950/20 border-rose-500/40'
                  : 'bg-[#181a24] border-white/[0.08]'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 ${
                      isLicenseExpired
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      <StoreIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-black text-white">{currentTenant.businessName}</h3>
                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          PLAN TODO INCLUIDO
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {isLicenseExpired
                          ? 'Tu periodo de servicio ha finalizado. Renueva para continuar transmitiendo.'
                          : 'Suscripción activa con sincronización en la nube y soporte incluido.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-black uppercase px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                      isLicenseExpired
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 animate-pulse'
                        : currentTenant.licenseStatus === 'active'
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${isLicenseExpired ? 'bg-rose-400' : 'bg-emerald-400'}`} />
                      {isLicenseExpired
                        ? 'Licencia Vencida'
                        : currentTenant.licenseStatus === 'active'
                        ? 'Licencia Activa'
                        : 'Prueba Gratuita'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(currentTenant.licenseKey)}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white text-xs font-mono font-bold border border-white/[0.08] transition flex items-center gap-1.5 active:scale-95"
                      title="Copiar PIN / Clave de Licencia"
                    >
                      <span>PIN: {currentTenant.licenseKey}</span>
                      {copiedCode === currentTenant.licenseKey ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 opacity-60" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 items-center">
                  <div>
                    <span className="text-[11px] text-zinc-500 block">Fecha de Expiración</span>
                    <span className={`text-xs font-bold ${isLicenseExpired ? 'text-rose-400' : 'text-zinc-200'}`}>
                      {expDate.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-zinc-500 block">Vigencia Restante</span>
                    <span className={`text-xs font-bold ${
                      isLicenseExpired
                        ? 'text-rose-400'
                        : diffDays <= 7
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}>
                      {isLicenseExpired
                        ? 'Expiró hace tiempo'
                        : `${diffDays} días restantes`}
                    </span>
                  </div>

                  <div className="sm:text-right">
                    <a
                      href={getRenewalWhatsAppUrl(currentTenant.businessName, currentTenant.licenseKey)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-zinc-950 font-black text-xs transition shadow-lg shadow-amber-500/20 active:scale-95"
                    >
                      <MessageCircle className="w-4 h-4" />
                      {isLicenseExpired ? 'Renovar Licencia ($1,500 MXN)' : 'Contactar Asistencia / Renovación'}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ============================================================== */}
        {/* PESTAÑA: CONFIGURACIÓN & CUENTA                                */}
        {/* ============================================================== */}
        {activeTab === 'settings' && currentTenant && (() => {
          const lic = checkTenantLicense(currentTenant);
          const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
          return (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Encabezado contextual móvil */}
              <div className="lg:hidden flex items-center justify-between gap-3 p-4 rounded-3xl bg-white dark:bg-[#14161f] border border-slate-200/80 dark:border-white/[0.08] shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                    <Settings className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-slate-900 dark:text-white">Configuración</h2>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">Identidad, logotipo y accesos</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLock}
                  className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30 text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" /> Salir
                </button>
              </div>

              {/* Grid principal de configuración: 2 columnas en desktop */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* ── COLUMNA IZQUIERDA (2 COLS): IDENTIDAD Y LOGOTIPO ── */}
                <div className="lg:col-span-2 space-y-6">

                  {/* 1. NOMBRE DEL NEGOCIO (PROTEGIDO) */}
                  <div className="bg-white dark:bg-[#181a24] p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                          <StoreIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-black text-slate-900 dark:text-white">Nombre Comercial del Negocio</h3>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400">Identificador público oficial de tu establecimiento</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                        <Lock className="w-3 h-3 text-amber-500" /> Nombre Protegido
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="relative">
                        <input
                          type="text"
                          readOnly
                          value={currentTenant.businessName}
                          className="w-full bg-slate-100/80 dark:bg-[#12141c] border border-slate-200 dark:border-white/[0.08] rounded-2xl px-4 py-3 text-sm font-black text-slate-900 dark:text-white cursor-not-allowed select-all focus:outline-none"
                        />
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500">
                          <Lock className="w-4 h-4" />
                        </div>
                      </div>
                    </div>

                    {/* Banner explicativo de protección */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#12141c]/90 border border-slate-200 dark:border-white/[0.06] space-y-2.5 text-xs text-slate-600 dark:text-zinc-400">
                      <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-zinc-200">
                        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>¿Por qué no es editable directamente?</span>
                      </div>
                      <p className="leading-relaxed text-[11px]">
                        El nombre comercial está vinculado a tus licencias de Smart TV, enlaces permanentes y certificados de transmisión. Para proteger tu cuenta contra accesos no autorizados y prevenir la transferencia indebida de licencias a terceros, los cambios de nombre requieren validación del titular.
                      </p>
                      <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium">
                          Válido únicamente para <strong>rebranding oficial</strong> o corrección de <strong>errores tipográficos</strong> (no transferible a terceros).
                        </p>
                        <a
                          href={`mailto:soporte@conviertv.com?subject=${encodeURIComponent(
                            `[Solicitud Rebranding / Corrección] - ${currentTenant.businessName} (${currentTenant.slug})`
                          )}&body=${encodeURIComponent(
                            `Estimado equipo de ConvierTV,\n\nSolicito la actualización del nombre comercial de mi negocio bajo los siguientes datos:\n\n• Nombre actual registrado: ${currentTenant.businessName}\n• Identificador (slug): ${currentTenant.slug}\n• Nuevo nombre solicitado: \n• Motivo del cambio: [Rebranding oficial / Corrección ortográfica]\n• Correo del titular registrado: ${currentTenant.ownerEmail || ''}\n• Teléfono registrado: ${currentTenant.phone || ''}\n\nNota: Confirmo que soy el titular legítimo de esta cuenta y que esta solicitud no corresponde a una venta o cesión de licencia a terceros.\n\nSaludos,\n${currentTenant.businessName}`
                          )}`}
                          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 font-bold text-xs border border-slate-300 dark:border-transparent transition shadow-sm shrink-0 active:scale-95"
                        >
                          <Mail className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span>Solicitar Cambio por Correo</span>
                          <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* 2. LOGOTIPO OFICIAL DEL NEGOCIO */}
                  <div className="bg-white dark:bg-[#181a24] p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-5">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-black text-slate-900 dark:text-white">Logotipo Oficial del Negocio</h3>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400">Se proyectará en tus Smart TVs, Catálogo QR y panel admin</p>
                        </div>
                      </div>
                      {currentTenant.logoUrl && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                          <Check className="w-3 h-3 text-emerald-500" /> Logotipo Activo
                        </span>
                      )}
                    </div>

                    {/* Banner de REQUISITOS OBLIGATORIOS (1:1, PNG transparente, calidad) */}
                    <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <h4 className="text-xs font-black text-amber-900 dark:text-amber-300">
                          Requisitos Clave para Transmisión en Pantallas
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <div className="p-3 rounded-xl bg-white/90 dark:bg-[#12141c]/90 border border-amber-200/70 dark:border-amber-500/20 shadow-sm space-y-1">
                          <span className="font-black text-amber-700 dark:text-amber-400 text-xs block">
                            📐 Formato 1:1 Cuadrado
                          </span>
                          <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-snug">
                            Debe tener la misma anchura y altura (ej: 512×512 px) para que encaje a la perfección sin recortarse ni estirarse.
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-white/90 dark:bg-[#12141c]/90 border border-amber-200/70 dark:border-amber-500/20 shadow-sm space-y-1">
                          <span className="font-black text-amber-700 dark:text-amber-400 text-xs block">
                            ✨ Formato PNG Transparente
                          </span>
                          <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-snug">
                            Guarda tu archivo como <strong>PNG sin fondo</strong> para evitar recuadros o parches blancos sobre el fondo de la TV.
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-white/90 dark:bg-[#12141c]/90 border border-amber-200/70 dark:border-amber-500/20 shadow-sm space-y-1">
                          <span className="font-black text-amber-700 dark:text-amber-400 text-xs block">
                            🖥️ Nitidez & Calidad (≥ 512px)
                          </span>
                          <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-snug">
                            Usa una resolución mínima de <strong>512×512 píxeles</strong> en alta calidad para verse nítido en pantallas 1080p y 4K.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Zona de subida y previsualización */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                      {/* Lado A: Selector de archivo y campo URL */}
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 block">
                          Cargar Archivo del Logo
                        </label>
                        <label className="border-2 border-dashed border-slate-300 dark:border-zinc-700 hover:border-amber-500 dark:hover:border-amber-400 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-50/50 hover:bg-amber-50/30 dark:bg-zinc-950/40 dark:hover:bg-zinc-950/80 group">
                          <input
                            type="file"
                            accept="image/png,image/webp,image/svg+xml,image/jpeg"
                            onChange={handleLogoFileChange}
                            disabled={isUploadingLogo || isSavingLogo}
                            className="hidden"
                          />
                          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 group-hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2 transition">
                            <UploadCloud className="w-6 h-6" />
                          </div>
                          <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                            {isUploadingLogo ? 'Subiendo archivo...' : 'Haz clic o arrastra tu PNG aquí'}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-zinc-500 mt-1">
                            PNG recomendado (fondo transparente), WebP o SVG (máx. 10MB)
                          </p>
                        </label>

                        {logoUploadError && (
                          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-[11px] font-bold text-amber-800 dark:text-amber-300 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                            <span>{logoUploadError}</span>
                          </div>
                        )}
                      </div>

                      {/* Lado B: Previsualizador interactivo dual */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                            Previsualización en Pantalla
                          </label>
                          <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-[10px]">
                            <button
                              type="button"
                              onClick={() => setLogoPreviewTheme('dark')}
                              className={`px-2 py-0.5 rounded-lg font-bold transition ${
                                logoPreviewTheme === 'dark'
                                  ? 'bg-zinc-950 text-amber-400 shadow-sm'
                                  : 'text-slate-600 dark:text-zinc-400'
                              }`}
                            >
                              📺 Fondo TV
                            </button>
                            <button
                              type="button"
                              onClick={() => setLogoPreviewTheme('light')}
                              className={`px-2 py-0.5 rounded-lg font-bold transition ${
                                logoPreviewTheme === 'light'
                                  ? 'bg-white text-slate-900 shadow-sm'
                                  : 'text-slate-600 dark:text-zinc-400'
                              }`}
                            >
                              📱 Fondo Claro
                            </button>
                          </div>
                        </div>

                        {/* Caja del preview */}
                        <div
                          className={`rounded-2xl p-5 border flex flex-col items-center justify-center text-center min-h-[180px] transition-colors relative ${
                            logoPreviewTheme === 'dark'
                              ? 'bg-[#12141c] border-zinc-800 text-white'
                              : 'bg-slate-100 border-slate-200 text-slate-900'
                          }`}
                        >
                          {logoInput.trim() ? (
                            <div className="space-y-3 flex flex-col items-center">
                              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center p-1.5 border border-white/10 shadow-lg bg-black/10 backdrop-blur-sm overflow-hidden">
                                <img
                                  src={logoInput.trim()}
                                  alt="Logo preview"
                                  className="w-full h-full object-contain"
                                  onError={() => setLogoUploadError('No se pudo cargar la imagen desde la URL especificada.')}
                                />
                              </div>
                              <div className="text-center">
                                <p className="text-xs font-black truncate max-w-[200px]">
                                  {currentTenant.businessName}
                                </p>
                                {logoDimensions && (
                                  <div className="flex items-center justify-center gap-1.5 mt-1 text-[10px]">
                                    <span className="font-mono text-zinc-400">
                                      {logoDimensions.width} × {logoDimensions.height} px
                                    </span>
                                    {logoDimensions.isSquare ? (
                                      <span className="font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.2 rounded">
                                        1:1 ✓
                                      </span>
                                    ) : (
                                      <span className="font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.2 rounded">
                                        No es 1:1
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1.5 text-center text-slate-400 dark:text-zinc-500">
                              <div className="w-12 h-12 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 flex items-center justify-center mx-auto text-slate-400">
                                <ImageIcon className="w-5 h-5 opacity-50" />
                              </div>
                              <p className="text-xs font-bold">Sin logotipo configurado</p>
                              <p className="text-[10px]">Las Smart TVs mostrarán la inicial de tu negocio</p>
                            </div>
                          )}
                        </div>

                        {/* Botones de acción */}
                        <div className="flex items-center gap-2 pt-1">
                          {currentTenant.logoUrl && (
                            <button
                              type="button"
                              onClick={() => handleSaveLogo('')}
                              disabled={isSavingLogo}
                              className="px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30 text-xs font-bold transition flex items-center gap-1.5 active:scale-95 shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Eliminar</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleSaveLogo(logoInput.trim())}
                            disabled={isSavingLogo || isUploadingLogo || logoInput.trim() === (currentTenant.logoUrl || '')}
                            className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 font-black text-xs transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-1.5 active:scale-95"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>{isSavingLogo ? 'Guardando...' : 'Guardar Logotipo'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── COLUMNA DERECHA (1 COL): ACCESOS, SUSCRIPCIÓN Y SEGURIDAD ── */}
                <div className="space-y-6">

                  {/* 3. ENLACES DIRECTOS DEL NEGOCIO */}
                  <div className="bg-white dark:bg-[#181a24] p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                        <QrCode className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900 dark:text-white">Accesos Directos</h3>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">Tus direcciones de transmisión</p>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {/* URL Smart TV */}
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                            <Tv className="w-3 h-3 text-amber-500" /> Pantalla Smart TV
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleCopyCode(`${currentOrigin}/tv/${currentTenant.slug}`)}
                              className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline"
                            >
                              {copiedCode === `${currentOrigin}/tv/${currentTenant.slug}` ? '¡Copiado!' : 'Copiar'}
                            </button>
                            <span className="text-slate-300 dark:text-zinc-700">•</span>
                            <Link
                              href={`/tv/${currentTenant.slug}`}
                              target="_blank"
                              className="text-[10px] font-bold text-slate-600 dark:text-zinc-400 hover:text-amber-500 flex items-center gap-0.5"
                            >
                              Abrir <ExternalLink className="w-2.5 h-2.5" />
                            </Link>
                          </div>
                        </div>
                        <p className="font-mono font-bold text-slate-800 dark:text-zinc-200 truncate text-[11px]">
                          /tv/{currentTenant.slug}
                        </p>
                      </div>

                      {/* URL Menú QR */}
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                            <Smartphone className="w-3 h-3 text-emerald-500" /> Catálogo QR Móvil
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleCopyCode(`${currentOrigin}/m/${currentTenant.slug}`)}
                              className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline"
                            >
                              {copiedCode === `${currentOrigin}/m/${currentTenant.slug}` ? '¡Copiado!' : 'Copiar'}
                            </button>
                            <span className="text-slate-300 dark:text-zinc-700">•</span>
                            <Link
                              href={`/m/${currentTenant.slug}`}
                              target="_blank"
                              className="text-[10px] font-bold text-slate-600 dark:text-zinc-400 hover:text-amber-500 flex items-center gap-0.5"
                            >
                              Abrir <ExternalLink className="w-2.5 h-2.5" />
                            </Link>
                          </div>
                        </div>
                        <p className="font-mono font-bold text-slate-800 dark:text-zinc-200 truncate text-[11px]">
                          /m/{currentTenant.slug}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 4. CREDENCIALES & PIN DE ACCESO */}
                  <div className="bg-white dark:bg-[#181a24] p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                        <Lock className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900 dark:text-white">PIN de Administrador</h3>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">Protege el acceso a este panel</p>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
                          PIN de 6 dígitos
                        </span>
                        <span className="text-xl font-mono font-black tracking-widest text-amber-600 dark:text-amber-400">
                          {showAdminPin ? (currentTenant.adminPin || '123456') : '••••••'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowAdminPin(!showAdminPin)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition"
                          title={showAdminPin ? 'Ocultar PIN' : 'Mostrar PIN'}
                        >
                          {showAdminPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(currentTenant.adminPin || '123456')}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-bold border border-amber-500/25 transition active:scale-95"
                        >
                          {copiedCode === (currentTenant.adminPin || '123456') ? (
                            <><Check className="w-3.5 h-3.5" /> Copiado</>
                          ) : (
                            <><Copy className="w-3.5 h-3.5" /> Copiar</>
                          )}
                        </button>
                      </div>
                    </div>

                    {!pinChangeOpen ? (
                      <button
                        type="button"
                        onClick={() => { setPinChangeOpen(true); setNewPinInput(''); setPinError(''); }}
                        className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-bold transition flex items-center justify-center gap-1.5"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Cambiar mi PIN
                      </button>
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2.5">
                        <label className="text-xs font-bold text-amber-900 dark:text-amber-300 block">
                          Ingresa tu nuevo PIN (6 dígitos):
                        </label>
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={6}
                          value={newPinInput}
                          onChange={(e) => {
                            setNewPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                            setPinError('');
                          }}
                          placeholder="••••••"
                          className="w-full bg-white dark:bg-zinc-950 border border-amber-400 rounded-xl px-3 py-2 text-base font-mono font-bold tracking-widest text-center focus:outline-none"
                          autoFocus
                        />
                        {pinError && (
                          <p className="text-[11px] font-bold text-rose-500">{pinError}</p>
                        )}
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => { setPinChangeOpen(false); setNewPinInput(''); }}
                            className="flex-1 py-1.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-zinc-800 text-xs font-bold transition text-slate-700 dark:text-zinc-300"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={handleUpdatePin}
                            disabled={isChangingPin || newPinInput.length !== 6}
                            className="flex-1 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 text-xs font-black transition shadow-sm"
                          >
                            {isChangingPin ? 'Actualizando...' : 'Guardar PIN'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 5. SUSCRIPCIÓN & RECURSOS ASIGNADOS */}
                  <div className="bg-white dark:bg-[#181a24] p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900 dark:text-white">Suscripción & Capacidad</h3>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">Recursos autorizados para tu negocio</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                        <span className="text-slate-600 dark:text-zinc-400 font-medium">Estado de membresía</span>
                        <span className={`font-black uppercase text-[10px] px-2 py-0.5 rounded-full border ${
                          lic.isExpired
                            ? 'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-500/10 dark:text-rose-400'
                            : lic.isPaused
                            ? 'bg-sky-50 text-sky-700 border-sky-300 dark:bg-sky-500/10 dark:text-sky-400'
                            : currentTenant.licenseStatus === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-500/10 dark:text-amber-400'
                        }`}>
                          {lic.isExpired ? 'Vencida' : lic.isPaused ? 'Pausada' : currentTenant.licenseStatus === 'active' ? 'Activa' : `Prueba (${lic.daysRemaining}d)`}
                        </span>
                      </div>

                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                        <span className="text-slate-600 dark:text-zinc-400 font-medium flex items-center gap-1.5">
                          <Tv className="w-3.5 h-3.5 text-blue-500" /> Pantallas Smart TV
                        </span>
                        <span className="font-mono font-black text-slate-900 dark:text-white">
                          {screens.length} / {currentTenant.maxScreens || 3} autorizadas
                        </span>
                      </div>

                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                        <span className="text-slate-600 dark:text-zinc-400 font-medium flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-amber-500" /> Cupo de Banners
                        </span>
                        <span className="font-mono font-black text-slate-900 dark:text-white">
                          {banners.length} / {currentTenant.maxBanners || 5} asignados
                        </span>
                      </div>

                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                        <span className="text-slate-600 dark:text-zinc-400 font-medium flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-emerald-500" /> Catálogo Digital
                        </span>
                        <span className="font-mono font-black text-slate-900 dark:text-white">
                          {products.length} productos activos
                        </span>
                      </div>
                    </div>

                    <a
                      href={getRenewalWhatsAppUrl(currentTenant.businessName, currentTenant.licenseKey)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-95"
                    >
                      <MessageCircle className="w-4 h-4" /> Solicitar Banners o Pantallas Extra
                    </a>
                  </div>

                  {/* 6. BLOQUEAR PANEL */}
                  <div className="bg-white dark:bg-[#181a24] p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-700 dark:text-zinc-300 shrink-0">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900 dark:text-white">Seguridad de la Sesión</h3>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">Control de acceso del navegador</p>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">
                      Si compartes este dispositivo o terminaste de editar tu catálogo, bloquea el panel para exigir el PIN de acceso.
                    </p>

                    <button
                      type="button"
                      onClick={onLock}
                      className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 dark:bg-zinc-800 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 text-slate-700 dark:text-zinc-300 font-black text-xs border border-slate-200 dark:border-zinc-700 transition flex items-center justify-center gap-2 active:scale-95"
                    >
                      <Lock className="w-4 h-4" /> Bloquear Panel de Control
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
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
                        <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Destacar en sección Ofertas del Catálogo QR
                      </span>
                      <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">
                        Aparecerá en la pestaña principal de ofertas destacadas en el teléfono del cliente.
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
                    disabled={categories.length === 0}
                    className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 text-xs font-black shadow-lg shadow-amber-500/20 transition"
                  >
                    {editingProduct ? 'Guardar Cambios' : 'Crear Producto'}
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
