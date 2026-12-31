'use client';

import React, { useState } from 'react';
import {
  Tv,
  Plus,
  Layers,
  ExternalLink,
  Copy,
  Check,
  Unlink,
  Trash2,
  Sparkles,
  CheckCircle2,
  Clock,
  Monitor,
  Smartphone,
  Pencil,
} from 'lucide-react';
import type { Category, DisplayMode, FusionLayout, Screen, Tenant } from '@/lib/types';
import { MediaUpload } from '@/components/MediaUpload';
import { ToggleSwitch } from '@/components/admin/ToggleSwitch';
import { getBannerPackageWhatsAppUrl } from '@/lib/license';

interface ScreensTabProps {
  tenant: Tenant;
  screens: Screen[];
  categories: Category[];
  selectedScreenId: string;
  subTab: 'content' | 'hardware';
  onSelectScreen: (id: string) => void;
  onChangeSubTab: (t: 'content' | 'hardware') => void;
  onCreateScreen: (name: string) => Promise<Screen | null>;
  onUpdateScreen: (id: string, fields: Partial<Screen>, silent?: boolean) => Promise<boolean>;
  onUnpairScreen: (screen: Screen) => void;
  onDeleteScreen: (screen: Screen) => void;
  onOpenWizard: (screen: Screen) => void;
  onOpenFusion: () => void;
  onDissolveFusion: (groupId: string) => void;
}

const DISPLAY_MODES: { id: DisplayMode; label: string; desc: string }[] = [
  { id: 'super', label: 'Catálogo en Tarjetas', desc: 'Cuadrícula visual rotativa' },
  { id: 'banners', label: 'Banners Full-Screen', desc: 'Imágenes o avisos 1080p' },
  { id: 'cadena', label: 'Video + Catálogo', desc: '50% video · 50% destacados' },
  { id: 'menu', label: 'Tablero / Lista', desc: 'Listado agrupado por sección' },
  { id: 'reproductor', label: 'Reproductor / Live', desc: 'Video o YouTube full-screen' },
];

const FUSION_LAYOUT_LABELS: Record<FusionLayout, string> = {
  panoramic: 'Panorámico continuo',
  complementary: 'Complementario',
  category_split: 'Dividido por sección',
};

