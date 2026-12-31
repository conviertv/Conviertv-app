'use client';

import { useEffect, useState } from 'react';

/**
 * Reloj alineado al cambio de minuto (1 render por minuto en vez de 60/min),
 * ideal para Smart TVs de bajos recursos y evaluación de Dayparting.
 */
export function useTvClock(): { now: Date; formattedTime: string } {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;
    const msUntilNextMinute = (60 - new Date().getSeconds()) * 1000 + 50;

    const timeoutId = setTimeout(() => {
      setNow(new Date());
      intervalId = setInterval(() => {
        setNow(new Date());
      }, 60_000);
    }, msUntilNextMinute);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  const formattedTime = now.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return { now, formattedTime };
}
