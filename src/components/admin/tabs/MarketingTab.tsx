'use client';

import React from 'react';
import { Tenant, PromoBanner, MobilePromoConfig, ScreenOrientation, Product } from '@/lib/types';
import { getBannerPackageWhatsAppUrl } from '@/lib/license';
import { MediaUpload } from '@/components/MediaUpload';
import { ToggleSwitch } from '@/components/admin/ToggleSwitch';
import { SortableItem } from '@/components/admin/SortableItem';
import { QRCodeSVG } from 'qrcode.react';
import Link from 'next/link';
import {
  Sparkles,
  ImageIcon,
  Smartphone,
  Tv,
  Plus,
  Trash2,
  ExternalLink,
  MessageCircle,
  Copy,
  QrCode,
  Loader2,
} from 'lucide-react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

interface MarketingTabProps {
  currentTenant: Tenant;
  banners: PromoBanner[];
  products?: Product[];
  marketingSubTab: 'banners' | 'mobile';
  setMarketingSubTab: (tab: 'banners' | 'mobile') => void;
  bannerTitle: string;
  setBannerTitle: (val: string) => void;
  newBannerUrl: string;
  setNewBannerUrl: (val: string) => void;
  bannerOrientation: ScreenOrientation;
  setBannerOrientation: (val: ScreenOrientation) => void;
  bannerError: string;
  handleAddBanner: (e: React.FormEvent) => void;
  handleToggleBanner: (id: string) => void;
  handleDeleteBanner: (id: string, title?: string) => void;
  handleBannerDragEnd: (event: any) => void;
  dndSensors: any;
  mobilePromo: MobilePromoConfig | null;
  setMobilePromo: React.Dispatch<React.SetStateAction<MobilePromoConfig | null>>;
  handleSaveMobilePromo: (e: React.FormEvent) => void;
  triggerFeedback: (msg: string, type?: 'success' | 'error') => void;
}

