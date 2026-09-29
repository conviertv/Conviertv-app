import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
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
        message: "DATABASE_URL no está configurada.",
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
      message: "Base de datos inicializada exitosamente.",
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
        error: error.message || "Error al ejecutar inicialización",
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
