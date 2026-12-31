export const dynamic = 'force-dynamic';

import { after, NextRequest, NextResponse } from 'next/server';
import {
  getBannersByTenant,
  getCategoriesByTenant,
  getProductsByTenant,
  getScreensByTenant,
  getTenantBySlug,
  toPublicScreen,
  toPublicTenant,
  touchScreenPingThrottled,
} from '@/lib/db/queries';
import { checkTenantLicense } from '@/lib/license';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const slug = searchParams.get('slug')?.trim().toLowerCase();
    const screenId = searchParams.get('screenId')?.trim() || null;

    if (!slug) {
      return NextResponse.json({ error: 'El parámetro slug es requerido' }, { status: 400 });
    }

    const tenant = await getTenantBySlug(slug);
    if (!tenant) {
      return NextResponse.json({ error: `No se encontró la cuenta "${slug}"` }, { status: 404 });
    }

    // Ping de telemetría con throttle (cada 3 min) garantizado vía Next.js 16 `after()`
    if (screenId && screenId !== 'preview') {
      after(async () => {
        try {
          await touchScreenPingThrottled(screenId, tenant.id);
        } catch {
          // Telemetría no bloqueante
        }
      });
    }

    const lic = checkTenantLicense(tenant);
    const publicTenant = toPublicTenant(tenant);
    const versionTag = `"v-${publicTenant.contentVersion}-${lic.status}"`;

    // Ahorro masivo de egress (99%): responder 304 Not Modified si la TV ya tiene esta versión
    const ifNoneMatch = req.headers.get('if-none-match');
    if (ifNoneMatch && ifNoneMatch === versionTag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: versionTag,
          'Cache-Control': 'private, no-cache',
        },
      });
    }

    // Si la licencia está vencida o pausada, devolver payload mínimo bloqueado (no servir catálogo)
    if (lic.isExpired || lic.isPaused) {
      return NextResponse.json(
        {
          locked: true,
          lockReason: lic.isPaused ? 'paused' : 'expired',
          tenant: publicTenant,
          screens: [],
          products: [],
          categories: [],
          banners: [],
          contentVersion: publicTenant.contentVersion,
        },
        {
          headers: {
            ETag: versionTag,
            'Cache-Control': 'private, no-cache',
          },
        },
      );
    }

    const [screens, products, categories, banners] = await Promise.all([
      getScreensByTenant(tenant.id),
      getProductsByTenant(tenant.id),
      getCategoriesByTenant(tenant.id),
      getBannersByTenant(tenant.id),
    ]);

    // Sanitizar screens (NUNCA exponer pairingCode públicamente) y filtrar solo banners activos
    const publicScreens = screens.map(toPublicScreen);
    const activeBanners = banners.filter((b) => b.isActive);

    return NextResponse.json(
      {
        locked: false,
        tenant: publicTenant,
        screens: publicScreens,
        products,
        categories,
        banners: activeBanners,
        contentVersion: publicTenant.contentVersion,
      },
      {
        headers: {
          ETag: versionTag,
          'Cache-Control': 'private, no-cache',
        },
      },
    );
  } catch (error) {
    console.error('Error en /api/tv/sync:', error);
    return NextResponse.json(
      { error: 'Error interno al sincronizar pantalla TV' },
      { status: 500 },
    );
  }
}
