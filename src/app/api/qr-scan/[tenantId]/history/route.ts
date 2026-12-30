export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import { getDailyQrScans } from '@/lib/db/queries';

// GET /api/qr-scan/[tenantId]/history?days=30
// Devuelve un array de { date: 'YYYY-MM-DD', count: number }
// con los últimos N días que tuvieron al menos un escaneo.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  try {
    const { tenantId } = await params;
    const denied = await requireTenantAccess(req, tenantId);
    if (denied) return denied;
    const days = Math.min(
      90,
      Math.max(7, parseInt(req.nextUrl.searchParams.get('days') ?? '30', 10) || 30),
    );
    const rows = await getDailyQrScans(tenantId, days);
    return NextResponse.json(rows);
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