export function ScreensTab({
  tenant,
  screens,
  categories,
  selectedScreenId,
  subTab,
  onSelectScreen,
  onChangeSubTab,
  onCreateScreen,
  onUpdateScreen,
  onUnpairScreen,
  onDeleteScreen,
  onOpenWizard,
  onOpenFusion,
  onDissolveFusion,
}: ScreensTabProps) {
  const current = screens.find((s) => s.id === selectedScreenId) ?? screens[0] ?? null;
  const [copiedCode, setCopiedCode] = useState(false);
  const [addingScreen, setAddingScreen] = useState(false);

  const activeFusionGroup = screens.find((s) => s.fusionGroupId)?.fusionGroupId ?? null;
  const canAddMore = screens.length < tenant.maxScreens;

  const handleAddScreen = async () => {
    setAddingScreen(true);
    const created = await onCreateScreen(`Pantalla ${screens.length + 1}`);
    setAddingScreen(false);
    if (created) onSelectScreen(created.id);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Banner Videowall activo */}
      {activeFusionGroup && (
        <div className="p-4 rounded-2xl bg-blue-600/10 border border-blue-600/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                Videowall multipantalla activo
              </p>
              <p className="text-[11px] text-slate-600 dark:text-zinc-400">
                Las pantallas del grupo están sincronizadas en modo{' '}
                <strong>
                  {FUSION_LAYOUT_LABELS[
                    (screens.find((s) => s.fusionGroupId === activeFusionGroup)?.fusionLayout ??
                      'complementary') as FusionLayout
                  ] ?? 'Sincronizado'}
                </strong>
                .
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onDissolveFusion(activeFusionGroup)}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition shrink-0"
          >
            Separar pantallas
          </button>
        </div>
      )}

      {/* Selector horizontal dinámico (sin techo hardcodeado de 3 pantallas) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Tv className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Tus pantallas ({screens.length} / {tenant.maxScreens})
          </span>

          <div className="flex items-center gap-2">
            {current && (
              <button
                type="button"
                onClick={() => onOpenWizard(current)}
                className="px-3 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-700 dark:text-blue-400 text-xs font-bold flex items-center gap-1 transition"
              >
                <Sparkles className="w-3.5 h-3.5" /> Asistente
              </button>
            )}
            {screens.length >= 2 && !activeFusionGroup && (
              <button
                type="button"
                onClick={onOpenFusion}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-bold flex items-center gap-1 transition"
              >
                <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Videowall (2–4 TVs)
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 pr-6 scrollbar-none scroll-fade-r">
          {screens.map((sc) => {
            const active = current?.id === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScreen(sc.id)}
                className={`px-3.5 py-2.5 rounded-xl border text-left transition shrink-0 flex items-center gap-2 ${
                  active
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-[#161618] border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-200 hover:border-blue-500/50'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    sc.isPaired ? 'bg-emerald-400' : active ? 'bg-white/60' : 'bg-slate-300 dark:bg-zinc-600'
                  }`}
                />
                <span className="text-xs font-bold whitespace-nowrap">{sc.screenName}</span>
              </button>
            );
          })}

          {canAddMore ? (
            <button
              type="button"
              disabled={addingScreen}
              onClick={handleAddScreen}
              className="px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 text-xs font-bold text-blue-600 dark:text-blue-400 hover:border-blue-600 flex items-center gap-1 shrink-0 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Nueva pantalla
            </button>
          ) : (
            <a
              href={getBannerPackageWhatsAppUrl(tenant.businessName, `Ampliar plan de pantallas (actual: ${tenant.maxScreens})`)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-blue-600 shrink-0 transition"
            >
              + Ampliar cupo ({tenant.maxScreens} máx.)
            </a>
          )}
        </div>
      </div>

      {/* Panel de la pantalla seleccionada */}
      {current && (
        <ScreenEditorCard
          key={current.id}
          tenant={tenant}
          screen={current}
          categories={categories}
          subTab={subTab}
          copiedCode={copiedCode}
          canDelete={screens.length > 1}
          onChangeSubTab={onChangeSubTab}
          onCopyCode={handleCopyCode}
          onUpdateScreen={onUpdateScreen}
          onUnpairScreen={onUnpairScreen}
          onDeleteScreen={onDeleteScreen}
        />
      )}
    </div>
  );
}

interface ScreenEditorCardProps {
  tenant: Tenant;
  screen: Screen;
  categories: Category[];
  subTab: 'content' | 'hardware';
  copiedCode: boolean;
  canDelete: boolean;
  onChangeSubTab: (t: 'content' | 'hardware') => void;
  onCopyCode: (code: string) => void;
  onUpdateScreen: (id: string, fields: Partial<Screen>, silent?: boolean) => Promise<boolean>;
  onUnpairScreen: (screen: Screen) => void;
  onDeleteScreen: (screen: Screen) => void;
}