export function MarketingTab({
  currentTenant,
  banners,
  products = [],
  marketingSubTab,
  setMarketingSubTab,
  bannerTitle,
  setBannerTitle,
  newBannerUrl,
  setNewBannerUrl,
  bannerOrientation,
  setBannerOrientation,
  bannerError,
  handleAddBanner,
  handleToggleBanner,
  handleDeleteBanner,
  handleBannerDragEnd,
  dndSensors,
  mobilePromo,
  setMobilePromo,
  handleSaveMobilePromo,
  triggerFeedback,
}: MarketingTabProps) {
  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* ENCABEZADO Y SUB-NAVEGACIÓN DE MARKETING */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="lg:hidden">
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Marketing & Promociones</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Banners para tus Smart TVs y catálogo QR para tus clientes en smartphone.
          </p>
        </div>

        {/* Selector de Sub-pestaña */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setMarketingSubTab('banners')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              marketingSubTab === 'banners'
                ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4" /> Banners de TV ({banners.length})
          </button>
          <button
            type="button"
            onClick={() => setMarketingSubTab('mobile')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              marketingSubTab === 'mobile'
                ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" /> Pop-up y Menú QR
          </button>
        </div>
      </div>

      {/* VISTA 1: BANNERS DE PANTALLAS */}
      {marketingSubTab === 'banners' && (
        <div className="space-y-5">
          {/* PANEL DE CUPO Y PAQUETES DE BANNERS */}
          <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500/10 via-white to-white dark:via-zinc-900 dark:to-zinc-900 border border-amber-500/20 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Banners & Carteleras Publicitarias
                </h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40 font-mono font-black">
                  Cupo: {banners.length} / {currentTenant.maxBanners} activos
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                Los banners se adquieren como add-on independiente: <strong className="text-slate-800 dark:text-zinc-200">1 x $105</strong> · <strong className="text-slate-800 dark:text-zinc-200">5 x $457</strong> · <strong className="text-slate-800 dark:text-zinc-200">10 x $899</strong> MXN. El SuperAdmin libera tu paquete al instante tras confirmar tu pago.
              </p>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end flex-wrap">
              <div className="w-36 hidden sm:block">
                <div className="h-2 w-full bg-slate-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (banners.length / Math.max(1, currentTenant.maxBanners)) * 100)}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-500 dark:text-zinc-500 mt-1 block text-right font-mono">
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
              <form onSubmit={handleAddBanner} className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/[0.08] pb-3">
                  <div className="w-7 h-7 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-500">
                    <Plus className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Crear Nuevo Banner</h3>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 block mb-1">Título o Campaña Comercial:</label>
                  <input
                    type="text"
                    value={bannerTitle}
                    onChange={(e) => setBannerTitle(e.target.value)}
                    placeholder="Ej. Promoción 2x1 en Calzado / Descuento Fin de Mes"
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:border-amber-500"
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
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 block mb-1.5">Orientación del Banner:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBannerOrientation('landscape')}
                      className={`p-2.5 rounded-2xl border text-center transition flex items-center justify-center gap-1.5 ${
                        bannerOrientation === 'landscape'
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-700 dark:text-amber-300 font-bold'
                          : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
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
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-700 dark:text-amber-300 font-bold'
                          : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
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

                {bannerError && <p className="text-xs text-rose-500 font-medium text-center">{bannerError}</p>}
              </form>
            </div>

            {/* LISTADO VISUAL DE BANNERS CON REORDENAR */}
            <div className="lg:col-span-7 space-y-3">
              {banners.length === 0 ? (
                <div className="p-10 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/[0.04] flex items-center justify-center mx-auto text-slate-400 dark:text-zinc-600">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-zinc-300">Sin banners configurados</p>
                  <p className="text-xs text-slate-500 dark:text-zinc-500 max-w-xs mx-auto">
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
                            b.isActive
                              ? 'bg-white dark:bg-zinc-900 border-slate-200/80 dark:border-zinc-800'
                              : 'bg-slate-50 dark:bg-zinc-900/50 border-slate-200 dark:border-zinc-800/40 opacity-60'
                          }`}
                        >
                          {/* Columna de reordenar */}
                          <div className="flex flex-col items-center justify-center px-2.5 bg-slate-50 dark:bg-white/[0.02] border-r border-slate-200 dark:border-white/[0.06] gap-1 flex-shrink-0 cursor-grab active:cursor-grabbing">
                            <div className="w-5 h-5 flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-white">
                              <span className="text-lg">⋮⋮</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-400 font-bold">#{idx + 1}</span>
                          </div>

                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div className="relative h-40 w-full bg-slate-100 dark:bg-zinc-950 overflow-hidden group">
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
                              <p className="text-xs font-black text-slate-900 dark:text-white truncate max-w-[240px]">
                                {b.title || 'Banner sin título'}
                              </p>

                              <div className="flex items-center gap-2 flex-shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleToggleBanner(b.id)}
                                  className={`px-3 py-1 rounded-xl text-xs font-bold transition active:scale-95 ${
                                    b.isActive
                                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-white/[0.06]'
                                  }`}
                                >
                                  {b.isActive ? 'Pausar' : 'Activar'}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteBanner(b.id, b.title)}
                                  className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 dark:bg-white/[0.06] dark:hover:bg-rose-500/20 dark:text-zinc-400 dark:hover:text-rose-400 border border-slate-200 hover:border-rose-300 dark:border-white/[0.06] dark:hover:border-rose-500/30 transition active:scale-95"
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
      {marketingSubTab === 'mobile' && mobilePromo && (
        <div className="space-y-5">
          <div className="lg:hidden">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">Catálogo QR Móvil & Pop-up Promocional</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Configura la experiencia de tus clientes al escanear el código QR con su smartphone en tu establecimiento.
            </p>
          </div>

          {/* GRID RESPONSIVO: FORMULARIO Y COLUMNA MÓVIL / QR */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* FORMULARIO DE POPUP */}
            <div className="lg:col-span-7">
              <form onSubmit={handleSaveMobilePromo} className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-3">
                  <div>
                    <label className="text-xs font-black text-slate-900 dark:text-white block">Activar Pop-up Promocional de Bienvenida</label>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                      Muestra un aviso emergente con tus mejores ofertas al abrir el catálogo móvil
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={mobilePromo.popupEnabled}
                    onChange={(val) => setMobilePromo({ ...mobilePromo, popupEnabled: val })}
                  />
                </div>

                {/* SELECTOR RÁPIDO DESDE EL CATÁLOGO */}
                {products && products.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-black text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        Vincular producto del catálogo al Pop-up
                      </label>
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">1 clic para autocompletar</span>
                    </div>
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        const prodId = e.target.value;
                        if (!prodId) return;
                        const prod = products.find((p) => p.id === prodId);
                        if (!prod) return;
                        setMobilePromo({
                          ...mobilePromo,
                          popupEnabled: true,
                          popupTitle: `🔥 ¡Especial de Hoy: ${prod.name}!`,
                          popupDescription: prod.description
                            ? `${prod.description} — ¡Por solo $${Number(prod.price).toFixed(2)}!`
                            : `Disfruta de ${prod.name} preparado al momento por solo $${Number(prod.price).toFixed(2)}. ¡Pídelo a tu mesero o en caja!`,
                          popupImageUrl: prod.imageUrl || mobilePromo.popupImageUrl,
                          popupButtonText: `Ordenar por $${Number(prod.price).toFixed(2)}`,
                        });
                        triggerFeedback(`Datos de "${prod.name}" cargados en el Pop-up`);
                      }}
                      className="w-full bg-white dark:bg-zinc-900 border border-amber-500/40 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                    >
                      <option value="">-- Elige un producto para rellenar el Pop-up automáticamente --</option>
                      {products.some((p) => p.isMonthlyPromo) && (
                        <optgroup label="⭐ Productos marcados en Promoción">
                          {products
                            .filter((p) => p.isMonthlyPromo)
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                🔥 {p.name} (${Number(p.price).toFixed(2)})
                              </option>
                            ))}
                        </optgroup>
                      )}
                      <optgroup label="Catálogo Completo">
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — ${Number(p.price).toFixed(2)}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-tight">
                      Al seleccionar un producto se cargará su foto, precio y descripción en el formulario. Puedes editarlos antes de guardar.
                    </p>
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 block mb-1">Título del Anuncio / Oferta:</label>
                  <input
                    type="text"
                    value={mobilePromo.popupTitle}
                    onChange={(e) => setMobilePromo({ ...mobilePromo, popupTitle: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    placeholder="Ej. 🔥 ¡Promoción Exclusiva de Hoy!"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 block mb-1">Detalles de la Promoción o Beneficio:</label>
                  <textarea
                    value={mobilePromo.popupDescription}
                    onChange={(e) => setMobilePromo({ ...mobilePromo, popupDescription: e.target.value })}
                    rows={3}
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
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
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 block mb-1">Texto del Botón de Acción:</label>
                  <input
                    type="text"
                    value={mobilePromo.popupButtonText}
                    onChange={(e) => setMobilePromo({ ...mobilePromo, popupButtonText: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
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
              <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-4 text-center">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-3">
                  <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-amber-500" /> Vista Previa en Smartphone
                  </span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    mobilePromo.popupEnabled
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-500'
                  }`}>
                    {mobilePromo.popupEnabled ? 'Pop-up Activo' : 'Desactivado'}
                  </span>
                </div>

                {/* Mockup de pantalla de smartphone */}
                <div className="mx-auto w-[240px] rounded-[32px] border-4 border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 shadow-2xl overflow-hidden text-left relative">
                  <div className="w-16 h-3 bg-slate-300 dark:bg-zinc-800 rounded-full mx-auto mb-2.5" />
                  {mobilePromo.popupEnabled ? (
                    <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.1] p-3 space-y-2 shadow-lg">
                      {mobilePromo.popupImageUrl && (
                        <img
                          src={mobilePromo.popupImageUrl}
                          alt="Promo"
                          className="w-full h-24 object-cover rounded-xl"
                        />
                      )}
                      <p className="text-xs font-black text-slate-900 dark:text-white leading-tight">
                        {mobilePromo.popupTitle || 'Título de tu promoción'}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-snug line-clamp-3">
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
                      <Smartphone className="w-8 h-8 text-slate-300 dark:text-zinc-700 mx-auto mb-2" />
                      <p className="text-[11px] text-slate-600 dark:text-zinc-400 font-bold">Pop-up Desactivado</p>
                      <p className="text-[9px] text-slate-400 dark:text-zinc-500 mt-0.5">Activa la casilla para previsualizar</p>
                    </div>
                  )}
                </div>
              </div>

              {/* TARJETA DE CÓDIGO QR OFICIAL DEL NEGOCIO */}
              <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-3.5 text-center">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-2.5">
                  <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5 text-amber-500" /> Código QR Oficial
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-zinc-400 font-mono">/m/{currentTenant.slug}</span>
                </div>

                {/* QR SVG Renderizado */}
                <div className="p-3 bg-white rounded-2xl w-fit mx-auto shadow-xl border border-slate-100">
                  <QRCodeSVG
                    value={typeof window !== 'undefined' ? `${window.location.origin}/m/${currentTenant.slug}` : `/m/${currentTenant.slug}`}
                    size={130}
                    level="M"
                  />
                </div>

                <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">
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
                    className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-slate-700 dark:text-zinc-200 text-xs font-bold border border-slate-200 dark:border-white/[0.08] transition flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <Copy className="w-3.5 h-3.5 text-amber-500" /> Copiar Enlace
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
  );
}
