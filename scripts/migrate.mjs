import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Pool } from 'pg';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar automáticamente .env.local o .env si no está en process.env
if (!process.env.DATABASE_URL) {
  const envFiles = ['.env.local', '.env'];
  for (const file of envFiles) {
    const envPath = path.join(__dirname, '..', file);
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
          const [key, ...rest] = trimmed.split('=');
          const val = rest.join('=').replace(/^["'](.*)["']$/, '$1').trim();
          if (!process.env[key.trim()]) {
            process.env[key.trim()] = val;
          }
        }
      }
      if (process.env.DATABASE_URL) break;
    }
  }
}

async function runMigrations() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('ERROR: DATABASE_URL no encontrada en .env.local ni en las variables de entorno.');
    console.log('Ejemplo: DATABASE_URL=postgresql://postgres:password@localhost:5432/conviertv');
    process.exit(1);
  }

  console.log('--> Conectando a PostgreSQL para aplicar migraciones unificadas...');
  const isSsl =
    databaseUrl.includes('sslmode=require') ||
    databaseUrl.includes('amazonaws.com') ||
    databaseUrl.includes('supabase.co') ||
    databaseUrl.includes('supabase.com') ||
    databaseUrl.includes('neon.tech');

  let cleanDatabaseUrl = databaseUrl;
  if (isSsl) {
    try {
      const parsed = new URL(databaseUrl);
      parsed.searchParams.delete('sslmode');
      cleanDatabaseUrl = parsed.toString();
    } catch {
      cleanDatabaseUrl = databaseUrl;
    }
  }

  const pool = new Pool({
    connectionString: cleanDatabaseUrl,
    ssl: isSsl ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: 10000,
  });

  const client = await pool.connect();

  try {
    console.log('--> 1. Aplicando esquema canónico (src/lib/db/schema.sql)...');
    const schemaPath = path.join(__dirname, '..', 'src', 'lib', 'db', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await client.query(schemaSql);
    console.log('   [OK] Esquema canónico verificado.');

    console.log('--> 2. Aplicando parches idempotentes de evolución de columnas e índices...');
    await client.query(`
      -- Ampliar admin_pin para soportar hashes scrypt (compatible con PINs legacy de 6 dígitos)
      ALTER TABLE tenants ALTER COLUMN admin_pin TYPE VARCHAR(160);
      ALTER TABLE tenants ADD COLUMN IF NOT EXISTS content_version BIGINT NOT NULL DEFAULT 1;
      ALTER TABLE tenants ADD COLUMN IF NOT EXISTS pause_note TEXT;

      -- Columnas de pantallas y fusión multipantalla
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS paired_at TIMESTAMPTZ;
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS device_label VARCHAR(100);
      ALTER TABLE screens ALTER COLUMN is_paired SET DEFAULT FALSE;
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS fusion_group_id VARCHAR(64);
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS fusion_role VARCHAR(30) DEFAULT 'independent';
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS fusion_layout VARCHAR(30) DEFAULT 'complementary';
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS assigned_category_id VARCHAR(64);

      -- Tabla de eventos QR y control de tasa serverless
      CREATE TABLE IF NOT EXISTS qr_scan_events (
        id BIGSERIAL PRIMARY KEY,
        tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS rate_limit_buckets (
        key VARCHAR(180) PRIMARY KEY,
        count INT NOT NULL DEFAULT 1,
        reset_at TIMESTAMPTZ NOT NULL
      );

      -- Índices compuestos e índice de fusión
      CREATE INDEX IF NOT EXISTS idx_screens_tenant_paired ON screens(tenant_id, is_paired);
      CREATE INDEX IF NOT EXISTS idx_screens_fusion_group ON screens(fusion_group_id) WHERE fusion_group_id IS NOT NULL;
      CREATE INDEX IF NOT EXISTS idx_categories_tenant_sort ON categories(tenant_id, sort_order);
      CREATE INDEX IF NOT EXISTS idx_products_tenant_sort ON products(tenant_id, sort_order);
      CREATE INDEX IF NOT EXISTS idx_banners_tenant_sort ON promo_banners(tenant_id, sort_order);
      CREATE INDEX IF NOT EXISTS idx_qr_events_tenant_date ON qr_scan_events(tenant_id, scanned_at DESC);
      CREATE INDEX IF NOT EXISTS idx_rate_limit_reset ON rate_limit_buckets(reset_at);
    `);
    console.log('   [OK] Parches aplicados.');

    const [tRes, sRes, pRes] = await Promise.all([
      client.query('SELECT COUNT(*)::int AS count FROM tenants'),
      client.query('SELECT COUNT(*)::int AS count FROM screens'),
      client.query('SELECT COUNT(*)::int AS count FROM products'),
    ]);

    console.log('\n=======================================================');
    console.log('MIGRACIONES APLICADAS EXITOSAMENTE');
    console.log(`* Clientes / Tenants:   ${tRes.rows[0].count}`);
    console.log(`* Pantallas Smart TV:   ${sRes.rows[0].count}`);
    console.log(`* Artículos catálogo:   ${pRes.rows[0].count}`);
    console.log('=======================================================\n');
  } catch (err) {
    console.error('ERROR al ejecutar la migración en PostgreSQL:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
