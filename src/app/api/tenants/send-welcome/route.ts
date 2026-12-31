export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireSuperadmin } from '@/lib/api-auth';
import { getScreensByTenant, getTenantById } from '@/lib/db/queries';
import { isMailerConfigured, sendWelcomeEmail } from '@/lib/mailer';

// POST /api/tenants/send-welcome — exclusivo de Superadmin (reenvío manual de accesos)
export async function POST(req: NextRequest) {
  try {
    const denied = requireSuperadmin(req);
    if (denied) return denied;

    if (!isMailerConfigured()) {
      return NextResponse.json(
        { error: 'Google SMTP no está configurado (define SMTP_USER y SMTP_PASS).' },
        { status: 503 },
      );
    }

    const body = await req.json();
    const tenantId = typeof body?.tenantId === 'string' ? body.tenantId : '';
    const adminPinOverride =
      typeof body?.adminPin === 'string' && /^\d{6}$/.test(body.adminPin)
        ? body.adminPin
        : '******';

    if (!tenantId) {
      return NextResponse.json({ error: 'tenantId es requerido' }, { status: 400 });
    }

    const tenant = await getTenantById(tenantId);
    if (!tenant) {
      return NextResponse.json({ error: 'Cuenta no encontrada' }, { status: 404 });
    }

    const screens = await getScreensByTenant(tenantId);
    const firstScreen = screens[0] ?? null;
    const origin = (process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin).replace(/\/$/, '');

    await sendWelcomeEmail({
      businessName: tenant.businessName,
      ownerEmail: tenant.ownerEmail,
      adminUrl: `${origin}/admin/${tenant.slug}`,
      menuUrl: `${origin}/m/${tenant.slug}`,
      tvUrl: `${origin}/tv/${tenant.slug}`,
      adminPin: adminPinOverride,
      pairingCode: firstScreen?.pairingCode ?? null,
      screenName: firstScreen?.screenName ?? null,
      licenseStatus: tenant.licenseStatus,
      trialEndsAt: tenant.trialEndsAt,
    });

    return NextResponse.json({ success: true, sentTo: tenant.ownerEmail });
  } catch (err: unknown) {
    console.error('[API /tenants/send-welcome]', err);
    return NextResponse.json({ error: 'Error al enviar el correo vía Google SMTP' }, { status: 500 });
  }
}
