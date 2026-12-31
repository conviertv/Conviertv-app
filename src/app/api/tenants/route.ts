export const dynamic = 'force-dynamic';

import crypto from 'crypto';
import { after, NextRequest, NextResponse } from 'next/server';
import {
  hasAdminSession,
  isSuperadmin,
  requireSuperadmin,
} from '@/lib/api-auth';
import { ADMIN_SESSION_MAX_AGE, createSessionToken } from '@/lib/auth';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';
import {
  createTenantWithDefaults,
  getAllTenants,
  getTenantBySlug,
  toPublicTenant,
} from '@/lib/db/queries';
import { checkTenantLicense } from '@/lib/license';
import { createTenantSchema, formatZodError } from '@/lib/validation';
import { isMailerConfigured, sendWelcomeEmail } from '@/lib/mailer';

function isHttps(req: NextRequest): boolean {
  return req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl.protocol === 'https:';
}

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get('slug')?.trim().toLowerCase();
    if (slug) {
      const tenant = await getTenantBySlug(slug);
      if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });

      const privileged = isSuperadmin(req) || hasAdminSession(req, slug);
      if (!privileged) {
        return NextResponse.json(toPublicTenant(tenant));
      }
      const lic = checkTenantLicense(tenant);
      return NextResponse.json({
        ...tenant,
        isLicenseExpired: lic.isExpired,
      });
    }

    const denied = requireSuperadmin(req);
    if (denied) return denied;

    const tenants = await getAllTenants();
    const enriched = tenants.map((t) => ({
      ...t,
      isLicenseExpired: checkTenantLicense(t).isExpired,
    }));
    return NextResponse.json(enriched);
  } catch (err: unknown) {
    console.error('[API GET /tenants]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const superadmin = isSuperadmin(req);
    if (!superadmin && !(await rateLimit(`register:${clientIp(req)}`, 5, 60 * 60 * 1000))) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }

    const raw = await req.json();
    const parsed = createTenantSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const data = parsed.data;
    const existing = await getTenantBySlug(data.slug);
    if (existing) {
      return NextResponse.json(
        { error: `El enlace '${data.slug}' ya está en uso. Elige otro.` },
        { status: 409 },
      );
    }

    const dayMs = 24 * 60 * 60 * 1000;
    const adminPinPlain = data.adminPin ?? String(crypto.randomInt(100000, 1000000));
    const licenseStatus = superadmin ? (data.licenseStatus ?? 'active') : 'trial';
    const trialEndsAt =
      (superadmin && data.trialEndsAt) || new Date(Date.now() + 14 * dayMs).toISOString();
    const licenseExpiresAt =
      (superadmin && data.licenseExpiresAt) ||
      new Date(Date.now() + (superadmin ? 365 : 14) * dayMs).toISOString();

    const { tenant, firstScreen } = await createTenantWithDefaults({
      licenseKey:
        (superadmin && data.licenseKey) ||
        `LCN-${new Date().getFullYear()}-${crypto.randomInt(100000, 1000000)}`,
      slug: data.slug,
      businessName: data.businessName,
      logoUrl: data.logoUrl ?? null,
      ownerEmail: data.ownerEmail,
      phone: data.phone ?? null,
      currency: data.currency ?? 'MXN',
      licenseStatus,
      trialEndsAt,
      licenseExpiresAt,
      maxScreens: superadmin ? (data.maxScreens ?? 3) : 3,
      maxBanners: superadmin ? (data.maxBanners ?? 10) : 10,
      adminPinPlain,
      withDemoData: Boolean(data.withDemoData),
    });

    // Enviar correo de bienvenida de forma asíncrona si Google SMTP está configurado
    if (isMailerConfigured()) {
      const origin = (process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin).replace(/\/$/, '');
      after(async () => {
        try {
          await sendWelcomeEmail({
            businessName: tenant.businessName,
            ownerEmail: tenant.ownerEmail,
            adminUrl: `${origin}/admin/${tenant.slug}`,
            menuUrl: `${origin}/m/${tenant.slug}`,
            tvUrl: `${origin}/tv/${tenant.slug}`,
            adminPin: adminPinPlain,
            pairingCode: firstScreen.pairingCode || null,
            screenName: firstScreen.screenName || null,
            licenseStatus: tenant.licenseStatus,
            trialEndsAt: tenant.trialEndsAt,
          });
        } catch (mailErr) {
          console.error('[POST /tenants] Error enviando correo de bienvenida:', mailErr);
        }
      });
    }

    const res = NextResponse.json(
      {
        ...tenant,
        adminPin: adminPinPlain, // Devuelto una sola vez al crear la cuenta
        firstScreenCode: firstScreen.pairingCode,
        firstScreenName: firstScreen.screenName,
        emailQueued: isMailerConfigured(),
      },
      { status: 201 },
    );

    // Si fue auto-registro desde la landing, iniciar sesión automáticamente (sin doble login)
    if (!superadmin) {
      const token = createSessionToken({ role: 'admin', slug: tenant.slug });
      res.cookies.set(`ptv_admin_${tenant.slug}`, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isHttps(req),
        path: '/',
        maxAge: ADMIN_SESSION_MAX_AGE,
      });
    }

    return res;
  } catch (err: unknown) {
    console.error('[API POST /tenants]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
