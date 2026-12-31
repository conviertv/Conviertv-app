import crypto from 'crypto';

let devFallbackSecret: string | null = null;

// El secreto se resuelve en el primer uso (no al importar) para no romper `next build`.
function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET no está configurada (mínimo 16 caracteres).');
  }
  if (!devFallbackSecret) devFallbackSecret = crypto.randomBytes(32).toString('hex');
  return devFallbackSecret;
}

export const SUPERADMIN_SESSION_MAX_AGE = 60 * 60 * 24; // 24 h
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 días

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9-]{1,59}$/.test(slug);
}

/** Comparación de cadenas en tiempo constante. */
export function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/** Genera un hash seguro scrypt para el PIN de 6 dígitos con sal aleatoria. */
export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 32).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function isHashedPin(stored: string): boolean {
  return stored.startsWith('scrypt$');
}

/**
 * Verifica un PIN contra un valor almacenado (soporta hash scrypt y PIN legacy en texto plano
 * para migración transparente al iniciar sesión).
 */
export function verifyPinHash(pin: string, stored: string): { valid: boolean; needsUpgrade: boolean } {
  if (!stored) return { valid: false, needsUpgrade: false };
  if (stored.startsWith('scrypt$')) {
    const parts = stored.split('$');
    if (parts.length !== 3) return { valid: false, needsUpgrade: false };
    const [, salt, hashHex] = parts;
    if (!salt || !hashHex) return { valid: false, needsUpgrade: false };
    try {
      const derived = crypto.scryptSync(pin, salt, 32);
      const storedBuf = Buffer.from(hashHex, 'hex');
      if (derived.length !== storedBuf.length) return { valid: false, needsUpgrade: false };
      return { valid: crypto.timingSafeEqual(derived, storedBuf), needsUpgrade: false };
    } catch {
      return { valid: false, needsUpgrade: false };
    }
  }
  // Legacy plaintext fallback (tiempo constante) — se actualiza a scrypt al autenticar
  return { valid: safeEqual(pin, stored), needsUpgrade: true };
}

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
    .createHmac('sha256', getSessionSecret())
    .update(data)
    .digest('base64url');
  return `${data}.${signature}`;
}

/**
 * Valida un token de sesión firmado con HMAC-SHA256.
 */
export function verifySessionToken(
  token: string | undefined | null,
  expectedRole: 'admin' | 'superadmin',
  expectedSlug?: string,
  maxAgeSeconds: number = ADMIN_SESSION_MAX_AGE,
): boolean {
  if (!token || typeof token !== 'string') return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [data, signature] = parts;
  if (!data || !signature) return false;

  let expectedSignature: string;
  try {
    expectedSignature = crypto
      .createHmac('sha256', getSessionSecret())
      .update(data)
      .digest('base64url');
  } catch {
    return false;
  }

  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (sigBuffer.length !== expectedBuffer.length) return false;
  if (!crypto.timingSafeEqual(sigBuffer, expectedBuffer)) return false;

  try {
    const jsonStr = Buffer.from(data, 'base64url').toString('utf8');
    const payload: SessionPayload = JSON.parse(jsonStr);

    if (payload.role !== expectedRole) return false;
    if (expectedSlug && payload.slug !== expectedSlug) return false;

    const elapsedSeconds = (Date.now() - payload.ts) / 1000;
    if (elapsedSeconds < 0 || elapsedSeconds > maxAgeSeconds) return false;

    return true;
  } catch {
    return false;
  }
}
