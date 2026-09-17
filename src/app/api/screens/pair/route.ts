export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { pairScreenByCode, getTenantBySlug } from '@/lib/db/queries';
import { queryDb } from '@/lib/db/client';

interface PairRow {
  id: string;
  tenant_id: string;
  screen_name: string;
  pairing_code: string;
  is_paired: boolean;
  display_mode: string;
  orientation: string;
  carousel_interval_seconds: number;
  live_video_url: string | null;
  loop_video_url: string | null;
  live_pip_interval_minutes: number;
  live_pip_duration_seconds: number;
  qr_enabled: boolean;
  ticker_enabled: boolean;
  ticker_text: string;
  last_ping_at: string;
  tenant_slug: string;
  tenant_name: string;
}

// GET /api/screens/pair?code=XXXXX
// Consulta sin auth — la TV usa esto para verificar que el código existe
export async function GET(req: NextRequest) {
  try {
    const code = req.nextUrl.searchParams.get('code');
    if (!code) return NextResponse.json({ error: 'code is required' }, { status: 400 });

    const rows = await queryDb<PairRow>(
      `SELECT s.*, t.slug as tenant_slug, t.business_name as tenant_name
       FROM screens s
       JOIN tenants t ON t.id = s.tenant_id
       WHERE s.pairing_code = $1`,
      [code],
    );

    if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const row = rows[0];
    const screen = {
      id: row.id,
      tenantId: row.tenant_id,
      screenName: row.screen_name,
      pairingCode: row.pairing_code,
      isPaired: row.is_paired,
      displayMode: row.display_mode,
      orientation: row.orientation,
      carouselIntervalSeconds: row.carousel_interval_seconds,
      liveVideoUrl: row.live_video_url,
      loopVideoUrl: row.loop_video_url,
      livePipIntervalMinutes: row.live_pip_interval_minutes,
      livePipDurationSeconds: row.live_pip_duration_seconds,
      qrEnabled: row.qr_enabled,
      tickerEnabled: row.ticker_enabled,
      tickerText: row.ticker_text,
      lastPingAt: row.last_ping_at,
    };
    const tenant = {
      slug: row.tenant_slug,
      businessName: row.tenant_name,
    };

    return NextResponse.json({ screen, tenant });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST /api/screens/pair
// body: { pairingCode: string; slug: string; deviceLabel?: string }
// Requiere cookie de sesión admin activa para el slug
export async function POST(req: NextRequest) {
  try {
    const { pairingCode, slug, deviceLabel } = await req.json();
    if (!pairingCode || !slug) {
      return NextResponse.json({ error: 'pairingCode y slug son requeridos' }, { status: 400 });
    }

    // Verificar sesión admin activa para este slug
    const sessionCookie = req.cookies.get(`ptv_admin_${slug}`);
    if (!sessionCookie || sessionCookie.value !== 'ok') {
      return NextResponse.json({ error: 'No autorizado. Inicia sesión primero.' }, { status: 401 });
    }

    // Obtener tenantId desde el slug
    const tenant = await getTenantBySlug(slug);
    if (!tenant) {
      return NextResponse.json({ error: 'Negocio no encontrado' }, { status: 404 });
    }

    const result = await pairScreenByCode(
      pairingCode.toUpperCase(),
      tenant.id,
      deviceLabel,
    );

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ screen: result.screen }, { status: 200 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
