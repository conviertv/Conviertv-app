export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { isSuperadmin, hasAdminSession, requireSuperadmin } from '@/lib/api-auth';
import { isValidSlug } from '@/lib/auth';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';
import {
  getAllTenants,
  getTenantBySlug,
  createTenant,
  createScreen,
  createCategory,
  createProduct,
  upsertMobilePromo,
} from '@/lib/db/queries';

import { checkTenantLicense } from '@/lib/license';

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get('slug');
    if (slug) {
      const tenant = await getTenantBySlug(slug, isSuperadmin(req) || hasAdminSession(req, slug));
      if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });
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
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const superadmin = isSuperadmin(req);
    if (!superadmin && !rateLimit(`register:${clientIp(req)}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }
    if (typeof body.slug !== 'string' || !isValidSlug(body.slug)) {
      return NextResponse.json({ error: 'Slug inválido: usa 2-60 caracteres en minúsculas, números o guiones.' }, { status: 400 });
    }
    const day = 24 * 60 * 60 * 1000;
    const adminPin = /^\d{6}$/.test(String(body.adminPin ?? '')) ? String(body.adminPin) : String(crypto.randomInt(100000, 1000000));

    // Validar slug duplicado
    if (body.slug) {
      const existing = await getTenantBySlug(body.slug);
      if (existing) {
        return NextResponse.json({ error: `El slug '${body.slug}' ya está en uso. Elige otro.` }, { status: 400 });
      }
    }

    // 1. Crear tenant
    const tenant = await createTenant({
      licenseKey: (superadmin && body.licenseKey) || `LCN-${new Date().getFullYear()}-${crypto.randomInt(100000, 1000000)}`,
      slug: body.slug,
      businessName: body.businessName,
      logoUrl: body.logoUrl || null,
      ownerEmail: body.ownerEmail,
      phone: body.phone || null,
      currency: body.currency || 'MXN',
      licenseStatus: superadmin ? (body.licenseStatus || 'active') : 'trial',
      trialEndsAt: (superadmin && body.trialEndsAt) || new Date(Date.now() + 14 * day).toISOString(),
      licenseExpiresAt: (superadmin && body.licenseExpiresAt) || new Date(Date.now() + (superadmin ? 365 : 14) * day).toISOString(),
      maxScreens: superadmin ? (body.maxScreens || 3) : 3,
      maxBanners: superadmin ? (body.maxBanners || 10) : 10,
      isPremiumEnabled: true,
      adminPin,
    });

    // 2. Crear las 3 pantallas base con sus códigos únicos
    const slotNames = ['Mostrador', 'Terraza / Bar', 'Comedor / Entrada'];
    for (let i = 0; i < 3; i++) {
      const randomCode = `TV-${crypto.randomInt(100000, 1000000)}`;
      await createScreen({
        tenantId: tenant.id,
        screenName: `Pantalla ${i + 1} - ${slotNames[i]}`,
        pairingCode: randomCode,
        isPaired: false,
        displayMode: 'super',
        orientation: 'landscape',
        carouselIntervalSeconds: 8,
        liveVideoUrl: '',
        loopVideoUrl: '',
        livePipIntervalMinutes: 3,
        livePipDurationSeconds: 15,
        qrEnabled: true,
        tickerEnabled: true,
        tickerText: `¡Bienvenidos a ${tenant.businessName}! Pregunta por nuestras promociones del día.`,
      });
    }

    const withDemoData = Boolean(body.withDemoData);

    if (withDemoData) {
      // 3. Crear una categoría inicial de bienvenida
      const category = await createCategory({
        tenantId: tenant.id,
        name: 'Especialidades',
        sortOrder: 1,
        isActive: true,
      });

      // 4. Crear un producto de muestra para que no esté vacía la pantalla
      await createProduct({
        tenantId: tenant.id,
        categoryId: category.id,
        name: 'Combo Especial de la Casa',
        description: 'Platillo destacado con bebida incluida. ¡Pruébalo hoy!',
        price: 149.00,
        originalPrice: 189.00,
        badge: 'POPULAR',
        imageUrl: '',
        isAvailable: true,
        isFeatured: true,
        isMonthlyPromo: false,
        sortOrder: 1,
      });

      // 5. Configuración inicial del popup móvil demo
      await upsertMobilePromo(tenant.id, {
        popupEnabled: true,
        popupTitle: `¡Bienvenido a ${tenant.businessName}!`,
        popupDescription: 'Escanea, ordena y disfruta nuestras promociones exclusivas.',
        popupButtonText: 'Ver Carta',
      });
    } else {
      // Configuración inicial limpia sin datos demo
      await upsertMobilePromo(tenant.id, {
        popupEnabled: false,
        popupTitle: '',
        popupDescription: '',
        popupButtonText: 'Ver Catálogo',
      });
    }

    return NextResponse.json(tenant, { status: 201 });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
