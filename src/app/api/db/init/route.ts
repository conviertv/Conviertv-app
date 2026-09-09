import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getDbPool } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function GET() {
  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json(
      {
        success: false,
        message: "DATABASE_URL no está configurada en las variables de entorno de Coolify.",
      },
      { status: 400 }
    );
  }

  const client = await pool.connect();
  try {
    const schemaPath = path.join(process.cwd(), "src", "lib", "db", "schema.sql");
    const seedPath = path.join(process.cwd(), "src", "lib", "db", "seed.sql");

    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await client.query(schemaSql);

    const seedSql = fs.readFileSync(seedPath, "utf8");
    await client.query(seedSql);

    const tenants = await client.query("SELECT COUNT(*) FROM tenants");
    const screens = await client.query("SELECT COUNT(*) FROM screens");
    const products = await client.query("SELECT COUNT(*) FROM products");

    return NextResponse.json({
      success: true,
      message: "Base de datos inicializada y migrada exitosamente en Coolify PostgreSQL.",
      tables: {
        tenants: parseInt(tenants.rows[0].count),
        screens: parseInt(screens.rows[0].count),
        products: parseInt(products.rows[0].count),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Error al ejecutar las migraciones",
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
