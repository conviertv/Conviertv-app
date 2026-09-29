const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

// Cargar automáticamente .env.local o .env si no está en process.env
if (!process.env.DATABASE_URL) {
  const envFiles = [".env.local", ".env"];
  for (const file of envFiles) {
    const envPath = path.join(__dirname, "..", file);
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf8");
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
          const [key, ...rest] = trimmed.split("=");
          const val = rest.join("=").replace(/^["'](.*)["']$/, "$1").trim();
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
    console.error("ERROR: DATABASE_URL no encontrada en .env.local ni en las variables de entorno.");
    console.log("Ejemplo: DATABASE_URL=postgresql://postgres:password@localhost:5432/pantalla_tv");
    process.exit(1);
  }

  console.log("--> Conectando a PostgreSQL para aplicar migraciones unificadas...");
  const isSsl = databaseUrl.includes("sslmode=require") || databaseUrl.includes("amazonaws.com") || databaseUrl.includes("supabase.co");
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: isSsl ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: 10000,
  });

  const client = await pool.connect();

  try {
    console.log("--> 1. Aplicando esquema canónico de tablas (schema.sql)...");
    const schemaPath = path.join(__dirname, "..", "src", "lib", "db", "schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await client.query(schemaSql);
    console.log("   [OK] Esquema de tablas verificado y actualizado.");

    console.log("--> 2. Aplicando parches idempotentes de columnas y extensiones...");
    await client.query(`
      -- Columnas de autenticación
      ALTER TABLE tenants ADD COLUMN IF NOT EXISTS admin_pin VARCHAR(6) NOT NULL DEFAULT '000000';

      -- Columnas de emparejamiento
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS paired_at TIMESTAMPTZ;
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS device_label VARCHAR(100);
      ALTER TABLE screens ALTER COLUMN is_paired SET DEFAULT FALSE;

      -- Columnas de fusión multipantalla (Díptico / Tríptico / Cuarteto)
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS fusion_group_id VARCHAR(64);
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS fusion_role VARCHAR(30) DEFAULT 'independent';
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS fusion_layout VARCHAR(30) DEFAULT 'complementary';
      ALTER TABLE screens ADD COLUMN IF NOT EXISTS assigned_category_id VARCHAR(64);

      -- Tabla de analítica de escaneos QR
      CREATE TABLE IF NOT EXISTS qr_scan_events (
        id BIGSERIAL PRIMARY KEY,
        tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_qr_events_tenant_date ON qr_scan_events(tenant_id, scanned_at DESC);
    `);
    console.log("   [OK] Parches de compatibilidad aplicados.");

    // Reporte de conteo de tablas
    const tenantsCount = await client.query("SELECT COUNT(*)::int as count FROM tenants");
    const screensCount = await client.query("SELECT COUNT(*)::int as count FROM screens");
    const productsCount = await client.query("SELECT COUNT(*)::int as count FROM products");

    console.log("\n=======================================================");
    console.log("¡MIGRACIONES APLICADAS EXITOSAMENTE DE FORMA IDEMPOTENTE!");
    console.log(`* Sucursales / Tenants: ${tenantsCount.rows[0].count}`);
    console.log(`* Smart TVs registradas: ${screensCount.rows[0].count}`);
    console.log(`* Platillos en catálogo: ${productsCount.rows[0].count}`);
    console.log("=======================================================\n");
  } catch (err) {
    console.error("ERROR al ejecutar la migración en PostgreSQL:", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
