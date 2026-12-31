'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

interface SortableItemProps {
  id: string;
  children: React.ReactNode;
  fullCardDrag?: boolean;
}

export function SortableItem({ id, children, fullCardDrag = false }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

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
          isDragging ? 'opacity-85 shadow-2xl ring-2 ring-blue-500/50 rounded-2xl scale-[1.01]' : '',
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
        'relative flex items-center gap-1.5 group/sort',
        isDragging ? 'opacity-85 shadow-2xl z-50' : '',
      ].join(' ')}
    >
      {/* Siempre visible en táctil/móvil para evitar confusión al arrastrar */}
      <button
        type="button"
        className="shrink-0 p-2 rounded-xl text-slate-400 hover:text-blue-600 dark:text-zinc-500 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition touch-none cursor-grab active:cursor-grabbing"
        {...attributes}
        {...listeners}
        aria-label="Arrastrar para reordenar"
        title="Arrastra para cambiar el orden"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
