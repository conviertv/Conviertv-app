'use client';

import React, { useMemo, useState } from 'react';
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
  Plus,
  Search,
  Pencil,
  Trash2,
  Clock,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import type { Category, Product } from '@/lib/types';
import { formatCurrency } from '@/features/tv/utils/media';
import { SortableItem } from '@/components/admin/SortableItem';
import { ToggleSwitch } from '@/components/admin/ToggleSwitch';

interface CatalogTabProps {
  loading?: boolean;
  categories: Category[];
  products: Product[];
  currency?: string | null;
  onAddCategory: () => void;
  onEditCategory: (cat: Category) => void;
  onDeleteCategory: (cat: Category) => void;
  onReorderCategories: (next: Category[]) => void;
  onAddProduct: () => void;
  onEditProduct: (prod: Product) => void;
  onDeleteProduct: (prod: Product) => void;
  onPatchProduct: (id: string, fields: Partial<Product>) => void;
  onReorderProducts: (next: Product[]) => void;
}

export function CatalogTab({
  loading = false,
  categories,
  products,
  currency,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onReorderCategories,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onPatchProduct,
  onReorderProducts,
}: CatalogTabProps) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
  );

  const catNameById = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCat !== 'all' && p.categoryId !== selectedCat) return false;
      if (q) {
        const hay = `${p.name} ${p.description} ${p.badge ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, selectedCat, search]);

  const canDragProducts = selectedCat === 'all' && !search.trim();

  const handleCatDragEnd = (evt: DragEndEvent) => {
    const { active, over } = evt;
    if (!over || active.id === over.id) return;
    const oldIdx = categories.findIndex((c) => c.id === active.id);
    const newIdx = categories.findIndex((c) => c.id === over.id);
    if (oldIdx !== -1 && newIdx !== -1) {
      onReorderCategories(arrayMove(categories, oldIdx, newIdx));
    }
  };

  const handleProdDragEnd = (evt: DragEndEvent) => {
    const { active, over } = evt;
    if (!over || active.id === over.id) return;
    const oldIdx = products.findIndex((p) => p.id === active.id);
    const newIdx = products.findIndex((p) => p.id === over.id);
    if (oldIdx !== -1 && newIdx !== -1) {
      onReorderProducts(arrayMove(products, oldIdx, newIdx));
    }
  };

  return (
    <div className="space-y-6">
      {/* SECCIONES / CATEGORÍAS */}
      <section className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Secciones y Horarios ({categories.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Agrupa tu catálogo y programa horarios automáticos si lo necesitas.
            </p>
          </div>
          <button
            type="button"
            onClick={onAddCategory}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-100 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Nueva sección
          </button>
        </div>

        {loading && categories.length === 0 ? (
          <div className="space-y-2" aria-label="Cargando secciones">
            <div className="h-12 rounded-xl bg-slate-100 dark:bg-zinc-900 animate-pulse" />
            <div className="h-12 rounded-xl bg-slate-100 dark:bg-zinc-900 animate-pulse" />
          </div>
        ) : categories.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-zinc-400 py-4 text-center">
            Crea al menos una sección para comenzar a agregar elementos.
          </p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleCatDragEnd}>
            <SortableContext items={categories.map((c) => c.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {categories.map((cat) => {
                  const count = products.filter((p) => p.categoryId === cat.id).length;
                  return (
                    <SortableItem key={cat.id} id={cat.id}>
                      <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-slate-200/80 dark:border-zinc-800">
                        <div className="min-w-0 flex items-center gap-2.5 flex-wrap">
                          <span
                            className={`text-xs font-bold ${
                              cat.isActive === false
                                ? 'text-slate-400 line-through'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {cat.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-zinc-800 text-[10px] font-semibold text-slate-600 dark:text-zinc-400">
                            {count} {count === 1 ? 'ítem' : 'ítems'}
                          </span>
                          {cat.timeStart && cat.timeEnd && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-700 dark:text-blue-400 text-[10px] font-semibold">
                              <Clock className="w-3 h-3" /> {cat.timeStart} – {cat.timeEnd}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEditCategory(cat)}
                            className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                            title="Editar sección"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCategory(cat)}
                            className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-600"
                            title="Eliminar sección"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      </section>

      {/* CATÁLOGO DE ARTÍCULOS / PRODUCTOS / AVISOS */}
      <section className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Catálogo ({products.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Cualquier cambio se refleja en segundos en tus pantallas y catálogo QR.
            </p>
          </div>
          <button
            type="button"
            onClick={categories.length > 0 ? onAddProduct : onAddCategory}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            {categories.length > 0 ? 'Agregar artículo' : 'Crear primera sección'}
          </button>
        </div>

        {/* Buscador y filtro */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="catalog-search"
              name="catalogSearch"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar artículo por nombre, descripción o etiqueta..."
              aria-label="Buscar artículo en el catálogo"
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl pl-10 pr-9 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            id="catalog-category-filter"
            name="categoryFilter"
            aria-label="Filtrar por sección"
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 focus:outline-none focus:border-blue-600"
          >
            <option value="all">Todas las secciones</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {loading && products.length === 0 ? (
          <div className="space-y-2.5" aria-label="Cargando artículos">
            <div className="h-16 rounded-xl bg-slate-100 dark:bg-zinc-900 animate-pulse" />
            <div className="h-16 rounded-xl bg-slate-100 dark:bg-zinc-900 animate-pulse" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 dark:text-zinc-400">
            No hay elementos que coincidan con este filtro.
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleProdDragEnd}>
            <SortableContext
              items={filteredProducts.map((p) => p.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2.5">
                {filteredProducts.map((prod) => {
                  const row = (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-slate-200/80 dark:border-zinc-800">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-200 dark:bg-zinc-900 shrink-0 flex items-center justify-center">
                          {prod.imageUrl ? (
                            <img
                              src={prod.imageUrl}
                              alt={prod.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Sparkles className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {prod.name}
                            </p>
                            {prod.badge && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-600/10 text-blue-700 dark:text-blue-400 text-[10px] font-bold uppercase">
                                {prod.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                            {catNameById.get(prod.categoryId) || 'Sin sección'}
                            {prod.price > 0 ? ` · ${formatCurrency(prod.price, currency)}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-slate-200/60 dark:border-zinc-800">
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                            <span>Disponible</span>
                            <ToggleSwitch
                              size="sm"
                              checked={prod.isAvailable}
                              onChange={(v) => onPatchProduct(prod.id, { isAvailable: v })}
                              label={`Disponibilidad de ${prod.name}`}
                            />
                          </label>
                          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                            <span>TV</span>
                            <ToggleSwitch
                              size="sm"
                              checked={prod.isFeatured}
                              onChange={(v) => onPatchProduct(prod.id, { isFeatured: v })}
                              label={`Destacar ${prod.name} en TV`}
                            />
                          </label>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditProduct(prod)}
                            className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                            title="Editar"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(prod)}
                            className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-600"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );

                  return canDragProducts ? (
                    <SortableItem key={prod.id} id={prod.id}>
                      {row}
                    </SortableItem>
                  ) : (
                    <div key={prod.id}>{row}</div>
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </section>
    </div>
  );
}
