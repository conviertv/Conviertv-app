'use client';

import React, { useEffect, useRef, useState } from 'react';
import { WifiOff, Video } from 'lucide-react';
import { isYouTubeUrl, toYouTubeEmbed } from '@/features/tv/utils/media';

interface MediaPlayerProps {
  url?: string | null;
  fallbackLabel?: string;
  isOnline?: boolean;
  className?: string;
  objectFit?: 'cover' | 'contain';
}

/**
 * Reproductor optimizado para Smart TVs 24/7 (WebOS / Tizen / FireTV / Android TV):
 * - Libera el decodificador hardware al desmontar (`removeAttribute('src'); load()`)
 * - Reintenta reproducción automática en `onStalled` / `onError`
 * - Respaldo limpio si YouTube se queda sin conexión
 */
export function MediaPlayer({
  url,
  fallbackLabel = 'Sin contenido multimedia asignado',
  isOnline = true,
  className = 'w-full h-full',
  objectFit = 'cover',
}: MediaPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const retryCountRef = useRef(0);
  const [videoFailed, setVideoFailed] = useState(false);

  const cleanUrl = url?.trim() || '';
  const youtube = isYouTubeUrl(cleanUrl);

  // Reiniciar contador al cambiar URL y limpiar decodificador al desmontar
  useEffect(() => {
    retryCountRef.current = 0;
    const videoEl = videoRef.current;
    if (!videoEl || youtube || !cleanUrl) return;

    const tryPlay = () => {
      videoEl.play().catch(() => {
        // Algunos navegadores requieren muted explícito (ya aplicado en el tag)
      });
    };
    tryPlay();

    return () => {
      try {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
      } catch {
        // ignore
      }
    };
  }, [cleanUrl, youtube]);

  if (!cleanUrl) {
    return (
      <div
        className={`${className} bg-slate-100 dark:bg-zinc-950 flex flex-col items-center justify-center text-slate-400 dark:text-zinc-600 p-6 text-center`}
      >
        <Video className="w-12 h-12 mb-3 opacity-50" />
        <p className="text-sm font-semibold">{fallbackLabel}</p>
      </div>
    );
  }

  if (youtube) {
    if (!isOnline) {
      return (
        <div
          className={`${className} bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center gap-3`}
        >
          <WifiOff className="w-12 h-12 text-amber-400" />
          <p className="text-base font-bold">Transmisión externa en espera de conexión</p>
          <p className="text-xs text-zinc-400 max-w-sm">
            El video se reanudará automáticamente en cuanto regrese el acceso a internet.
          </p>
        </div>
      );
    }

    return (
      <iframe
        key={cleanUrl}
        src={toYouTubeEmbed(cleanUrl)}
        title="Video ConvierTV"
        className={`${className} border-0 pointer-events-none`}
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  if (videoFailed) {
    return (
      <div
        className={`${className} bg-slate-950 text-zinc-300 flex flex-col items-center justify-center p-6 text-center gap-2`}
      >
        <Video className="w-10 h-10 text-blue-400" />
        <p className="text-sm font-semibold">Reintentando cargar video...</p>
      </div>
    );
  }

  return (
    <video
      key={cleanUrl}
      ref={videoRef}
      src={cleanUrl}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      onCanPlay={() => setVideoFailed(false)}
      onStalled={() => {
        const el = videoRef.current;
        if (el && retryCountRef.current < 3) {
          retryCountRef.current += 1;
          setTimeout(() => {
            el.load();
            el.play().catch(() => {});
          }, 2500);
        }
      }}
      onError={() => {
        const el = videoRef.current;
        if (el && retryCountRef.current < 3) {
          retryCountRef.current += 1;
          setTimeout(() => {
            el.load();
            el.play().catch(() => {});
          }, 3000 * retryCountRef.current);
        } else {
          setVideoFailed(true);
        }
      }}
      className={`${className} ${objectFit === 'contain' ? 'object-contain' : 'object-cover'} bg-black`}
    />
  );
}
