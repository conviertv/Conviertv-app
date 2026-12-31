import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Pool } from 'pg';
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar .env.local
const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const [key, ...rest] = trimmed.split('=');
      const val = rest.join('=').replace(/^["'](.*)["']$/, '$1').trim();
      if (!process.env[key.trim()]) process.env[key.trim()] = val;
    }
  }
}

async function checkAll() {
  let ok = true;

  // 1. Supabase PostgreSQL
  try {
    const rawUrl = process.env.DATABASE_URL || '';
    const isSsl =
      rawUrl.includes('sslmode=require') ||
      rawUrl.includes('supabase.com') ||
      rawUrl.includes('supabase.co');
    let cleanUrl = rawUrl;
    if (isSsl) {
      const u = new URL(rawUrl);
      u.searchParams.delete('sslmode');
      cleanUrl = u.toString();
    }
    const pool = new Pool({
      connectionString: cleanUrl,
      ssl: isSsl ? { rejectUnauthorized: false } : undefined,
      connectionTimeoutMillis: 8000,
    });
    const res = await pool.query('SELECT NOW() AS now, (SELECT COUNT(*)::int FROM tenants) AS tenants');
    await pool.end();
    console.log(`[OK] Supabase PostgreSQL conectado (tenants: ${res.rows[0].tenants})`);
  } catch (err) {
    ok = false;
    console.error('[FAIL] Supabase PostgreSQL:', err instanceof Error ? err.message : err);
  }

  // 2. Supabase Realtime Broadcast
  try {
    const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    const res = await fetch(`${url}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        messages: [{ topic: 'tv:__healthcheck__', event: 'ping', payload: { ts: Date.now() } }],
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    console.log(`[OK] Supabase Realtime Broadcast operativo (HTTP ${res.status})`);
  } catch (err) {
    ok = false;
    console.error('[FAIL] Supabase Realtime:', err instanceof Error ? err.message : err);
  }

  // 3. Cloudflare R2
  try {
    const s3 = new S3Client({
      region: 'auto',
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
      },
    });
    const listed = await s3.send(
      new ListObjectsV2Command({ Bucket: process.env.R2_BUCKET_NAME, MaxKeys: 1 }),
    );
    console.log(
      `[OK] Cloudflare R2 bucket "${process.env.R2_BUCKET_NAME}" accesible (objetos muestra: ${listed.KeyCount ?? 0})`,
    );
  } catch (err) {
    ok = false;
    console.error('[FAIL] Cloudflare R2:', err instanceof Error ? err.message : err);
  }

  // 4. Google SMTP
  try {
    const port = Number(process.env.SMTP_PORT || 465);
    const tx = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    await tx.verify();
    console.log(`[OK] Google SMTP autenticado (${process.env.SMTP_HOST || 'smtp.gmail.com'}:${port})`);
  } catch (err) {
    ok = false;
    console.error('[FAIL] Google SMTP:', err instanceof Error ? err.message : err);
  }

  // 5. SESSION_SECRET & SUPERADMIN_PASSWORD
  const sessLen = (process.env.SESSION_SECRET || '').length;
  const saLen = (process.env.SUPERADMIN_PASSWORD || '').length;
  if (sessLen >= 16 && saLen >= 6) {
    console.log(`[OK] Seguridad local configurada (SESSION_SECRET: ${sessLen} chars, SUPERADMIN_PASSWORD: OK)`);
  } else {
    ok = false;
    console.error(
      `[FAIL] Variables de seguridad incompletas (SESSION_SECRET: ${sessLen} chars, SUPERADMIN_PASSWORD: ${saLen} chars)`,
    );
  }

  process.exit(ok ? 0 : 1);
}

checkAll();
