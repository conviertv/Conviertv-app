import type { NextRequest } from 'next/server';

// Limitador en memoria (suficiente para una sola instancia en el VPS).
const hits = new Map<string, { count: number; reset: number }>();

/** true = permitido, false = límite excedido. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  }
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

export function clientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  return (fwd ? fwd.split(',')[0].trim() : req.headers.get('x-real-ip')) || 'unknown';
}

export const TOO_MANY = { error: 'Demasiados intentos. Intenta de nuevo más tarde.' };
