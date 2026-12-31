/**
 * realtime.ts — Notificación instantánea a Smart TVs + invalidación de caché Next.js 16
 *
 * Usa la API HTTP Broadcast de Supabase Realtime (sin abrir WebSockets desde Vercel Serverless)
 * y `revalidateTag` para invalidar al instante el menú móvil SSR (`/m/[slug]`).
 *
 * Variables de entorno opcionales (activan push en <1s; sin ellas la TV usa ETag/304 de respaldo):
 *   NEXT_PUBLIC_SUPABASE_URL      — ej: https://xxxx.supabase.co
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY — clave pública anon de Supabase
 *   SUPABASE_SERVICE_ROLE_KEY     — opcional, preferida en backend si existe
 */

import { revalidateTag } from 'next/cache';

export function tenantCacheTag(slug: string): string {
  return `tenant:${slug}`;
}

export async function notifyTenantContentChanged(slug: string, version: number): Promise<void> {
  // 1. Invalidar caché de Server Component (/m/[slug]) inmediatamente
  try {
    revalidateTag(tenantCacheTag(slug), { expire: 0 });
  } catch {
    // Puede fallar fuera del contexto de request Next.js (ej. scripts/tests)
  }

  // 2. Push instantáneo vía Supabase Realtime Broadcast REST API (no bloqueante)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/$/, '');
  const apiKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !apiKey) return;

  try {
    await fetch(`${supabaseUrl}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        messages: [
          {
            topic: `tv:${slug}`,
            event: 'content_updated',
            payload: { slug, version, ts: Date.now() },
          },
        ],
      }),
      signal: AbortSignal.timeout(2500),
    });
  } catch {
    // Best-effort: las TVs sincronizarán igualmente en el siguiente tick ETag/304
  }
}
