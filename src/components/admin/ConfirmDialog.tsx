'use client';

import React from 'react';
import { AlertTriangle, Trash2, Info } from 'lucide-react';

export type ConfirmDialogVariant = 'danger' | 'warning' | 'info';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onCancel?: () => void;
  onConfirm: () => void;
  variant?: ConfirmDialogVariant;
  icon?: React.ReactNode;
}

const VARIANT_STYLES: Record<
  ConfirmDialogVariant,
  { iconBg: string; iconBorder: string; iconText: string; btn: string }
> = {
  danger: {
    iconBg: 'bg-rose-500/15',
    iconBorder: 'border-rose-500/30',
    iconText: 'text-rose-600 dark:text-rose-400',
    btn: 'bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-600/20 text-white',
  },
  warning: {
    iconBg: 'bg-amber-500/15',
    iconBorder: 'border-amber-500/30',
    iconText: 'text-amber-600 dark:text-amber-400',
    btn: 'bg-amber-500 hover:bg-amber-600 shadow-lg shadow-amber-500/20 text-slate-950',
  },
  info: {
    iconBg: 'bg-blue-600/15',
    iconBorder: 'border-blue-600/30',
    iconText: 'text-blue-600 dark:text-blue-400',
    btn: 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 text-white',
  },
};

const DEFAULT_ICONS: Record<ConfirmDialogVariant, React.ReactNode> = {
  danger: <Trash2 className="w-6 h-6" />,
  warning: <AlertTriangle className="w-6 h-6" />,
  info: <Info className="w-6 h-6" />,
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
  variant = 'danger',
  icon,
}: ConfirmDialogProps) {
  if (!open) return null;

  const s = VARIANT_STYLES[variant];
  const defaultIcon = DEFAULT_ICONS[variant];

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel?.();
      }}
    >
      <div className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center space-y-4 max-h-[92vh] overflow-y-auto">
        <div
          className={`w-12 h-12 rounded-2xl ${s.iconBg} border ${s.iconBorder} ${s.iconText} flex items-center justify-center mx-auto shrink-0`}
        >
          {icon ?? defaultIcon}
        </div>

        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{title}</h3>
          <div className="text-xs text-slate-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
            {description}
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-bold text-xs transition active:scale-95"
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition active:scale-95 ${s.btn}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
