const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Leer DATABASE_URL directamente del .env.local
const envPath = path.join(__dirname, '../.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const dbUrlMatch = envContent.match(/^DATABASE_URL=(.+)$/m);
if (!dbUrlMatch) { console.error('DATABASE_URL no encontrada en .env.local'); process.exit(1); }
const DATABASE_URL = dbUrlMatch[1].trim();

const pool = new Pool({ connectionString: DATABASE_URL });
const sql = fs.readFileSync(path.join(__dirname, '../src/lib/db/migration_auth.sql'), 'utf8');

pool.query(sql)
  .then(() => {
    console.log('✅ Migración de autenticación ejecutada exitosamente');
    process.exit(0);
  })
  .catch((e) => {
    console.error('❌ Error en migración:', e.message);
    process.exit(1);
  });
