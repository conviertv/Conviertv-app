import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function GET() {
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

    // 4. Agregar columnas de fusión multipantalla (Díptico / Tríptico)
    await client.query(`
      ALTER TABLE screens
        ADD COLUMN IF NOT EXISTS fusion_group_id VARCHAR(64),
        ADD COLUMN IF NOT EXISTS fusion_role VARCHAR(30) DEFAULT 'independent',
        ADD COLUMN IF NOT EXISTS fusion_layout VARCHAR(30) DEFAULT 'complementary',
        ADD COLUMN IF NOT EXISTS assigned_category_id VARCHAR(64);
    `);

    // 5. Actualizar PIN del tenant demo si existe
    await client.query(`
      UPDATE tenants SET admin_pin = '123456' WHERE slug = 'tacos-el-guero' AND admin_pin = '000000';
    `);

    // Consultar verificación
    const tenantsCheck = await client.query(`SELECT id, slug, admin_pin, max_screens FROM tenants`);
    const screensCheck = await client.query(`SELECT id, screen_name, pairing_code, is_paired, paired_at FROM screens`);

    return NextResponse.json({
      success: true,
      message: "Migración de autenticación y vinculación aplicada correctamente.",
      tenants: tenantsCheck.rows,
      screens: screensCheck.rows,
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

export async function POST() {
  return GET();
}
