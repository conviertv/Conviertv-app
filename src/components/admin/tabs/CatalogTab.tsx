'use client';

import React from 'react';
import {
  Plus,
  Tag,
  Edit2,
  Trash2,
  Clock,
  ChevronDown,
  CheckCircle2,
  Sparkles,
  Search,
  Sliders,
  Package,
  Tv,
  XCircle,
} from 'lucide-react';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableItem } from '@/components/admin/SortableItem';
import { Category, Product } from '@/lib/types';

export type StatusFilterType = 'all' | 'tv' | 'qr_only' | 'promo' | 'available' | 'out_of_stock';

interface CatalogTabProps {
  categories: Category[];
  products: Product[];
  filteredProducts: Product[];
  productSearch: string;
  setProductSearch: (v: string) => void;
  statusFilter: StatusFilterType;
  setStatusFilter: (v: StatusFilterType) => void;
  selectedCatFilter: string;
  setSelectedCatFilter: (v: string) => void;
  filtersOpen: boolean;
  setFiltersOpen: React.Dispatch<React.SetStateAction<boolean>>;
  daypartingOpen: boolean;
  setDaypartingOpen: React.Dispatch<React.SetStateAction<boolean>>;
  dndSensors: any;
  handleCategoryDragEnd: (event: DragEndEvent) => void;
  handleProductDragEnd: (event: DragEndEvent) => void;
  handleOpenProductModal: (p?: Product) => void;
  handleOpenCategoryModal: (c?: Category) => void;
  handleOpenScheduleModal: (c: Category) => void;
  handleDeleteCategory: (id: string, name: string) => void;
  handleToggleFeatured: (id: string) => void;
  handleToggleAvailable: (id: string) => void;
  setProductToDelete: (p: { id: string; name: string } | null) => void;
}

