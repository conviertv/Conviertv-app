// scripts/run_screens_fusion_migration.js
// Ejecuta la migración para agregar las columnas de fusión a la tabla screens

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Cargar variables de entorno
const envPath = fs.existsSync('.env.local') ? '.env.local' : '.env';
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf-8')
    .split('\n')
    .forEach((line) => {
      const [k, ...v] = line.split('=');
      if (k && v.length) process.env[k.trim()] = v.join('=').trim();
    });
}

if (!process.env.DATABASE_URL) {
  console.error('ERROR: DATABASE_URL no está configurada.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes('sslmode=require') ? { rejectUnauthorized: false } : undefined,
});

async function run() {
  const sqlPath = path.join(__dirname, '../src/lib/db/migration_screens_fusion.sql');
  const sql = fs.readFileSync(sqlPath, 'utf-8');

  console.log('Aplicando migración de columnas fusion en tabla screens...');
  await pool.query(sql);
  console.log('✓ Migración de screens aplicada exitosamente.');

  // Verificar columnas
  const check = await pool.query(
    "SELECT column_name FROM information_schema.columns WHERE table_name = 'screens' AND column_name IN ('fusion_group_id', 'fusion_role', 'fusion_layout', 'assigned_category_id')"
  );
  console.log('Columnas verificadas:', check.rows.map(r => r.column_name));
  await pool.end();
}

run().catch((err) => {
  console.error('Error aplicando migración:', err);
  process.exit(1);
});
