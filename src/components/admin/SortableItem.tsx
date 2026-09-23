'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

interface SortableItemProps {
  id: string;
  children: React.ReactNode;
  /** Si es true, el handle de arrastre ocupa toda la card en lugar de solo el grip */
  fullCardDrag?: boolean;
}

/**
 * Wrapper de drag & drop para listas ordenables con @dnd-kit.
 * Coloca un GripVertical a la izquierda como handle táctil.
 *
 * Uso:
 *   <SortableContext items={products.map(p => p.id)} strategy={verticalListSortingStrategy}>
 *     {products.map(p => (
 *       <SortableItem key={p.id} id={p.id}>
 *         <ProductCard product={p} />
 *       </SortableItem>
 *     ))}
 *   </SortableContext>
 */
export function SortableItem({ id, children, fullCardDrag = false }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  if (fullCardDrag) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className={[
          'relative transition-shadow',
          isDragging ? 'opacity-80 shadow-2xl ring-2 ring-amber-500/40 rounded-3xl scale-[1.01]' : '',
        ].join(' ')}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={[
        'relative flex items-start gap-1 group/sort',
        isDragging ? 'opacity-80 shadow-2xl z-50' : '',
      ].join(' ')}
    >
      {/* Drag handle — visible on hover */}
      <div
        className="flex-shrink-0 pt-4 pl-0.5 opacity-0 group-hover/sort:opacity-100 transition-opacity touch-none cursor-grab active:cursor-grabbing"
        {...attributes}
        {...listeners}
        aria-label="Arrastrar para reordenar"
      >
        <GripVertical className="w-4 h-4 text-zinc-600 hover:text-zinc-300" />
      </div>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
