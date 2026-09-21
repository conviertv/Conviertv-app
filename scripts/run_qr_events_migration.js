// scripts/run_qr_events_migration.js
// Aplica la migración que crea la tabla qr_scan_events.
// Uso: node scripts/run_qr_events_migration.js

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Cargar .env.local o .env si DATABASE_URL no está en el entorno
if (!process.env.DATABASE_URL) {
  for (const file of ['.env.local', '.env']) {
    const envPath = path.join(__dirname, '..', file);
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
          const [key, ...rest] = trimmed.split('=');
          const val = rest.join('=').replace(/^["'](.*)['"']$/, '$1').trim();
          if (!process.env[key.trim()]) process.env[key.trim()] = val;
        }
      }
      if (process.env.DATABASE_URL) break;
    }
  }
}

async function run() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('ERROR: DATABASE_URL no encontrada en .env.local ni en las variables de entorno.');
    process.exit(1);
  }

  console.log('--> Conectando a PostgreSQL...');
  const isSsl =
    databaseUrl.includes('sslmode=require') ||
    databaseUrl.includes('amazonaws.com') ||
    databaseUrl.includes('supabase.co');

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: isSsl ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: 10000,
  });

  const client = await pool.connect();
  try {
    const sqlPath = path.join(__dirname, '..', 'src', 'lib', 'db', 'migration_qr_events.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    console.log('--> Aplicando migration_qr_events.sql...');
    await client.query(sql);
    console.log('[OK] Tabla qr_scan_events creada (o ya existía).');
    console.log('[OK] Índice idx_qr_events_tenant_date creado (o ya existía).');
    console.log('\n¡Migración completada!');
  } catch (err) {
    console.error('ERROR al ejecutar la migración:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
