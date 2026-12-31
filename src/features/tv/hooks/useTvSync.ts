'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Category, Product, PromoBanner, PublicScreen, PublicTenant } from '@/lib/types';

export interface TvSyncPayload {
  locked: boolean;
  lockReason?: 'paused' | 'expired';
  tenant: PublicTenant;
  screens: PublicScreen[];
  products: Product[];
  categories: Category[];
  banners: PromoBanner[];
  contentVersion: number;
}

interface UseTvSyncOptions {
  slug: string;
  screenId: string;
  isPreview: boolean;
  onUnpaired: () => void;
}

interface UseTvSyncResult {
  tenant: PublicTenant | null;
  screens: PublicScreen[];
  products: Product[];
  categories: Category[];
  banners: PromoBanner[];
  locked: boolean;
  lockReason?: 'paused' | 'expired';
  loading: boolean;
  error: string | null;
  isOnline: boolean;
  realtimeConnected: boolean;
  retry: () => void;
}

const CACHE_PREFIX = 'conviertv_tv_cache_';

function readCachedPayload(slug: string): TvSyncPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${slug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TvSyncPayload;
    if (parsed && parsed.tenant && Array.isArray(parsed.screens)) {
      return parsed;
    }
  } catch {
    // Caché corrupta o almacenamiento bloqueado
  }
  return null;
}

