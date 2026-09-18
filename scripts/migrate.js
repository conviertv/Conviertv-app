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

  console.log("--> Conectando a PostgreSQL para aplicar migraciones en Coolify...");
  const isSsl = databaseUrl.includes("sslmode=require") || databaseUrl.includes("amazonaws.com") || databaseUrl.includes("supabase.co");
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: isSsl ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: 10000,
  });

  const client = await pool.connect();

  try {
    console.log("--> 1. Aplicando esquema de tablas (schema.sql)...");
    const schemaPath = path.join(__dirname, "..", "src", "lib", "db", "schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await client.query(schemaSql);
    console.log("   [OK] Esquema de tablas creado o actualizado.");

    console.log("--> 2. Insertando datos semilla (seed.sql)...");
    const seedPath = path.join(__dirname, "..", "src", "lib", "db", "seed.sql");
    const seedSql = fs.readFileSync(seedPath, "utf8");
    await client.query(seedSql);
    console.log("   [OK] Datos iniciales de demostración insertados con éxito.");

    // Reporte de conteo de tablas
    const tenantsCount = await client.query("SELECT COUNT(*) FROM tenants");
    const screensCount = await client.query("SELECT COUNT(*) FROM screens");
    const productsCount = await client.query("SELECT COUNT(*) FROM products");

    console.log("\n=======================================================");
    console.log("¡MIGRACIÓN Y SEMILLA COMPLETADAS EXITOSAMENTE EN POSTGRESQL!");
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
