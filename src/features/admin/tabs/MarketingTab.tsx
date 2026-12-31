'use client';

import React, { useRef, useState, useSyncExternalStore } from 'react';
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import {
  Image as ImageIcon,
  Smartphone,
  Plus,
  Trash2,
  Loader2,
  ExternalLink,
  Download,
  Copy,
  Check,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { MobilePromoConfig, PromoBanner, Tenant } from '@/lib/types';
import { MediaUpload } from '@/components/MediaUpload';
import { SortableItem } from '@/components/admin/SortableItem';
import { ToggleSwitch } from '@/components/admin/ToggleSwitch';

interface MarketingTabProps {
  tenant: Tenant;
  banners: PromoBanner[];
  mobilePromo: MobilePromoConfig | null;
  onCreateBanner: (payload: {
    title?: string | null;
    imageUrl: string;
    orientation: 'landscape' | 'portrait';
  }) => Promise<boolean>;
  onPatchBanner: (id: string, fields: Partial<PromoBanner>) => void;
  onDeleteBanner: (banner: PromoBanner) => void;
  onReorderBanners: (next: PromoBanner[]) => void;
  onSaveMobilePromo: (fields: Partial<MobilePromoConfig>) => Promise<boolean>;
}

const emptySubscribe = () => () => {};

export function MarketingTab({
  tenant,
  banners,
  mobilePromo,
  onCreateBanner,
  onPatchBanner,
  onDeleteBanner,
  onReorderBanners,
  onSaveMobilePromo,
}: MarketingTabProps) {
  const [subTab, setSubTab] = useState<'banners' | 'mobile'>('banners');

  // Nuevo banner
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [bannerOrientation, setBannerOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [creatingBanner, setCreatingBanner] = useState(false);

  // Popup móvil
  const [popupEnabled, setPopupEnabled] = useState(mobilePromo?.popupEnabled ?? false);
  const [popupTitle, setPopupTitle] = useState(mobilePromo?.popupTitle ?? '');
  const [popupDesc, setPopupDesc] = useState(mobilePromo?.popupDescription ?? '');
  const [popupImage, setPopupImage] = useState(mobilePromo?.popupImageUrl ?? '');
  const [popupButton, setPopupButton] = useState(mobilePromo?.popupButtonText ?? 'Ver Promociones');
  const [savingPromo, setSavingPromo] = useState(false);
  const [copiedQrLink, setCopiedQrLink] = useState(false);
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => '',
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
  );

  const mobileUrl = origin ? `${origin}/m/${tenant.slug}` : `/m/${tenant.slug}`;

  const handleCopyMobileUrl = () => {
    navigator.clipboard?.writeText(mobileUrl).catch(() => {});
    setCopiedQrLink(true);
    setTimeout(() => setCopiedQrLink(false), 1800);
  };

  const handleDownloadQrPng = () => {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const size = 1024;
      const pad = 96;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, pad, pad, size - pad * 2, size - pad * 2);
        const link = document.createElement('a');
        link.download = `qr-${tenant.slug}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleDownloadQrSvg = () => {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `qr-${tenant.slug}.svg`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerUrl.trim()) return;
    setCreatingBanner(true);
    const ok = await onCreateBanner({
      title: bannerTitle.trim() || null,
      imageUrl: bannerUrl.trim(),
      orientation: bannerOrientation,
    });
    setCreatingBanner(false);
    if (ok) {
      setBannerTitle('');
      setBannerUrl('');
    }
  };

  const handleBannerDragEnd = (evt: DragEndEvent) => {
    const { active, over } = evt;
    if (!over || active.id === over.id) return;
    const oldIdx = banners.findIndex((b) => b.id === active.id);
    const newIdx = banners.findIndex((b) => b.id === over.id);
    if (oldIdx !== -1 && newIdx !== -1) {
      onReorderBanners(arrayMove(banners, oldIdx, newIdx));
    }
  };

  const handleSavePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPromo(true);
    await onSaveMobilePromo({
      popupEnabled,
      popupTitle: popupTitle.trim(),
      popupDescription: popupDesc.trim(),
      popupImageUrl: popupImage.trim() || null,
      popupButtonText: popupButton.trim() || 'Ver Promociones',
    });
    setSavingPromo(false);
  };

  const quotaPct = Math.min(100, Math.round((banners.length / Math.max(1, tenant.maxBanners)) * 100));

  return (
    <div className="space-y-5">
      {/* Sub-navegación */}
      <div className="inline-flex bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 p-1 rounded-xl">
        <button
          type="button"
          onClick={() => setSubTab('banners')}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
            subTab === 'banners'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-zinc-400'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" /> Banners TV ({banners.length}/{tenant.maxBanners})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('mobile')}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
            subTab === 'mobile'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-zinc-400'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" /> Popup y QR Móvil
        </button>
      </div>

      {subTab === 'banners' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Formulario subir banner */}
          <form
            onSubmit={handleAddBanner}
            className="lg:col-span-5 bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-4 self-start"
          >
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Nuevo banner promocional
              </h2>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                  <span>Capacidad utilizada</span>
                  <span>
                    {banners.length} / {tenant.maxBanners}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                  <div className="h-full bg-blue-600 transition-all" style={{ width: `${quotaPct}%` }} />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="banner-title" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Título interno (opcional)
              </label>
              <input
                id="banner-title"
                name="bannerTitle"
                type="text"
                value={bannerTitle}
                onChange={(e) => setBannerTitle(e.target.value)}
                placeholder="Ej. Campaña de Primavera / Aviso Escolar"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="banner-orientation" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Orientación
              </label>
              <select
                id="banner-orientation"
                name="bannerOrientation"
                value={bannerOrientation}
                onChange={(e) => setBannerOrientation(e.target.value as 'landscape' | 'portrait')}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white"
              >
                <option value="landscape">Horizontal (16:9 / Videowall)</option>
                <option value="portrait">Vertical (9:16)</option>
              </select>
            </div>

            <MediaUpload
              value={bannerUrl}
              onChange={setBannerUrl}
              accept="image"
              folder="banners"
              tenantId={tenant.id}
              label="Imagen del banner *"
            />

            <button
              type="submit"
              disabled={creatingBanner || !bannerUrl || banners.length >= tenant.maxBanners}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              {creatingBanner ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Agregar al carrusel
            </button>
          </form>

          {/* Lista reordenable de banners */}
          <div className="lg:col-span-7 bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Banners cargados ({banners.length})
            </h3>

            {banners.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-zinc-400 py-8 text-center">
                Sube diseños en alta resolución para rotarlos en tus pantallas o videowall.
              </p>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleBannerDragEnd}
              >
                <SortableContext items={banners.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-2.5">
                    {banners.map((b) => (
                      <SortableItem key={b.id} id={b.id}>
                        <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-slate-200 dark:border-zinc-800">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={b.imageUrl}
                              alt={b.title || 'Banner'}
                              className="w-20 h-12 rounded-lg object-cover bg-slate-200 dark:bg-zinc-900 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {b.title || 'Banner sin título'}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                                {b.orientation === 'portrait' ? 'Vertical 9:16' : 'Horizontal 16:9'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <ToggleSwitch
                              size="sm"
                              checked={b.isActive}
                              onChange={(v) => onPatchBanner(b.id, { isActive: v })}
                              label="Activar banner"
                            />
                            <button
                              type="button"
                              onClick={() => onDeleteBanner(b)}
                              className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-600"
                              title="Eliminar banner"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </SortableItem>
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
        </div>
      ) : (
        /* POPUP MÓVIL Y QR */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleSavePromo}
            className="lg:col-span-7 bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Popup de bienvenida en Catálogo QR
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Se muestra una vez por visita al abrir tu enlace QR móvil.
                </p>
              </div>
              <ToggleSwitch
                checked={popupEnabled}
                onChange={setPopupEnabled}
                label="Activar popup móvil"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="popup-title" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Título del aviso o promoción
              </label>
              <input
                id="popup-title"
                name="popupTitle"
                type="text"
                value={popupTitle}
                onChange={(e) => setPopupTitle(e.target.value)}
                placeholder="Ej. ¡20% de descuento hoy! / Inscripciones abiertas"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="popup-desc" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Descripción
              </label>
              <textarea
                id="popup-desc"
                name="popupDescription"
                rows={2}
                value={popupDesc}
                onChange={(e) => setPopupDesc(e.target.value)}
                placeholder="Mensaje breve para captar la atención del visitante..."
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white resize-none focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="popup-btn" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Texto del botón
              </label>
              <input
                id="popup-btn"
                name="popupButtonText"
                type="text"
                value={popupButton}
                onChange={(e) => setPopupButton(e.target.value)}
                placeholder="Ver Promociones"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <MediaUpload
              value={popupImage}
              onChange={setPopupImage}
              accept="image"
              folder="promo"
              tenantId={tenant.id}
              label="Imagen del popup (opcional)"
            />

            <button
              type="submit"
              disabled={savingPromo}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              {savingPromo && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Guardar popup móvil
            </button>
          </form>

          {/* Tarjeta QR descargable / enlace directo */}
          <div className="lg:col-span-5 bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Código QR de tu Catálogo Móvil
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Descárgalo en alta resolución para imprimir en mesas, mostradores o pósters.
              </p>
            </div>
            <div
              ref={qrContainerRef}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm"
            >
              <QRCodeSVG value={mobileUrl} size={180} level="M" />
            </div>
            <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 break-all">
              {mobileUrl}
            </p>
            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownloadQrPng}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition active:scale-95"
              >
                <Download className="w-3.5 h-3.5" /> PNG (HD)
              </button>
              <button
                type="button"
                onClick={handleDownloadQrSvg}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-bold transition active:scale-95"
              >
                <Download className="w-3.5 h-3.5" /> SVG Vector
              </button>
            </div>
            <div className="w-full flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyMobileUrl}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-bold transition"
              >
                {copiedQrLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedQrLink ? 'Enlace copiado' : 'Copiar enlace'}
              </button>
              <a
                href={`/m/${tenant.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-700 dark:text-blue-400 text-xs font-bold transition"
              >
                Abrir catálogo <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
