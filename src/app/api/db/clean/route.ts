import { NextResponse } from "next/server";
import { queryDb, getDbPool } from "@/lib/db/client";

export const dynamic = "force-dynamic";

/**
 * Elimina todos los registros de prueba y datos de demostración en cascada.
 * Deja las tablas de la base de datos completamente limpias y listas para uso real.
 */
export async function POST() {
  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json(
      { success: false, error: "DATABASE_URL no configurada." },
      { status: 400 }
    );
  }

  try {
    // 1. Eliminar eventos de QR
    try {
      await queryDb("TRUNCATE TABLE qr_scan_events CASCADE");
    } catch {
      // Ignorar si la tabla no existe aún
    }

    // 2. Truncar tablas hijas y padres en orden seguro
    await queryDb(`
      TRUNCATE TABLE 
        mobile_promo_configs,
        promo_banners,
        products,
        categories,
        screens,
        tenants
      CASCADE;
    `);

    return NextResponse.json({
      success: true,
      message: "Base de datos limpiada exitosamente. No queda ningún dato demo.",
    });
  } catch (error: any) {
    console.error("Error al limpiar base de datos:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Error al limpiar la base de datos" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return POST();
}