function ScreenEditorCard({
  tenant,
  screen,
  categories,
  subTab,
  copiedCode,
  canDelete,
  onChangeSubTab,
  onCopyCode,
  onUpdateScreen,
  onUnpairScreen,
  onDeleteScreen,
}: ScreenEditorCardProps) {
  const [nameDraft, setNameDraft] = useState(screen.screenName);
  const [tickerDraft, setTickerDraft] = useState(screen.tickerText || '');
  const [intervalDraft, setIntervalDraft] = useState(String(screen.carouselIntervalSeconds || 8));

  const previewUrl = `/tv/${tenant.slug}?screenId=${screen.id}&preview=true`;
  const liveTvUrl = `/tv/${tenant.slug}?code=${encodeURIComponent(screen.pairingCode)}`;

  const commitName = () => {
    const clean = nameDraft.trim();
    if (clean && clean !== screen.screenName) {
      void onUpdateScreen(screen.id, { screenName: clean });
    }
  };

  const commitTicker = () => {
    if (tickerDraft !== (screen.tickerText || '')) {
      void onUpdateScreen(screen.id, { tickerText: tickerDraft });
    }
  };

  const commitInterval = () => {
    const n = Math.min(120, Math.max(3, Number(intervalDraft) || 8));
    setIntervalDraft(String(n));
    if (n !== screen.carouselIntervalSeconds) {
      void onUpdateScreen(screen.id, { carouselIntervalSeconds: n });
    }
  };

  const needsVideo =
    screen.displayMode === 'cadena' ||
    screen.displayMode === 'reproductor' ||
    screen.fusionLayout === 'panoramic';

  return (
    <div className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-sm space-y-5">
      {/* Cabecera de pantalla + subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-zinc-800">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="relative flex items-center flex-1 min-w-0 max-w-xs group">
            <input
              id="screen-name-input"
              name="screenName"
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
              }}
              className="w-full text-base font-extrabold text-slate-900 dark:text-white bg-slate-50/70 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 focus:border-blue-600 rounded-xl pl-3 pr-8 py-1.5 outline-none transition"
              aria-label="Nombre de la pantalla"
              title="Haz clic para renombrar esta pantalla"
            />
            <Pencil className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 absolute right-2.5 pointer-events-none transition" />
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
              screen.isPaired
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400'
            }`}
          >
            {screen.isPaired ? 'Vinculada' : 'Sin vincular'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-900 p-1 rounded-xl border border-slate-200 dark:border-zinc-800 self-start">
          <button
            type="button"
            onClick={() => onChangeSubTab('content')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              subTab === 'content'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-zinc-400'
            }`}
          >
            Contenido
          </button>
          <button
            type="button"
            onClick={() => onChangeSubTab('hardware')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              subTab === 'hardware'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-zinc-400'
            }`}
          >
            Dispositivo y Código
          </button>
        </div>
      </div>

      {subTab === 'content' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-5">
            {/* Selector de 5 plantillas */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                Plantilla de proyección
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DISPLAY_MODES.map((m) => {
                  const active = screen.displayMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => void onUpdateScreen(screen.id, { displayMode: m.id })}
                      className={`p-3 rounded-xl border text-left transition ${
                        active
                          ? 'bg-blue-600/10 border-blue-600'
                          : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 hover:border-blue-500/40'
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{m.label}</p>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">{m.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filtro de contenido y rotación (solo cuando aplica a la plantilla elegida) */}
            {screen.displayMode !== 'reproductor' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {screen.displayMode !== 'banners' && (
                  <div className="space-y-1">
                    <label
                      htmlFor="screen-assigned-category"
                      className="text-xs font-semibold text-slate-700 dark:text-zinc-300"
                    >
                      Contenido a proyectar
                    </label>
                    <select
                      id="screen-assigned-category"
                      name="assignedCategoryId"
                      value={screen.assignedCategoryId || ''}
                      onChange={(e) =>
                        void onUpdateScreen(screen.id, {
                          assignedCategoryId: e.target.value || null,
                        })
                      }
                      className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="">Todo el catálogo</option>
                      <option value="__featured__">Solo destacados</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          Sección: {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {screen.displayMode !== 'menu' && (
                  <div className="space-y-1">
                    <label
                      htmlFor="screen-rotation-seconds"
                      className="text-xs font-semibold text-slate-700 dark:text-zinc-300 flex items-center gap-1"
                    >
                      <Clock className="w-3.5 h-3.5 text-blue-600" /> Rotación (segundos)
                    </label>
                    <input
                      id="screen-rotation-seconds"
                      name="carouselIntervalSeconds"
                      type="number"
                      min={3}
                      max={120}
                      value={intervalDraft}
                      onChange={(e) => setIntervalDraft(e.target.value)}
                      onBlur={commitInterval}
                      className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Multimedia (Video MP4/WebM en R2 o YouTube) */}
            {needsVideo && (
              <MediaUpload
                value={screen.displayMode === 'reproductor' ? screen.liveVideoUrl || '' : screen.loopVideoUrl || ''}
                onChange={(url) =>
                  void onUpdateScreen(
                    screen.id,
                    screen.displayMode === 'reproductor'
                      ? { liveVideoUrl: url || null }
                      : { loopVideoUrl: url || null },
                  )
                }
                accept="video"
                folder="videos"
                tenantId={tenant.id}
                allowUrl
                label="Video en bucle o enlace de YouTube"
                helpText="Sube un archivo MP4/WebM (hasta 80 MB en Cloudflare R2) o pega un enlace de YouTube."
              />
            )}

            {/* Cintillo y QR */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                  Mostrar código QR en pantalla
                </span>
                <ToggleSwitch
                  checked={screen.qrEnabled}
                  onChange={(v) => void onUpdateScreen(screen.id, { qrEnabled: v })}
                  label="Mostrar QR"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-zinc-800">
                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                  Mostrar cintillo informativo (marquesina)
                </span>
                <ToggleSwitch
                  checked={screen.tickerEnabled}
                  onChange={(v) => void onUpdateScreen(screen.id, { tickerEnabled: v })}
                  label="Mostrar cintillo"
                />
              </div>

              {screen.tickerEnabled && (
                <textarea
                  rows={2}
                  value={tickerDraft}
                  onChange={(e) => setTickerDraft(e.target.value)}
                  onBlur={commitTicker}
                  placeholder="Mensaje continuo en la parte inferior de tu TV..."
                  className="w-full bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white resize-none focus:outline-none focus:border-blue-600"
                />
              )}
            </div>
          </div>

          {/* Vista previa en vivo aislada (siempre con marco oscuro real de TV) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                Vista previa en vivo
              </p>
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline"
              >
                Pantalla completa <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="rounded-2xl overflow-hidden bg-zinc-950 border-4 border-zinc-800 shadow-lg aspect-video relative">
              <iframe
                key={`${screen.id}-${screen.displayMode}-${screen.orientation}`}
                src={previewUrl}
                title={`Vista previa ${screen.screenName}`}
                className="w-[200%] h-[200%] origin-top-left scale-50 border-0 pointer-events-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void onUpdateScreen(screen.id, { orientation: 'landscape' })}
                className={`flex-1 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  screen.orientation === 'landscape'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" /> Horizontal 16:9
              </button>
              <button
                type="button"
                onClick={() => void onUpdateScreen(screen.id, { orientation: 'portrait' })}
                className={`flex-1 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  screen.orientation === 'portrait'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" /> Vertical 9:16
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* SUBTAB HARDWARE / CÓDIGO DE VINCULACIÓN */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Código de vinculación
              </span>
              {screen.isPaired && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Conectada
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-2xl font-mono font-black tracking-[0.16em] text-blue-600 dark:text-blue-400">
                {screen.pairingCode}
              </span>
              <button
                type="button"
                onClick={() => onCopyCode(screen.pairingCode)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCode ? 'Copiado' : 'Copiar'}
              </button>
            </div>

            <a
              href={liveTvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-200 hover:border-blue-600 flex items-center justify-center gap-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-600" /> Abrir reproductor TV
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-3 flex flex-col justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                Administración del dispositivo
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {screen.isPaired
                  ? 'Esta pantalla está vinculada activamente. Si cambias de televisor, desvincula primero esta pantalla para reutilizar su código.'
                  : 'Código listo para usar. Abre el reproductor en tu Smart TV e ingresa el código de la izquierda para comenzar a transmitir.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {screen.isPaired && (
                <button
                  type="button"
                  onClick={() => onUnpairScreen(screen)}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-400 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Unlink className="w-3.5 h-3.5" /> Desvincular TV
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => onDeleteScreen(screen)}
                  className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Eliminar pantalla
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