function writeCachedPayload(slug: string, payload: TvSyncPayload) {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${slug}`, JSON.stringify(payload));
  } catch {
    // QuotaExceeded en TVs con poco espacio
  }
}

export function useTvSync({
  slug,
  screenId,
  isPreview,
  onUnpaired,
}: UseTvSyncOptions): UseTvSyncResult {
  // Estado inicial determinista para evitar Hydration Mismatch entre SSR y cliente
  const [tenant, setTenant] = useState<PublicTenant | null>(null);
  const [screens, setScreens] = useState<PublicScreen[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [locked, setLocked] = useState<boolean>(false);
  const [lockReason, setLockReason] = useState<'paused' | 'expired' | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [realtimeConnected, setRealtimeConnected] = useState(false);

  const etagRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);
  const hasHydratedRef = useRef(false);
  const onUnpairedRef = useRef(onUnpaired);
  useEffect(() => {
    onUnpairedRef.current = onUnpaired;
  }, [onUnpaired]);

  // Hidratar caché local y estado online tras el montaje (100% seguro contra hydration mismatch)
  useEffect(() => {
    const hydrateTimer = setTimeout(() => {
      if (typeof navigator !== 'undefined') {
        setIsOnline(navigator.onLine);
      }
      const cached = readCachedPayload(slug);
      if (cached && !hasHydratedRef.current) {
        hasHydratedRef.current = true;
        setTenant(cached.tenant);
        setScreens(cached.screens);
        setProducts(cached.products);
        setCategories(cached.categories);
        setBanners(cached.banners);
        setLocked(Boolean(cached.locked));
        setLockReason(cached.lockReason);
        setLoading(false);
      }
    }, 0);
    return () => clearTimeout(hydrateTimer);
  }, [slug]);

  const sync = useCallback(
    async (forceFull = false) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      try {
        const headers: Record<string, string> = {};
        if (!forceFull && etagRef.current) {
          headers['If-None-Match'] = etagRef.current;
        }

        const qs = new URLSearchParams({
          slug,
          screenId: isPreview ? 'preview' : screenId,
        });

        const res = await fetch(`/api/tv/sync?${qs.toString()}`, {
          cache: 'no-store',
          headers,
          signal: controller.signal,
        });

        if (res.status === 304) {
          setIsOnline(true);
          setError(null);
          setLoading(false);
          return;
        }

        if (!res.ok) {
          if (res.status === 404) {
            setError(`No se encontró la cuenta "${slug}".`);
          } else if (!hasHydratedRef.current) {
            setError('No se pudo conectar con el servidor. Reintentando...');
          }
          setIsOnline(false);
          setLoading(false);
          return;
        }

        const nextEtag = res.headers.get('etag');
        if (nextEtag) etagRef.current = nextEtag;

        const data = (await res.json()) as TvSyncPayload;

        // Verificar si esta TV física fue eliminada o desemparejada desde el panel
        if (!isPreview && !data.locked) {
          const matched = data.screens.find((s) => s.id === screenId);
          if (!matched || !matched.isPaired) {
            try {
              localStorage.removeItem(`ptv_assigned_screen_${slug}`);
            } catch {
              // ignore
            }
            onUnpairedRef.current();
            return;
          }
        }

        setTenant(data.tenant);
        setScreens(data.screens);
        setProducts(data.products);
        setCategories(data.categories);
        setBanners(data.banners);
        setLocked(Boolean(data.locked));
        setLockReason(data.lockReason);
        setError(null);
        setIsOnline(true);
        setLoading(false);
        hasHydratedRef.current = true;

        writeCachedPayload(slug, data);
      } catch {
        setIsOnline(false);
        if (!hasHydratedRef.current) {
          setError('Sin conexión a internet. Esperando red para iniciar...');
        }
        setLoading(false);
      } finally {
        clearTimeout(timeoutId);
        inFlightRef.current = false;
      }
    },
    [slug, screenId, isPreview],
  );

  // 1. Sincronización inicial + eventos de red + polling de respaldo ETag/304
  useEffect(() => {
    const initTimer = setTimeout(() => {
      void sync(true);
    }, 0);

    const handleOnline = () => {
      setIsOnline(true);
      void sync(false);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Con Realtime activo basta un poll ligero cada 3 min (304 Not Modified = 0 KB);
    // sin Realtime (ej. local puro) cada 45s (igual devuelve 304 si no hubo cambios).
    const hasRealtimeEnv = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    );
    const intervalMs = hasRealtimeEnv ? 180_000 : 45_000;
    const pollTimer = setInterval(() => {
      void sync(false);
    }, intervalMs);

    return () => {
      clearTimeout(initTimer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(pollTimer);
    };
  }, [sync]);

  // 2. Suscripción ligera a Supabase Realtime Broadcast (WebSocket nativo sin SDK pesado)
  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
    if (!supabaseUrl || !anonKey) return;

    let ws: WebSocket | null = null;
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let closed = false;
    let refCounter = 1;

    const connect = () => {
      if (closed) return;
      try {
        const wsBase = supabaseUrl.replace(/^https?:\/\//, (m) =>
          m === 'https://' ? 'wss://' : 'ws://',
        );
        const url = `${wsBase.replace(/\/$/, '')}/realtime/v1/websocket?apikey=${encodeURIComponent(anonKey)}&vsn=1.0.0`;
        ws = new WebSocket(url);

        ws.onopen = () => {
          setRealtimeConnected(true);
          ws?.send(
            JSON.stringify({
              topic: `realtime:tv:${slug}`,
              event: 'phx_join',
              payload: {
                config: {
                  broadcast: { self: false, ack: false },
                },
              },
              ref: String(refCounter++),
            }),
          );
          heartbeatTimer = setInterval(() => {
            if (ws?.readyState === WebSocket.OPEN) {
              ws.send(
                JSON.stringify({
                  topic: 'phoenix',
                  event: 'heartbeat',
                  payload: {},
                  ref: String(refCounter++),
                }),
              );
            }
          }, 25_000);
        };

        ws.onmessage = (evt) => {
          try {
            const msg = JSON.parse(String(evt.data)) as { event?: string };
            if (msg.event === 'broadcast') {
              void sync(false);
            }
          } catch {
            // ignorar mensajes no JSON
          }
        };

        ws.onclose = () => {
          setRealtimeConnected(false);
          if (heartbeatTimer) clearInterval(heartbeatTimer);
          if (!closed) {
            reconnectTimer = setTimeout(connect, 10_000);
          }
        };

        ws.onerror = () => {
          ws?.close();
        };
      } catch {
        setRealtimeConnected(false);
      }
    };

    connect();

    return () => {
      closed = true;
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, [slug, sync]);

  const retry = useCallback(() => {
    void sync(true);
  }, [sync]);

  return {
    tenant,
    screens,
    products,
    categories,
    banners,
    locked,
    lockReason,
    loading,
    error,
    isOnline,
    realtimeConnected,
    retry,
  };
}
