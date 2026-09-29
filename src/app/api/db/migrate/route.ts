import { NextRequest, NextResponse } from "next/server";
import { getDbPool } from "@/lib/db/client";

export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const secretParam = req.nextUrl.searchParams.get("secret");
  const headerSecret = req.headers.get("x-db-secret");
  const internalSecret = process.env.DB_INTERNAL_SECRET;

  if (!internalSecret) return false;
  return secretParam === internalSecret || headerSecret === internalSecret;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Acceso no autorizado. Este endpoint está protegido." },
      { status: 403 }
    );
  }

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json(
      {
        success: false,
        message: "DATABASE_URL no está configurada en las variables de entorno.",
      },
      { status: 400 }
    );
  }

  const client = await pool.connect();
  try {
    // 1. Agregar PIN de administrador a los tenants
    await client.query(`
      ALTER TABLE tenants
        ADD COLUMN IF NOT EXISTS admin_pin VARCHAR(6) NOT NULL DEFAULT '000000';
    `);

    // 2. Agregar columnas de emparejamiento a screens
    await client.query(`
      ALTER TABLE screens
        ADD COLUMN IF NOT EXISTS paired_at TIMESTAMPTZ,
        ADD COLUMN IF NOT EXISTS device_label VARCHAR(100);
    `);

    // 3. Cambiar default de is_paired a FALSE
    await client.query(`
      ALTER TABLE screens ALTER COLUMN is_paired SET DEFAULT FALSE;
    `);

    // 4. Agregar columnas de fusión multipantalla (Díptico / Tríptico / Cuarteto)
    await client.query(`
      ALTER TABLE screens
        ADD COLUMN IF NOT EXISTS fusion_group_id VARCHAR(64),
        ADD COLUMN IF NOT EXISTS fusion_role VARCHAR(30) DEFAULT 'independent',
        ADD COLUMN IF NOT EXISTS fusion_layout VARCHAR(30) DEFAULT 'complementary',
        ADD COLUMN IF NOT EXISTS assigned_category_id VARCHAR(64);
    `);

    // 5. Crear tabla qr_scan_events si no existe
    await client.query(`
      CREATE TABLE IF NOT EXISTS qr_scan_events (
        id BIGSERIAL PRIMARY KEY,
        tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_qr_events_tenant_date
        ON qr_scan_events (tenant_id, scanned_at DESC);
    `);

    // Consultar verificación sin exponer datos sensibles (solo conteos)
    const tenantsCheck = await client.query(`SELECT COUNT(*)::int as count FROM tenants`);
    const screensCheck = await client.query(`SELECT COUNT(*)::int as count FROM screens`);

    return NextResponse.json({
      success: true,
      message: "Migración aplicada correctamente.",
      counts: {
        tenants: tenantsCheck.rows[0]?.count ?? 0,
        screens: screensCheck.rows[0]?.count ?? 0,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Error al ejecutar la migración",
      },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
