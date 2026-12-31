'use client';

import React from 'react';
import {
  EyeOff,
  Eye,
  Building2,
  Clock,
  QrCode,
  Type,
  Wifi,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { ThemeToggle } from '@/lib/theme';
import type { TvUiPrefs } from '@/features/tv/hooks/useTvControls';

interface ControlToolbarProps {
  visible: boolean;
  prefs: TvUiPrefs;
  isFullscreen: boolean;
  onTogglePref: (key: keyof TvUiPrefs) => void;
  onToggleFullscreen: () => void;
}

export function ControlToolbar({
  visible,
  prefs,
  isFullscreen,
  onTogglePref,
  onToggleFullscreen,
}: ControlToolbarProps) {
  if (!visible) return null;

  const btnCls = (active: boolean) =>
    `flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
      active
        ? 'bg-blue-600 text-white'
        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200'
    }`;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-white/95 dark:bg-[#161618]/95 border border-slate-200 dark:border-zinc-700 rounded-2xl p-2 shadow-2xl flex items-center gap-1.5 flex-wrap justify-center max-w-[95vw]">
      <button
        type="button"
        onClick={() => onTogglePref('hideAll')}
        className={btnCls(prefs.hideAll)}
        title="Modo Cine (tecla H)"
      >
        {prefs.hideAll ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        <span>{prefs.hideAll ? 'Mostrar UI' : 'Modo Cine'}</span>
      </button>

      <button
        type="button"
        onClick={() => onTogglePref('hideBrand')}
        className={btnCls(!prefs.hideBrand && !prefs.hideAll)}
        title="Marca (tecla B)"
      >
        <Building2 className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Marca</span>
      </button>

      <button
        type="button"
        onClick={() => onTogglePref('hideClock')}
        className={btnCls(!prefs.hideClock && !prefs.hideAll)}
        title="Reloj (tecla C)"
      >
        <Clock className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Reloj</span>
      </button>

      <button
        type="button"
        onClick={() => onTogglePref('hideQr')}
        className={btnCls(!prefs.hideQr && !prefs.hideAll)}
        title="Código QR (tecla Q)"
      >
        <QrCode className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">QR</span>
      </button>

      <button
        type="button"
        onClick={() => onTogglePref('hideTicker')}
        className={btnCls(!prefs.hideTicker && !prefs.hideAll)}
        title="Cintillo (tecla T)"
      >
        <Type className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Cintillo</span>
      </button>

      <button
        type="button"
        onClick={() => onTogglePref('hideWifi')}
        className={btnCls(!prefs.hideWifi && !prefs.hideAll)}
        title="Estado red (tecla W)"
      >
        <Wifi className="w-3.5 h-3.5" />
      </button>

      <div className="h-5 w-px bg-slate-200 dark:bg-zinc-700 mx-0.5" />

      <ThemeToggle variant="pill" size="sm" />

      <button
        type="button"
        onClick={onToggleFullscreen}
        className={btnCls(isFullscreen)}
        title="Pantalla completa (tecla F)"
      >
        {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