export function CatalogTab({
  categories,
  products,
  filteredProducts,
  productSearch,
  setProductSearch,
  statusFilter,
  setStatusFilter,
  selectedCatFilter,
  setSelectedCatFilter,
  filtersOpen,
  setFiltersOpen,
  daypartingOpen,
  setDaypartingOpen,
  dndSensors,
  handleCategoryDragEnd,
  handleProductDragEnd,
  handleOpenProductModal,
  handleOpenCategoryModal,
  handleOpenScheduleModal,
  handleDeleteCategory,
  handleToggleFeatured,
  handleToggleAvailable,
  setProductToDelete,
}: CatalogTabProps) {
  return (
    <div className="space-y-5">
      {/* HEADER MÓVIL (En desktop ya se muestra en la barra superior unificada) */}
      <div className="flex items-center justify-between lg:hidden">
        <div>
          <h2 className="text-lg font-black text-zinc-900 dark:text-white">Productos & Catálogo</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Gestiona inventario, precios y departamentos de venta</p>
        </div>
        <button
          onClick={() => handleOpenProductModal()}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black shadow-lg transition active:scale-95"
        >
          <Plus className="w-4 h-4" /> Nuevo Producto
        </button>
      </div>

      {/* SECCIÓN: CATEGORÍAS / DEPARTAMENTOS */}
      <div className="p-4 rounded-3xl bg-white dark:bg-[#181a24] border border-zinc-200 dark:border-white/[0.08] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            <h3 className="text-sm font-black text-zinc-900 dark:text-white">Departamentos & Categorías</h3>
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-white/[0.06] px-2 py-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.06]">
              {categories.length} categorías
            </span>
          </div>
          <button
            onClick={() => handleOpenCategoryModal()}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-white/[0.08] hover:bg-amber-500/20 text-zinc-700 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 text-[11px] font-bold border border-zinc-200 dark:border-white/[0.06] hover:border-amber-500/30 transition"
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
                {categories.map((cat) => {
                  const count = products.filter((p) => p.categoryId === cat.id).length;
                  return (
                    <SortableItem key={cat.id} id={cat.id}>
                      <div className="flex items-center justify-between p-2.5 rounded-2xl bg-zinc-50 dark:bg-[#12141c] border border-zinc-200 dark:border-white/[0.06] hover:border-amber-400/40 dark:hover:border-white/[0.12] transition group">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center flex-shrink-0 cursor-grab active:cursor-grabbing">
                            <Tag className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">{cat.name}</p>
                            <p className="text-[11px] text-zinc-500">{count} productos</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => handleOpenCategoryModal(cat)}
                            className="p-1.5 rounded-xl bg-white dark:bg-white/[0.06] hover:bg-zinc-100 dark:hover:bg-white/[0.12] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-white/[0.06] transition"
                            title="Editar categoría"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat.id, cat.name)}
                            className="p-1.5 rounded-xl bg-white dark:bg-white/[0.06] hover:bg-rose-500/20 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 border border-zinc-200 dark:border-white/[0.06] hover:border-rose-500/30 transition"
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
      <div className="rounded-3xl bg-white dark:bg-[#181a24] border border-zinc-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setDaypartingOpen((v) => !v)}
          className="w-full flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-white/[0.02] transition"
        >
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            <h3 className="text-sm font-black text-zinc-900 dark:text-white">Horarios & Turnos (Dayparting)</h3>
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-white/[0.06] px-2 py-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.06]">
              {categories.filter((c) => c.timeStart && c.timeEnd).length} programados
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-zinc-500 dark:text-zinc-400 transition-transform duration-200 ${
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
                {categories.map((category) => {
                  const count = products.filter((p) => p.categoryId === category.id).length;
                  const hasSchedule = category.timeStart && category.timeEnd;
                  return (
                    <div
                      key={category.id}
                      className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#12141c] border border-zinc-200 dark:border-white/[0.06] flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-black text-zinc-900 dark:text-white">{category.name}</h4>
                          <span className="text-[10px] text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-white/[0.06] px-1.5 py-0.5 rounded border border-zinc-200 dark:border-white/[0.06]">
                            {count} productos
                          </span>
                        </div>
                        {hasSchedule ? (
                          <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-bold">
                            <Clock className="w-3 h-3" />
                            <span>{category.timeStart} — {category.timeEnd}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Todo el día</span>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleOpenScheduleModal(category)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-white/[0.06] hover:bg-amber-500/20 text-zinc-700 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 text-[11px] font-bold border border-zinc-200 dark:border-white/[0.06] hover:border-amber-500/30 transition flex-shrink-0"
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
              <Sparkles className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-[11px] text-blue-700 dark:text-blue-300 leading-relaxed">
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
            <Search className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Buscar por nombre, descripción o etiqueta..."
              className="w-full bg-white dark:bg-[#181a24] border border-zinc-200 dark:border-white/[0.08] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition"
            />
          </div>

          {/* Chips rápidos — solo los más usados */}
          <div className="hidden sm:flex items-center gap-1.5">
            {([
              { id: 'all', label: 'Todos' },
              { id: 'tv', label: '📺 TV' },
              { id: 'out_of_stock', label: 'Agotados' },
            ] as { id: StatusFilterType; label: string }[]).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  statusFilter === f.id
                    ? 'bg-amber-500 text-zinc-950 font-black shadow-sm'
                    : 'bg-zinc-100 dark:bg-white/[0.05] hover:bg-zinc-200 dark:hover:bg-white/[0.08] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-white/[0.06]'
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
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-600 dark:text-amber-400'
                : 'bg-zinc-100 dark:bg-white/[0.05] border-zinc-200 dark:border-white/[0.06] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/[0.08]'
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
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#181a24] border border-zinc-200 dark:border-white/[0.08] space-y-3 animate-in slide-in-from-top-1 duration-150">
            {/* Filtros de estado */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mr-1">Estado:</span>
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
                  onClick={() => setStatusFilter(tab.id as StatusFilterType)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                    statusFilter === tab.id
                      ? 'bg-amber-500 text-zinc-950 font-black shadow-sm'
                      : 'bg-zinc-100 dark:bg-white/[0.05] hover:bg-zinc-200 dark:hover:bg-white/[0.08] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-white/[0.06]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Filtro por categoría */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none items-center">
              <span className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mr-1 shrink-0">Depto:</span>
              <button
                onClick={() => setSelectedCatFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  selectedCatFilter === 'all'
                    ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                    : 'bg-zinc-100 dark:bg-[#12141c] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-white/[0.08]'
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
                      : 'bg-zinc-100 dark:bg-[#12141c] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-white/[0.08]'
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
                className="text-[11px] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition"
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
            {filteredProducts.map((product) => {
              const catName = categories.find((c) => c.id === product.categoryId)?.name;
              return (
                <SortableItem key={product.id} id={product.id}>
                  <div
                    className={`p-4 rounded-3xl border transition flex flex-col justify-between gap-3 ${
                      product.isAvailable
                        ? 'bg-white dark:bg-[#181a24] border-zinc-200 dark:border-white/[0.08] shadow-sm hover:border-amber-400/50 dark:hover:border-white/[0.16]'
                        : 'bg-zinc-100/60 dark:bg-[#181a24]/50 border-zinc-200/60 dark:border-white/[0.04] opacity-65'
                    }`}
                  >
                    {/* FILA SUPERIOR: Foto + Información Principal + Reordenar */}
                    <div className="flex items-start gap-3 min-w-0">
                      {/* Botón de arrastre */}
                      <div className="flex flex-col gap-0.5 opacity-40 hover:opacity-100 transition flex-shrink-0 pt-0.5 cursor-grab active:cursor-grabbing">
                        <div className="w-5 h-5 flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
                          <span className="text-lg">⋮⋮</span>
                        </div>
                      </div>

                      {/* Foto del producto */}
                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-[#14161f] flex-shrink-0 border border-zinc-200 dark:border-white/[0.08] shadow-sm flex items-center justify-center p-1">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>

                      {/* Contenido: Nombre, Badges, Precio y Descripción */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-black text-zinc-900 dark:text-white leading-snug line-clamp-2">
                          {product.name}
                        </h3>

                        {/* Badges de etiquetas y categorías */}
                        <div className="flex items-center gap-1.5 flex-wrap mt-1">
                          {product.badge && (
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                              {product.badge}
                            </span>
                          )}
                          {catName && (
                            <span className="text-[10px] text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-white/[0.06] px-2 py-0.5 rounded-md border border-zinc-200 dark:border-white/[0.08] truncate max-w-[140px]">
                              {catName}
                            </span>
                          )}
                          {product.isMonthlyPromo && (
                            <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded-md bg-purple-500/20 text-purple-700 dark:text-purple-400 border border-purple-500/30" title="Promoción destacada en Catálogo QR">
                              PROMO
                            </span>
                          )}
                        </div>

                        {/* Precios */}
                        <div className="flex items-baseline gap-2 mt-1.5">
                          <span className="text-base sm:text-lg font-black text-amber-600 dark:text-amber-400 font-mono">
                            ${Number(product.price).toFixed(2)}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-zinc-400 dark:text-zinc-500 line-through font-mono">
                              ${Number(product.originalPrice).toFixed(2)}
                            </span>
                          )}
                        </div>

                        {/* Descripción legible */}
                        {product.description && (
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 leading-snug">
                            {product.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* BARRA INFERIOR DE ACCIONES Y ESTADOS */}
                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-100 dark:border-white/[0.06] flex-wrap sm:flex-nowrap">
                      {/* Controles de visualización y disponibilidad */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Toggle de pantalla TV vs Solo QR */}
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(product.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition active:scale-95 ${
                            product.isFeatured
                              ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/40 hover:bg-blue-500/25 shadow-sm'
                              : 'bg-zinc-100 dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-white/[0.1] hover:text-zinc-900 dark:hover:text-white'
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
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/25'
                          }`}
                          title={product.isAvailable ? 'Marcar como agotado' : 'Marcar como disponible'}
                        >
                          {product.isAvailable ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                              <span>Disponible</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-500" />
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
                          className="p-2 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.12] text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white border border-zinc-200 dark:border-white/[0.08] transition active:scale-95"
                          title="Editar producto"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setProductToDelete({ id: product.id, name: product.name })}
                          className="p-2 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-rose-500/20 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 border border-zinc-200 dark:border-white/[0.08] hover:border-rose-500/30 transition active:scale-95"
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
        <div className="col-span-full text-center py-12 bg-white dark:bg-[#181a24] rounded-3xl border border-zinc-200 dark:border-white/[0.08] space-y-3 p-6">
          <Package className="w-10 h-10 text-zinc-400 dark:text-zinc-600 mx-auto" />
          {categories.length === 0 ? (
            <div className="space-y-3 max-w-md mx-auto">
              <p className="text-base font-black text-amber-600 dark:text-amber-400">Paso 1: Crea tu primera categoría</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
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
              <p className="text-sm font-bold text-zinc-800 dark:text-zinc-300">No se encontraron productos</p>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                Prueba cambiando los términos de búsqueda o los filtros de estado y categoría.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
