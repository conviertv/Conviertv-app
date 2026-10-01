'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Layers,
  Monitor,
  Unlink,
  Tv,
  Plus,
  ExternalLink,
  Trash2,
  LayoutGrid,
  Settings,
  Image as ImageIcon,
  Film,
  Play,
  Check,
  Package,
  Tag,
  Copy,
  Smartphone,
  Eye,
  Loader2,
  UtensilsCrossed,
} from 'lucide-react';
import { MediaUpload } from '@/components/MediaUpload';
import { ToggleSwitch } from '@/components/admin/ToggleSwitch';
import { getRenewalWhatsAppUrl } from '@/lib/license';
import { Screen, Tenant, Category, Product, DisplayMode } from '@/lib/types';

// Convierte cualquier formato de URL de YouTube al formato embed requerido por iframes
function toYouTubeEmbed(url: string): string {
  if (!url) return url;
  try {
    const u = new URL(url);
    if (u.pathname.startsWith('/embed/')) return url;
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.slice(1).split('?')[0];
      return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}`;
    }
    const watchId = u.searchParams.get('v');
    if (watchId) {
      return `https://www.youtube.com/embed/${watchId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${watchId}`;
    }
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

// Input de URL con botón "Guardar" explícito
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
          className={`flex-1 bg-zinc-100 dark:bg-zinc-950 border rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none transition ${
            disabled
              ? 'border-zinc-200 dark:border-zinc-800/50 opacity-40 cursor-not-allowed'
              : dirty
              ? 'border-amber-500/60 focus:border-amber-400'
              : 'border-zinc-200 dark:border-zinc-800 focus:border-amber-400'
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
        <p className="text-[11px] text-amber-500 dark:text-amber-400 flex items-center gap-1">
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
        className={`w-full bg-zinc-100 dark:bg-zinc-950 border rounded-xl p-3 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none transition ${
          dirty ? 'border-amber-500/60 focus:border-amber-400' : 'border-zinc-200 dark:border-zinc-800 focus:border-amber-400'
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

// Input numérico de segundos con estado local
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
      className="w-full bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-400"
    />
  );
}

