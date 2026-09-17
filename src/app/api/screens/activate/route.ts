export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { queryDb } from '@/lib/db/client';
import { Screen } from '@/lib/types';

const SCREEN_COLS = `
  id, tenant_id as "tenantId", screen_name as "screenName",
  pairing_code as "pairingCode", is_paired as "isPaired",
  paired_at as "pairedAt", device_label as "deviceLabel",
  display_mode as "displayMode",
  orientation, carousel_interval_seconds as "carouselIntervalSeconds",
  live_video_url as "liveVideoUrl", loop_video_url as "loopVideoUrl",
  live_pip_interval_minutes as "livePipIntervalMinutes",
  live_pip_duration_seconds as "livePipDurationSeconds",
  qr_enabled as "qrEnabled", ticker_enabled as "tickerEnabled",
  ticker_text as "tickerText", last_ping_at as "lastPingAt"
FROM screens`;

// POST /api/screens/activate
// body: { pairingCode: string; slug: string }
// Endpoint público — la TV se activa con el código secreto. No requiere sesión admin.
// El código en sí es la autorización (solo el dueño sabe los códigos).
export async function POST(req: NextRequest) {
  try {
    const { pairingCode, slug } = await req.json();
    if (!pairingCode || !slug) {
      return NextResponse.json({ error: 'pairingCode y slug son requeridos' }, { status: 400 });
    }

    const code = (pairingCode as string).toUpperCase().trim();

    // Buscar el screen por código y verificar que pertenece al slug correcto
    const rows = await queryDb<Screen & { tenantSlug: string; maxScreens: number; pairedCount: number }>(
      `SELECT s.${SCREEN_COLS.replace('FROM screens', '')}, t.slug as "tenantSlug",
              t.max_screens as "maxScreens",
              (SELECT COUNT(*) FROM screens s2 WHERE s2.tenant_id = t.id AND s2.is_paired = true)::int as "pairedCount"
       FROM screens s
       JOIN tenants t ON t.id = s.tenant_id
       WHERE s.pairing_code = $1 AND t.slug = $2`,
      [code, slug],
    );

    const row = rows[0] as (Screen & { tenantSlug: string; maxScreens: number; pairedCount: number }) | undefined;

    if (!row) {
      return NextResponse.json({ error: 'Código inválido. Verifica que el código y el negocio sean correctos.' }, { status: 404 });
    }

    if (row.isPaired) {
      return NextResponse.json({ error: 'Esta pantalla ya está en uso en otro dispositivo. Pide a tu administrador que la desempareje primero.' }, { status: 409 });
    }

    // Verificar límite de pantallas
    if (row.pairedCount >= row.maxScreens) {
      return NextResponse.json({
        error: `Límite de ${row.maxScreens} pantalla(s) alcanzado. Contacta soporte para ampliar tu plan.`,
      }, { status: 403 });
    }

    // Marcar como emparejada
    const updated = await queryDb<Screen>(
      `UPDATE screens
       SET is_paired = true, paired_at = NOW(), device_label = screen_name
       WHERE id = $1
       RETURNING ${SCREEN_COLS}`,
      [row.id],
    );

    return NextResponse.json({ screen: updated[0] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
