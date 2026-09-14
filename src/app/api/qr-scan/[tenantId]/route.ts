export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { queryDb } from '@/lib/db/client';

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  try {
    const { tenantId } = await params;
    await queryDb(
      `UPDATE tenants SET total_qr_scans = total_qr_scans + 1 WHERE id = $1`,
      [tenantId],
    );
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