// Vista Previa a Escala Proporcional (Smart TV 1080p)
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
      <div className="relative mx-auto rounded-2xl bg-zinc-950 p-2 sm:p-3 shadow-2xl border border-zinc-800">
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
            ↻ Refrescar
          </button>
        </div>

        <div
          ref={containerRef}
          style={{ height: `${containerHeight}px` }}
          className="relative w-full overflow-hidden rounded-xl bg-black"
        >
          <iframe
            key={previewUrl}
            src={previewUrl}
            title="Smart TV Preview"
            style={{
              width: `${baseWidth}px`,
              height: `${baseHeight}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className="border-0 pointer-events-none absolute top-0 left-0"
          />
        </div>
      </div>
    </div>
  );
}

interface ScreensTabProps {
  screens: Screen[];
  setScreens: React.Dispatch<React.SetStateAction<Screen[]>>;
  currentScreen?: Screen;
  currentTenant: Tenant;
  slug: string;
  activeFusionGroup?: string | null;
  fusedScreens: Screen[];
  screenSubTab: 'content' | 'hardware';
  setScreenSubTab: (v: 'content' | 'hardware') => void;
  updatingScreen: boolean;
  showTvPreview: boolean;
  setShowTvPreview: React.Dispatch<React.SetStateAction<boolean>>;
  copiedCode: string | null;
  categories: Category[];
  products: Product[];
  setTvWizardOpen: (v: boolean) => void;
  handleOpenFusionModal: () => void;
  setFusionSimulatorOpen: (v: boolean) => void;
  handleDissolveFusion: (group: string) => void;
  setSelectedScreenId: (id: string) => void;
  checkLicenseGuard: () => boolean;
  loadData: () => Promise<void>;
  triggerFeedback: (msg: string, type?: 'success' | 'error') => void;
  handleUpdateCurrentScreen: (patch: Partial<Screen>) => Promise<void>;
  setScreenToDelete: (s: Screen | null) => void;
  handleChangeDisplayMode: (mode: DisplayMode) => void;
  handleCopyCode: (code: string) => void;
  handleUnpairScreen: (screenId: string) => void;
}

export function ScreensTab({
  screens,
  setScreens,
  currentScreen,
  currentTenant,
  slug,
  activeFusionGroup,
  fusedScreens,
  screenSubTab,
  setScreenSubTab,
  updatingScreen,
  showTvPreview,
  setShowTvPreview,
  copiedCode,
  categories,
  products,
  setTvWizardOpen,
  handleOpenFusionModal,
  setFusionSimulatorOpen,
  handleDissolveFusion,
  setSelectedScreenId,
  checkLicenseGuard,
  loadData,
  triggerFeedback,
  handleUpdateCurrentScreen,
  setScreenToDelete,
  handleChangeDisplayMode,
  handleCopyCode,
  handleUnpairScreen,
}: ScreensTabProps) {
  return (
    <div className="space-y-5">
      {/* ENCABEZADO DE SECCIÓN CON ACCIONES (Solo móvil; en desktop ya está en barra superior unificada) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 lg:hidden">
        <div>
          <h2 className="text-lg font-black text-zinc-900 dark:text-white">Smart TVs & Pantallas Digitales</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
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
        <div className="p-4 rounded-3xl bg-gradient-to-br from-amber-500/15 via-white dark:via-[#181a24] to-zinc-100 dark:to-zinc-900 border border-amber-500/30 shadow-xl space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex-shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white">
                    Fusión Multipantalla Activa ({fusedScreens.length} TVs)
                  </h3>
                  <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-md bg-amber-500 text-zinc-950 shadow">
                    {fusedScreens[0]?.fusionLayout === 'panoramic' && 'Videowall Panorámico'}
                    {fusedScreens[0]?.fusionLayout === 'complementary' && 'Complementario'}
                    {fusedScreens[0]?.fusionLayout === 'category_split' && '⭐ Menú por Secciones'}
                    {!fusedScreens[0]?.fusionLayout && 'Fusionado'}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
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
                className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-white/[0.08] hover:bg-zinc-200 dark:hover:bg-white/[0.14] text-zinc-700 dark:text-zinc-200 text-xs font-bold border border-zinc-200 dark:border-white/[0.08] transition flex items-center gap-1.5 active:scale-95"
              >
                <Monitor className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" /> Simular
              </button>
              <button
                type="button"
                onClick={() => handleDissolveFusion(activeFusionGroup)}
                className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-bold border border-rose-500/30 transition flex items-center gap-1.5 active:scale-95"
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
                className="p-2.5 rounded-2xl bg-zinc-100 dark:bg-black/40 border border-amber-500/20 text-center space-y-0.5"
              >
                <span className="text-[9px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 block truncate">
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
                <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">{fs.screenName}</p>
                <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">{fs.pairingCode}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SELECTOR HORIZONTAL DE PANTALLAS (DEVICE PILL BAR) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Tv className="w-3.5 h-3.5 text-amber-500" /> Pantallas Disponibles:
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTvWizardOpen(true)}
              className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 transition flex items-center gap-1 py-1 px-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" /> Asistente Paso a Paso
            </button>
            {screens.length >= 2 && !activeFusionGroup && (
              <button
                type="button"
                onClick={handleOpenFusionModal}
                className="text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition flex items-center gap-1 py-1 px-2.5 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.12] border border-zinc-200 dark:border-white/[0.08] active:scale-95"
              >
                <Layers className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" /> Fusionar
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
                      ? 'bg-amber-500/15 border-amber-500 text-zinc-900 dark:text-white shadow-md shadow-amber-500/10 ring-1 ring-amber-500/30 font-black'
                      : 'bg-white dark:bg-[#181a24] border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:border-amber-400/40'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${sc.isPaired ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50 animate-pulse' : 'bg-amber-400'}`} />
                  <span className="truncate max-w-[140px] sm:max-w-[200px]">{sc.screenName}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-black/20 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-white/[0.06]">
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
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border border-dashed border-zinc-300 dark:border-white/[0.15] bg-zinc-50 dark:bg-white/[0.02] hover:bg-amber-500/[0.08] hover:border-amber-500/40 text-xs font-bold text-zinc-500 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition shrink-0 active:scale-95"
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
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl border border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 text-xs font-bold transition shrink-0"
            title="Solicitar pantallas adicionales ($500 MXN / año)"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>+ TV 4 (Expansión)</span>
          </a>
        </div>
      </div>

      {/* DETALLES Y CONFIGURACIÓN DE LA PANTALLA SELECCIONADA */}
      {currentScreen ? (
        <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#181a24] border border-zinc-200 dark:border-white/[0.08] shadow-sm space-y-5">
          {/* 1. ENCABEZADO DE LA PANTALLA SELECCIONADA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-white/[0.08]">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase text-amber-500 tracking-wider flex items-center gap-1">
                  <Tv className="w-3.5 h-3.5" /> Control de Pantalla
                </span>
                <span className="text-zinc-300 dark:text-zinc-600">•</span>
                <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-black/20 px-2 py-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.06]">
                  {currentScreen.orientation === 'portrait' ? 'Vertical (9:16 Tótem)' : 'Horizontal (16:9 TV)'}
                </span>
                <span className="text-zinc-300 dark:text-zinc-600">•</span>
                {currentScreen.isPaired ? (
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Sincronizada
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/15 border border-amber-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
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
                  className="bg-transparent hover:bg-zinc-100 dark:hover:bg-white/[0.04] focus:bg-zinc-50 dark:focus:bg-black/30 border border-transparent hover:border-zinc-200 dark:hover:border-white/[0.1] focus:border-amber-400 rounded-xl px-2 py-1 text-base sm:text-lg font-black text-zinc-900 dark:text-white transition focus:outline-none w-full max-w-md"
                  title="Toca para renombrar pantalla"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                href={`/tv/${currentTenant.slug}`}
                target="_blank"
                className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-xs font-bold transition flex items-center gap-1.5 active:scale-95"
                title="Abrir TV en el navegador"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir en TV</span>
              </Link>

              {screens.length > 1 && (
                <button
                  type="button"
                  onClick={() => setScreenToDelete(currentScreen)}
                  className="p-2 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-rose-500/20 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 border border-zinc-200 dark:border-white/[0.06] transition active:scale-95"
                  title="Eliminar pantalla"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* 2. SUB-PESTAÑAS DE PANTALLA: CONTENIDO vs DISPOSITIVO */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-zinc-100 dark:bg-black/20 border border-zinc-200 dark:border-white/[0.08] rounded-2xl">
            <button
              type="button"
              onClick={() => setScreenSubTab('content')}
              className={`py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
                screenSubTab === 'content'
                  ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-white dark:hover:bg-white/[0.04]'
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
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-white dark:hover:bg-white/[0.04]'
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
                  <label className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    Plantilla Visual:
                  </label>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Modo de visualización</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {/* 1. Super */}
                  <button
                    type="button"
                    disabled={updatingScreen}
                    onClick={() => handleChangeDisplayMode('super')}
                    className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                      currentScreen.displayMode === 'super'
                        ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg shadow-amber-500/20'
                        : 'bg-zinc-50 dark:bg-black/30 border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:border-amber-400/50 dark:hover:border-white/[0.16]'
                    } ${updatingScreen ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className={`p-1.5 rounded-lg ${currentScreen.displayMode === 'super' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'}`}>
                        {updatingScreen && currentScreen.displayMode === 'super' ? <Loader2 className="w-4 h-4 animate-spin" /> : <LayoutGrid className="w-4 h-4" />}
                      </div>
                      {currentScreen.displayMode === 'super' && (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-zinc-950/20">ACTIVA ✓</span>
                      )}
                    </div>
                    <p className="text-xs font-black leading-tight">1. Catálogo Digital</p>
                    <p className={`text-[10px] mt-0.5 line-clamp-2 ${currentScreen.displayMode === 'super' ? 'text-zinc-900' : 'text-zinc-500 dark:text-zinc-400'}`}>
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
                        : 'bg-zinc-50 dark:bg-black/30 border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:border-amber-400/50 dark:hover:border-white/[0.16]'
                    } ${updatingScreen ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className={`p-1.5 rounded-lg ${currentScreen.displayMode === 'banners' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'}`}>
                        {updatingScreen && currentScreen.displayMode === 'banners' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                      </div>
                      {currentScreen.displayMode === 'banners' && (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-zinc-950/20">ACTIVA ✓</span>
                      )}
                    </div>
                    <p className="text-xs font-black leading-tight">2. Banners & Spots</p>
                    <p className={`text-[10px] mt-0.5 line-clamp-2 ${currentScreen.displayMode === 'banners' ? 'text-zinc-900' : 'text-zinc-500 dark:text-zinc-400'}`}>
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
                        : 'bg-zinc-50 dark:bg-black/30 border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:border-amber-400/50 dark:hover:border-white/[0.16]'
                    } ${updatingScreen ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className={`p-1.5 rounded-lg ${currentScreen.displayMode === 'cadena' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'}`}>
                        {updatingScreen && currentScreen.displayMode === 'cadena' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
                      </div>
                      {currentScreen.displayMode === 'cadena' && (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-zinc-950/20">ACTIVA ✓</span>
                      )}
                    </div>
                    <p className="text-xs font-black leading-tight">3. Cadena Franquicia</p>
                    <p className={`text-[10px] mt-0.5 line-clamp-2 ${currentScreen.displayMode === 'cadena' ? 'text-zinc-900' : 'text-zinc-500 dark:text-zinc-400'}`}>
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
                        : 'bg-zinc-50 dark:bg-black/30 border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:border-amber-400/50 dark:hover:border-white/[0.16]'
                    } ${updatingScreen ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className={`p-1.5 rounded-lg ${currentScreen.displayMode === 'reproductor' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'}`}>
                        {updatingScreen && currentScreen.displayMode === 'reproductor' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                      </div>
                      {currentScreen.displayMode === 'reproductor' && (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-zinc-950/20">ACTIVA ✓</span>
                      )}
                    </div>
                    <p className="text-xs font-black leading-tight">4. Reproductor & Live</p>
                    <p className={`text-[10px] mt-0.5 line-clamp-2 ${currentScreen.displayMode === 'reproductor' ? 'text-zinc-900' : 'text-zinc-500 dark:text-zinc-400'}`}>
                      Video continuo o transmisión web / YouTube.
                    </p>
                  </button>

                  {/* 5. Menu */}
                  <button
                    type="button"
                    disabled={updatingScreen}
                    onClick={() => handleChangeDisplayMode('menu')}
                    className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                      currentScreen.displayMode === 'menu'
                        ? 'bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-lg shadow-amber-500/20'
                        : 'bg-zinc-50 dark:bg-black/30 border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:border-amber-400/50 dark:hover:border-white/[0.16]'
                    } ${updatingScreen ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className={`p-1.5 rounded-lg ${currentScreen.displayMode === 'menu' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'}`}>
                        {updatingScreen && currentScreen.displayMode === 'menu' ? <Loader2 className="w-4 h-4 animate-spin" /> : <UtensilsCrossed className="w-4 h-4" />}
                      </div>
                      {currentScreen.displayMode === 'menu' && (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-zinc-950/20">ACTIVA ✓</span>
                      )}
                    </div>
                    <p className="text-xs font-black leading-tight">5. Menú Restaurante</p>
                    <p className={`text-[10px] mt-0.5 line-clamp-2 ${currentScreen.displayMode === 'menu' ? 'text-zinc-900' : 'text-zinc-500 dark:text-zinc-400'}`}>
                      Carta digital estilo restaurant premium, con categorías, precios y destacados.
                    </p>
                  </button>
                </div>
              </div>

              {/* FILTRO DE PRODUCTOS A PROYECTAR */}
              {(currentScreen.displayMode === 'super' || currentScreen.displayMode === 'cadena') && (
                <div className="pt-3 border-t border-zinc-200 dark:border-white/[0.06] space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-xs font-black text-zinc-900 dark:text-white flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                      Productos a Proyectar en esta Pantalla:
                    </label>
                    {currentScreen.assignedCategoryId === '__featured__' ? (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30 flex items-center gap-1">
                        <Tv className="w-3 h-3" /> Modo Promociones ({products.filter((p) => p.isFeatured).length} en TV)
                      </span>
                    ) : !currentScreen.assignedCategoryId ? (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                        Todo el Catálogo ({products.filter((p) => p.isAvailable).length})
                      </span>
                    ) : (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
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
                          ? 'bg-blue-500/15 border-blue-500/50 text-zinc-900 dark:text-white shadow-sm ring-1 ring-blue-500/30'
                          : 'bg-zinc-50 dark:bg-black/30 border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-blue-400/40'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-black text-blue-600 dark:text-blue-400 flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5" /> Solo Promociones en TV
                          </span>
                          {currentScreen.assignedCategoryId === '__featured__' && (
                            <Check className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-snug">
                          Artículos con distintivo [📺 En TV]. Ideal para ofertas del día.
                        </p>
                      </div>
                      <div className="mt-2 text-[10px] font-mono text-blue-600 dark:text-blue-300/80 font-bold">
                        {products.filter((p) => p.isFeatured).length} artículos marcados
                      </div>
                    </button>

                    {/* Opción 2: Todo el Catálogo */}
                    <button
                      type="button"
                      onClick={() => handleUpdateCurrentScreen({ assignedCategoryId: null })}
                      className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                        !currentScreen.assignedCategoryId
                          ? 'bg-amber-500/15 border-amber-500/50 text-zinc-900 dark:text-white shadow-sm ring-1 ring-amber-500/30'
                          : 'bg-zinc-50 dark:bg-black/30 border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-amber-400/40'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-black text-amber-600 dark:text-amber-400 flex items-center gap-1">
                            <Package className="w-3.5 h-3.5" /> Todo el Catálogo
                          </span>
                          {!currentScreen.assignedCategoryId && (
                            <Check className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-snug">
                          Rota todos los productos disponibles en inventario en bloques continuos.
                        </p>
                      </div>
                      <div className="mt-2 text-[10px] font-mono text-amber-600 dark:text-amber-300/80 font-bold">
                        {products.filter((p) => p.isAvailable).length} artículos disponibles
                      </div>
                    </button>

                    {/* Opción 3: Departamento Específico */}
                    <div className={`p-3 rounded-2xl border flex flex-col justify-between ${
                      currentScreen.assignedCategoryId && currentScreen.assignedCategoryId !== '__featured__'
                        ? 'bg-purple-500/15 border-purple-500/50 text-zinc-900 dark:text-white shadow-sm ring-1 ring-purple-500/30'
                        : 'bg-zinc-50 dark:bg-black/30 border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400'
                    }`}>
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-black text-purple-600 dark:text-purple-400 flex items-center gap-1">
                            <Tag className="w-3.5 h-3.5" /> Por Departamento
                          </span>
                          {currentScreen.assignedCategoryId && currentScreen.assignedCategoryId !== '__featured__' && (
                            <Check className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-snug mb-2">
                          Muestra solo los artículos de una sección específica.
                        </p>
                      </div>
                      <select
                        value={currentScreen.assignedCategoryId && currentScreen.assignedCategoryId !== '__featured__' ? currentScreen.assignedCategoryId : ''}
                        onChange={(e) => handleUpdateCurrentScreen({ assignedCategoryId: e.target.value || null })}
                        className="w-full bg-white dark:bg-[#12141c] border border-zinc-200 dark:border-white/[0.08] rounded-xl px-2.5 py-1.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-400 cursor-pointer"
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
                <div className="space-y-3 pt-3 border-t border-zinc-200 dark:border-white/[0.06]">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-2">
                      Configuración Multimedia & Video
                    </h4>
                    <span className="text-[10px] font-bold text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-white/[0.06] px-2 py-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.06]">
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

                      <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-black/20 border border-zinc-200 dark:border-white/[0.08] space-y-2">
                        <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block">
                          O Transmisión en Vivo / Video de YouTube:
                        </label>
                        <ScreenUrlInput
                          value={currentScreen.liveVideoUrl || ''}
                          onSave={(v) => handleUpdateCurrentScreen({ liveVideoUrl: v })}
                          placeholder="https://www.youtube.com/watch?v=... o https://www.youtube.com/live/..."
                        />
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                          Ideal para transmitir YouTube Live, canales informativos públicos o videos musicales de ambientación.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* CONTROLES RÁPIDOS DE PANTALLA: MARQUESINA, QR & ROTACIÓN */}
              <div className="pt-3 border-t border-zinc-200 dark:border-white/[0.06] space-y-3">
                <h4 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                  Elementos Visuales en Pantalla:
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Marquesina */}
                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-black/20 border border-zinc-200 dark:border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-900 dark:text-white">Marquesina Informativa (Ticker)</span>
                      <ToggleSwitch
                        checked={currentScreen.tickerEnabled}
                        onChange={(val) => handleUpdateCurrentScreen({ tickerEnabled: val })}
                      />
                    </div>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight">Texto continuo en el pie de la TV</p>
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
                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-black/20 border border-zinc-200 dark:border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-900 dark:text-white">Código QR para Clientes</span>
                      <ToggleSwitch
                        checked={currentScreen.qrEnabled}
                        onChange={(val) => handleUpdateCurrentScreen({ qrEnabled: val })}
                      />
                    </div>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      Proyecta el código QR para que los comensales y clientes abran el catálogo digital en sus celulares.
                    </p>
                  </div>
                </div>

                {/* Tiempo de Rotación */}
                {currentScreen.displayMode !== 'reproductor' && (
                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-black/20 border border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold text-zinc-900 dark:text-white block">Tiempo de Rotación</span>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Segundos por diapositiva (Recomendado: 6 a 12s)</span>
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
                <label className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider block">
                  Orientación Física de la Pantalla:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateCurrentScreen({ orientation: 'landscape' })}
                    className={`p-3.5 rounded-2xl border text-center transition flex items-center justify-center gap-2 ${
                      currentScreen.orientation === 'landscape'
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-700 dark:text-amber-300 font-bold ring-1 ring-amber-500/30'
                        : 'bg-zinc-50 dark:bg-black/30 border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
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
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-700 dark:text-amber-300 font-bold ring-1 ring-amber-500/30'
                        : 'bg-zinc-50 dark:bg-black/30 border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 rotate-90" />
                    <span className="text-xs">Vertical (Tótem 9:16)</span>
                  </button>
                </div>
              </div>

              {/* TARJETA DE EMPAREJAMIENTO */}
              <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-black/30 border border-zinc-200 dark:border-white/[0.08] space-y-3">
                <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <Tv className="w-3.5 h-3.5 text-amber-500" /> Código de Emparejamiento Smart TV
                </span>

                <div className="flex items-center gap-3">
                  <span className="text-3xl font-black text-amber-600 dark:text-amber-400 font-mono tracking-wider">
                    {currentScreen.pairingCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(currentScreen.pairingCode)}
                    className="p-2 rounded-xl bg-white dark:bg-white/[0.08] hover:bg-amber-500/20 text-zinc-600 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 border border-zinc-200 dark:border-white/[0.08] transition"
                    title="Copiar código de emparejamiento"
                  >
                    {copiedCode === currentScreen.pairingCode ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug">
                  En el navegador de tu Smart TV, visita <code className="text-zinc-900 dark:text-white bg-zinc-200 dark:bg-white/[0.08] px-1.5 py-0.5 rounded font-mono">/tv/{slug}</code> e introduce este código para sincronizar.
                </p>

                <div className="pt-2 flex items-center gap-3">
                  {currentScreen.isPaired ? (
                    <button
                      type="button"
                      onClick={() => handleUnpairScreen(currentScreen.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold transition active:scale-95"
                    >
                      <Unlink className="w-3.5 h-3.5" /> Desvincular TV
                    </button>
                  ) : (
                    <span className="text-xs text-amber-600 dark:text-amber-400 font-bold bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20">
                      Esperando conexión desde la Smart TV
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-8 text-center rounded-3xl bg-white dark:bg-[#181a24] border border-dashed border-zinc-300 dark:border-white/[0.12] space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-500 dark:text-amber-400">
            <Tv className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-black text-zinc-900 dark:text-white">No tienes ninguna Smart TV activada</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mt-1 leading-relaxed">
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
      <div className="rounded-3xl bg-white dark:bg-[#181a24] border border-zinc-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setShowTvPreview((v) => !v)}
          className="w-full flex items-center justify-between p-4 sm:p-5 hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
              <Eye className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            </div>
            <div className="text-left">
              <p className="text-sm font-black text-zinc-900 dark:text-white flex items-center gap-2">
                Vista Previa de TV en Vivo
                {currentScreen && (
                  <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-white/[0.06] px-2 py-0.5 rounded-md border border-zinc-200 dark:border-white/[0.06]">
                    {currentScreen.orientation === 'portrait' ? 'Vertical 9:16' : 'Horizontal 16:9'}
                  </span>
                )}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Previsualiza exactamente lo que se proyecta en tus Smart TVs</p>
            </div>
          </div>
          <div className={`text-xs font-bold px-3.5 py-1.5 rounded-xl border transition ${showTvPreview ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30' : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/[0.06]'}`}>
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
  );
}
