'use client';

import { useEffect, useState } from 'react';

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

/**
 * Mantiene la pantalla encendida en navegadores compatibles (Screen Wake Lock API)
 * y aplica un micro-desplazamiento imperceptible (±2px cada 5 min) para prevenir
 * quemado (burn-in) en paneles OLED/LED operando 24/7.
 */
export function useWakeLockAndBurnIn(disabled = false): { shiftX: number; shiftY: number } {
  const [shift, setShift] = useState({ shiftX: 0, shiftY: 0 });

  useEffect(() => {
    if (disabled || typeof navigator === 'undefined') return;
    let sentinel: WakeLockSentinelLike | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
    };

    const requestLock = async () => {
      try {
        if (nav.wakeLock) {
          sentinel = await nav.wakeLock.request('screen');
        }
      } catch {
        // Ignorar si la TV o política de energía rechaza wakeLock
      }
    };

    void requestLock();

    const onVisChange = () => {
      if (document.visibilityState === 'visible') {
        void requestLock();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    // Ciclo de 4 posiciones ±2px cada 5 minutos (anti burn-in)
    const offsets = [
      { shiftX: 0, shiftY: 0 },
      { shiftX: 2, shiftY: 0 },
      { shiftX: 2, shiftY: 2 },
      { shiftX: 0, shiftY: 2 },
    ];
    let step = 0;
    const burnInTimer = setInterval(() => {
      step = (step + 1) % offsets.length;
      setShift(offsets[step]);
    }, 5 * 60 * 1000);

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      clearInterval(burnInTimer);
      sentinel?.release().catch(() => {});
    };
  }, [disabled]);

  return shift;
}
