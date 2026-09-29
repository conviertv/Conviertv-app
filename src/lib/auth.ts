import crypto from 'crypto';

const SESSION_SECRET = process.env.SESSION_SECRET || 'convier_tv_session_secret_key_2026_prod';

export interface SessionPayload {
  role: 'admin' | 'superadmin';
  slug?: string;
  ts: number;
}

/**
 * Crea un token de sesión firmado con HMAC-SHA256.
 * Formato: base64url(payload).hmacSignature
 */
export function createSessionToken(payload: { role: 'admin' | 'superadmin'; slug?: string }): string {
  const fullPayload: SessionPayload = {
    ...payload,
    ts: Date.now(),
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');
  return `${data}.${signature}`;
}

/**
 * Valida un token de sesión firmado con HMAC-SHA256.
 * Comprueba integridad, expiración (por defecto 7 días) y correspondencia de rol/slug.
 */
export function verifySessionToken(
  token: string | undefined | null,
  expectedRole: 'admin' | 'superadmin',
  expectedSlug?: string,
  maxAgeSeconds: number = 60 * 60 * 24 * 7, // 7 días
): boolean {
  if (!token || typeof token !== 'string') return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [data, signature] = parts;
  if (!data || !signature) return false;

  const expectedSignature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');

  // Comparación de tiempo constante contra timing attacks
  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (sigBuffer.length !== expectedBuffer.length) return false;
  if (!crypto.timingSafeEqual(sigBuffer, expectedBuffer)) return false;

  try {
    const jsonStr = Buffer.from(data, 'base64url').toString('utf8');
    const payload: SessionPayload = JSON.parse(jsonStr);

    if (payload.role !== expectedRole) return false;
    if (expectedSlug && payload.slug !== expectedSlug) return false;

    // Verificar expiración
    const elapsedSeconds = (Date.now() - payload.ts) / 1000;
    if (elapsedSeconds < 0 || elapsedSeconds > maxAgeSeconds) return false;

    return true;
  } catch {
    return false;
  }
}
