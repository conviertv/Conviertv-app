'use client';

import React, { useState } from 'react';
import { X, Loader2, Layers, Tv, CheckCircle2, Copy, Check, ExternalLink } from 'lucide-react';
import type { Category, DisplayMode, FusionLayout, Product, Screen } from '@/lib/types';
import { MediaUpload } from '@/components/MediaUpload';
import { ToggleSwitch } from '@/components/admin/ToggleSwitch';

// ─── 1. Modal de Categoría / Sección (incluye Dayparting) ───────────────────

interface CategoryModalProps {
  open: boolean;
  editing: Category | null;
  onClose: () => void;
  onSave: (
    id: string | null,
    payload: {
      name: string;
      timeStart?: string | null;
      timeEnd?: string | null;
      isActive: boolean;
    },
  ) => Promise<boolean>;
}

export function CategoryModal({ open, editing, onClose, onSave }: CategoryModalProps) {
  const [name, setName] = useState(editing?.name ?? '');
  const [timeStart, setTimeStart] = useState(editing?.timeStart ?? '');
  const [timeEnd, setTimeEnd] = useState(editing?.timeEnd ?? '');
  const [isActive, setIsActive] = useState(editing?.isActive ?? true);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const ok = await onSave(editing?.id ?? null, {
      name: name.trim(),
      timeStart: timeStart.trim() || null,
      timeEnd: timeEnd.trim() || null,
      isActive,
    });
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={editing ? 'Editar sección' : 'Nueva sección'}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {editing ? 'Editar sección' : 'Nueva sección'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="cat-name-input" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Nombre de la sección / departamento *
            </label>
            <input
              id="cat-name-input"
              name="categoryName"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Promociones, Bebidas, Avisos Escolares, Servicios"
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-2.5">
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                Horario automático (opcional)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Déjalo vacío para mostrar todo el día. Soporta horarios nocturnos (ej. 22:00 a 04:00).
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="cat-time-start" className="text-[11px] font-semibold text-slate-500">Inicio</label>
                <input
                  id="cat-time-start"
                  name="timeStart"
                  type="time"
                  value={timeStart}
                  onChange={(e) => setTimeStart(e.target.value)}
                  className="w-full mt-1 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="cat-time-end" className="text-[11px] font-semibold text-slate-500">Fin</label>
                <input
                  id="cat-time-end"
                  name="timeEnd"
                  type="time"
                  value={timeEnd}
                  onChange={(e) => setTimeEnd(e.target.value)}
                  className="w-full mt-1 bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
            <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Sección activa
            </span>
            <ToggleSwitch checked={isActive} onChange={setIsActive} label="Sección activa" />
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Guardar sección
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── 2. Modal de Producto / Artículo / Aviso ────────────────────────────────

interface ProductModalProps {
  open: boolean;
  tenantId: string;
  categories: Category[];
  editing: Product | null;
  onClose: () => void;
  onSave: (
    id: string | null,
    payload: {
      categoryId: string;
      name: string;
      description: string;
      price: number;
      originalPrice?: number | null;
      badge?: string | null;
      imageUrl: string;
      isAvailable: boolean;
      isFeatured: boolean;
      isMonthlyPromo: boolean;
    },
  ) => Promise<boolean>;
}

export function ProductModal({
  open,
  tenantId,
  categories,
  editing,
  onClose,
  onSave,
}: ProductModalProps) {
  const [categoryId, setCategoryId] = useState(editing?.categoryId ?? categories[0]?.id ?? '');
  const [name, setName] = useState(editing?.name ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [price, setPrice] = useState(editing ? String(editing.price) : '0');
  const [originalPrice, setOriginalPrice] = useState(
    editing?.originalPrice ? String(editing.originalPrice) : '',
  );
  const [badge, setBadge] = useState(editing?.badge ?? '');
  const [imageUrl, setImageUrl] = useState(editing?.imageUrl ?? '');
  const [isAvailable, setIsAvailable] = useState(editing?.isAvailable ?? true);
  const [isFeatured, setIsFeatured] = useState(editing?.isFeatured ?? true);
  const [isMonthlyPromo, setIsMonthlyPromo] = useState(editing?.isMonthlyPromo ?? false);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !categoryId) return;
    setSaving(true);
    const numPrice = Math.max(0, Number(price) || 0);
    const numOrig = originalPrice.trim() ? Number(originalPrice) : null;
    const ok = await onSave(editing?.id ?? null, {
      categoryId,
      name: name.trim(),
      description: description.trim(),
      price: numPrice,
      originalPrice: numOrig && numOrig > numPrice ? numOrig : null,
      badge: badge.trim() || null,
      imageUrl: imageUrl.trim(),
      isAvailable,
      isFeatured,
      isMonthlyPromo,
    });
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={editing ? 'Editar artículo' : 'Nuevo artículo'}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {editing ? 'Editar artículo' : 'Nuevo artículo'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="prod-name" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Nombre *
              </label>
              <input
                id="prod-name"
                name="productName"
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Combo Familiar / Consulta General / Inscripciones"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="prod-category" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Sección *
              </label>
              <select
                id="prod-category"
                name="categoryId"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="prod-desc" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Descripción breve
            </label>
            <textarea
              id="prod-desc"
              name="description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles, características o información clave..."
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600 resize-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="prod-price" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Precio (0 = sin precio)
              </label>
              <input
                id="prod-price"
                name="price"
                type="number"
                step="0.01"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="prod-orig-price" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Precio anterior
              </label>
              <input
                id="prod-orig-price"
                name="originalPrice"
                type="number"
                step="0.01"
                min={0}
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="Opcional"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="prod-badge" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Etiqueta
              </label>
              <input
                id="prod-badge"
                name="badge"
                type="text"
                maxLength={30}
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="NUEVO, 2x1..."
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <MediaUpload
            value={imageUrl}
            onChange={setImageUrl}
            accept="image"
            folder="products"
            tenantId={tenantId}
            label="Imagen (opcional)"
          />

          {/* 3 interruptores claros sin ambigüedad */}
          <div className="rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 divide-y divide-slate-200 dark:divide-zinc-800">
            <div className="flex items-center justify-between p-3.5 gap-3">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Disponible</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Si se apaga, se oculta en TV y aparece como Agotado en QR.
                </p>
              </div>
              <ToggleSwitch checked={isAvailable} onChange={setIsAvailable} label="Disponible" />
            </div>

            <div className="flex items-center justify-between p-3.5 gap-3">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Destacar en TV</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Aparece en el carrusel destacado de Smart TV y catálogo móvil.
                </p>
              </div>
              <ToggleSwitch checked={isFeatured} onChange={setIsFeatured} label="Destacar en TV" />
            </div>

            <div className="flex items-center justify-between p-3.5 gap-3">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Promoción activa</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Aparece en la pestaña de Promociones del catálogo QR.
                </p>
              </div>
              <ToggleSwitch
                checked={isMonthlyPromo}
                onChange={setIsMonthlyPromo}
                label="Promoción activa"
              />
            </div>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim() || !categoryId}
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Guardar artículo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── 3. Modal de Fusión Multipantalla / Videowall (2, 3 o 4 TVs) ────────────

interface FusionModalProps {
  open: boolean;
  screens: Screen[];
  onClose: () => void;
  onFuse: (screenIds: string[], layout: FusionLayout) => Promise<boolean>;
}

export function FusionModal({ open, screens, onClose, onFuse }: FusionModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    screens.slice(0, Math.min(screens.length, 2)).map((s) => s.id),
  );
  const [layout, setLayout] = useState<FusionLayout>('panoramic');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const toggleScreen = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const handleSubmit = async () => {
    if (selectedIds.length < 2) return;
    setSaving(true);
    const ok = await onFuse(selectedIds, layout);
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Crear Videowall"
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Crear Videowall (2 a 4 pantallas)
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Selecciona de izquierda a derecha las TVs que quieres unir.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-700 dark:text-zinc-300">
            1. Elige entre 2 y 4 pantallas ({selectedIds.length} seleccionadas)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {screens.map((sc) => {
              const order = selectedIds.indexOf(sc.id);
              const checked = order !== -1;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => toggleScreen(sc.id)}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition ${
                    checked
                      ? 'bg-blue-600/10 border-blue-600 text-blue-700 dark:text-blue-300'
                      : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300'
                  }`}
                >
                  <span className="text-xs font-bold truncate">{sc.screenName}</span>
                  {checked && (
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                      {order + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-700 dark:text-zinc-300">2. Modo de proyección</p>
          <div className="space-y-2">
            {(
              [
                {
                  id: 'panoramic',
                  title: 'Panorámico continuo (Videowall)',
                  desc: 'Una sola imagen o video extendido a lo largo de 2, 3 o 4 pantallas.',
                },
                {
                  id: 'complementary',
                  title: 'Complementario (Catálogo + Video + QR)',
                  desc: 'Cada pantalla cumple un rol: catálogo, video/banners y destacados con QR.',
                },
                {
                  id: 'category_split',
                  title: 'Dividido por sección',
                  desc: 'Cada TV proyecta automáticamente una categoría diferente de tu catálogo.',
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLayout(opt.id)}
                className={`w-full p-3.5 rounded-xl border text-left transition ${
                  layout === opt.id
                    ? 'bg-blue-600/10 border-blue-600'
                    : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800'
                }`}
              >
                <p className="text-xs font-bold text-slate-900 dark:text-white">{opt.title}</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-bold text-xs"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={saving || selectedIds.length < 2}
            onClick={handleSubmit}
            className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-1.5"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Activar Videowall
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── 4. Asistente Guiado de Smart TV (5 plantillas + bugs corregidos) ───────

interface TvSetupWizardProps {
  open: boolean;
  slug: string;
  screen: Screen | null;
  categories: Category[];
  onClose: () => void;
  onSave: (id: string, fields: Partial<Screen>) => Promise<boolean>;
}

const TEMPLATES: { id: DisplayMode; title: string; desc: string }[] = [
  { id: 'super', title: 'Catálogo en Tarjetas', desc: 'Cuadrícula rotativa con fotos, precios y etiquetas.' },
  { id: 'banners', title: 'Banners Full-Screen', desc: 'Carrusel de diseños promocionales o avisos a pantalla completa.' },
  { id: 'cadena', title: 'Video + Catálogo', desc: 'Mitad video continuo y mitad hasta 4 artículos destacados.' },
  { id: 'menu', title: 'Tablero / Lista', desc: 'Lista de precios o servicios agrupados por sección + destacado.' },
  { id: 'reproductor', title: 'Reproductor / Live', desc: 'Video MP4 o YouTube edge-to-edge con reloj y QR flotante.' },
];

export function TvSetupWizardModal({
  open,
  slug,
  screen,
  categories,
  onClose,
  onSave,
}: TvSetupWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [displayMode, setDisplayMode] = useState<DisplayMode>(screen?.displayMode ?? 'super');
  const [assignedCategoryId, setAssignedCategoryId] = useState<string>(
    screen?.assignedCategoryId ?? '',
  );
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!open || !screen) return null;

  const tvUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/tv/${slug}` : `/tv/${slug}`;
  const previewUrl = `/tv/${slug}?screenId=${screen.id}&preview=true`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(screen.pairingCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFinish = async () => {
    setSaving(true);
    // Guarda null (nunca '__all__') cuando se selecciona "Todo el catálogo"
    const ok = await onSave(screen.id, {
      displayMode,
      assignedCategoryId: assignedCategoryId || null,
    });
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Asistente de pantalla"
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Asistente de pantalla · Paso {step} de 3
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">{screen.screenName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-zinc-300">
              Abre el navegador de tu Smart TV, entra a <strong className="font-mono">{tvUrl}</strong>{' '}
              e ingresa este código:
            </p>
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <span className="text-2xl font-mono font-black tracking-widest text-blue-600 dark:text-blue-400">
                {screen.pairingCode}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copiado' : 'Copiar código'}
              </button>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                Siguiente: Elegir plantilla →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-2">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setDisplayMode(tpl.id)}
                  className={`w-full p-3 rounded-xl border text-left transition ${
                    displayMode === tpl.id
                      ? 'bg-blue-600/10 border-blue-600'
                      : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{tpl.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">{tpl.desc}</p>
                </button>
              ))}
            </div>

            {categories.length > 0 && displayMode !== 'reproductor' && displayMode !== 'banners' && (
              <div className="space-y-1">
                <label htmlFor="wizard-category" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Contenido a mostrar
                </label>
                <select
                  id="wizard-category"
                  name="wizardCategory"
                  value={assignedCategoryId}
                  onChange={(e) => setAssignedCategoryId(e.target.value)}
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

            <div className="flex justify-between gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-bold"
              >
                ← Atrás
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                Siguiente: Verificar →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-slate-900 dark:text-white">
                  Todo listo para transmitir en vivo
                </p>
                <p className="text-slate-600 dark:text-zinc-400">
                  Guarda la configuración y ábrela en tu Smart TV o en una vista previa.
                </p>
              </div>
            </div>

            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <ExternalLink className="w-4 h-4" /> Abrir vista previa en nueva pestaña
            </a>

            <div className="flex justify-between gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-bold"
              >
                ← Atrás
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleFinish}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Guardar y finalizar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
