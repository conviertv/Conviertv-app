'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface TvUiPrefs {
  hideAll: boolean;
  hideBrand: boolean;
  hideClock: boolean;
  hideQr: boolean;
  hideTicker: boolean;
  hideWifi: boolean;
}

const DEFAULT_PREFS: TvUiPrefs = {
  hideAll: false,
  hideBrand: false,
  hideClock: false,
  hideQr: false,
  hideTicker: false,
  hideWifi: false,
};

function loadInitialPrefs(slug: string): TvUiPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  let prefs = { ...DEFAULT_PREFS };
  try {
    const saved =
      localStorage.getItem(`conviertv_tv_prefs_${slug}`) ||
      localStorage.getItem(`ptv_tv_prefs_${slug}`);
    if (saved) {
      prefs = { ...prefs, ...(JSON.parse(saved) as Partial<TvUiPrefs>) };
    }
  } catch {
    // ignore
  }
  const params = new URLSearchParams(window.location.search);
  const boolParam = (key: string) => {
    const v = params.get(key);
    if (v === 'true' || v === '1') return true;
    if (v === 'false' || v === '0') return false;
    return undefined;
  };
  for (const k of Object.keys(DEFAULT_PREFS) as (keyof TvUiPrefs)[]) {
    const override = boolParam(k);
    if (override !== undefined) prefs[k] = override;
  }
  return prefs;
}

export function useTvControls(slug: string, isPreview: boolean) {
  const [prefs, setPrefs] = useState<TvUiPrefs>(() => loadInitialPrefs(slug));
  // Empieza oculto en TVs físicas (se muestra al mover mouse/tocar/control remoto y se oculta solo en 4s)
  const [showControls, setShowControls] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const togglePref = useCallback(
    (key: keyof TvUiPrefs) => {
      setPrefs((prev) => {
        const next = { ...prev, [key]: !prev[key] };
        try {
          localStorage.setItem(`conviertv_tv_prefs_${slug}`, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [slug],
  );

  const toggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const revealControls = useCallback(() => {
    if (isPreview) return;
    setShowControls(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setShowControls(false);
    }, 4000);
  }, [isPreview]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (isPreview) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      revealControls();
      const key = e.key.toLowerCase();
      if (key === 'h') togglePref('hideAll');
      else if (key === 'b') togglePref('hideBrand');
      else if (key === 'c') togglePref('hideClock');
      else if (key === 'q') togglePref('hideQr');
      else if (key === 't') togglePref('hideTicker');
      else if (key === 'w') togglePref('hideWifi');
      else if (key === 'f') toggleFullscreen();
    };

    window.addEventListener('mousemove', revealControls, { passive: true });
    window.addEventListener('touchstart', revealControls, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('mousemove', revealControls);
      window.removeEventListener('touchstart', revealControls);
      window.removeEventListener('keydown', onKeyDown);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [isPreview, revealControls, togglePref, toggleFullscreen]);

  return {
    prefs,
    showControls,
    isFullscreen,
    togglePref,
    toggleFullscreen,
    revealControls,
  };
}
