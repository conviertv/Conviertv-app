import type { NextRequest } from 'next/server';
import { queryDb } from '@/lib/db/client';

// Fallback en memoria si la tabla rate_limit_buckets aún no existe o en entornos sin DB.
const memoryHits = new Map<string, { count: number; reset: number }>();

function memoryRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (memoryHits.size > 5000) {
    for (const [k, v] of memoryHits) {
      if (v.reset < now) memoryHits.delete(k);
    }
  }
  const entry = memoryHits.get(key);
  if (!entry || entry.reset < now) {
    memoryHits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

/**
 * Rate limiter distribuido sobre PostgreSQL (compatible con Vercel Serverless),
 * con fallback transparente a memoria en caso de error de tabla/conexión.
 * Retorna `true` si la petición está permitida, `false` si excede el límite.
 */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const safeKey = key.slice(0, 180);
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  try {
    const rows = await queryDb<{ count: number }>(
      `INSERT INTO rate_limit_buckets (key, count, reset_at)
       VALUES ($1, 1, NOW() + ($2 || ' seconds')::INTERVAL)
       ON CONFLICT (key) DO UPDATE SET
         count = CASE
           WHEN rate_limit_buckets.reset_at <= NOW() THEN 1
           ELSE rate_limit_buckets.count + 1
         END,
         reset_at = CASE
           WHEN rate_limit_buckets.reset_at <= NOW() THEN NOW() + ($2 || ' seconds')::INTERVAL
           ELSE rate_limit_buckets.reset_at
         END
       RETURNING count`,
      [safeKey, windowSec],
    );
    const currentCount = rows[0]?.count ?? 1;
    // Limpieza ocasional (~1% de las llamadas) de buckets expirados
    if (Math.random() < 0.01) {
      queryDb('DELETE FROM rate_limit_buckets WHERE reset_at < NOW()').catch(() => {});
    }
    return currentCount <= limit;
  } catch {
    return memoryRateLimit(safeKey, limit, windowMs);
  }
}

export function clientIp(req: NextRequest): string {
  // En Vercel / Cloudflare preferir cabeceras de borde no manipulables por el cliente
  const cf = req.headers.get('cf-connecting-ip');
  if (cf) return cf.trim();
  const real = req.headers.get('x-real-ip');
  if (real) return real.trim();
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) {
    const parts = fwd.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }
  return 'unknown';
}

export const TOO_MANY = { error: 'Demasiados intentos. Intenta de nuevo más tarde.' };
