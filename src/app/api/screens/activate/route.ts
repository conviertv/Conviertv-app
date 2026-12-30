export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { queryDb } from '@/lib/db/client';
import { SCREEN_SELECT_COLS } from '@/lib/db/queries';
import { Screen } from '@/lib/types';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';

// POST /api/screens/activate
// body: { pairingCode: string; slug: string }
// Endpoint público — la TV se activa con el código secreto. No requiere sesión admin.
// El código en sí es la autorización (solo el dueño sabe los códigos).
export async function POST(req: NextRequest) {
  try {
    if (!rateLimit(`activate:${clientIp(req)}`, 15, 10 * 60 * 1000)) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }
    const { pairingCode, slug } = await req.json();
    if (!pairingCode || !slug) {
      return NextResponse.json({ error: 'pairingCode y slug son requeridos' }, { status: 400 });
    }

    const code = (pairingCode as string).toUpperCase().trim();

    // Buscar el screen por código y verificar que pertenece al slug correcto
    const rows = await queryDb<Screen & { tenantSlug: string; maxScreens: number; pairedCount: number }>(
      `SELECT
         s.id, s.tenant_id as "tenantId", s.screen_name as "screenName",
         s.pairing_code as "pairingCode", s.is_paired as "isPaired",
         s.paired_at as "pairedAt", s.device_label as "deviceLabel",
         s.display_mode as "displayMode",
         s.orientation, s.carousel_interval_seconds as "carouselIntervalSeconds",
         s.live_video_url as "liveVideoUrl", s.loop_video_url as "loopVideoUrl",
         s.live_pip_interval_minutes as "livePipIntervalMinutes",
         s.live_pip_duration_seconds as "livePipDurationSeconds",
         s.qr_enabled as "qrEnabled", s.ticker_enabled as "tickerEnabled",
         s.ticker_text as "tickerText", s.last_ping_at as "lastPingAt",
         s.fusion_group_id as "fusionGroupId", s.fusion_role as "fusionRole",
         s.fusion_layout as "fusionLayout", s.assigned_category_id as "assignedCategoryId",
         t.slug as "tenantSlug",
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
       RETURNING ${SCREEN_SELECT_COLS}`,
      [row.id],
    );

    return NextResponse.json({ screen: updated[0] });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
