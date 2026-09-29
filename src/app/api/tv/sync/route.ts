import { NextRequest, NextResponse } from 'next/server';
import {
  getTenantBySlug,
  getScreensByTenant,
  getProductsByTenant,
  getCategoriesByTenant,
  getBannersByTenant,
} from '@/lib/db/queries';
import { queryDb } from '@/lib/db/client';
import { Screen } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get('slug');
    const screenId = searchParams.get('screenId');

    if (!slug) {
      return NextResponse.json({ error: 'El parámetro slug es requerido' }, { status: 400 });
    }

    // 1. Obtener tenant por slug
    const tenant = await getTenantBySlug(slug);
    if (!tenant) {
      return NextResponse.json(
        { error: `No se encontró el negocio con slug "${slug}"` },
        { status: 404 }
      );
    }

    // 2. Consultas concurrentes a la base de datos
    const [screens, products, categories, banners] = await Promise.all([
      getScreensByTenant(tenant.id),
      getProductsByTenant(tenant.id),
      getCategoriesByTenant(tenant.id),
      getBannersByTenant(tenant.id),
    ]);

    // 3. Ping de telemetría si screenId está especificado y no es vista previa
    if (screenId && screenId !== 'preview') {
      queryDb('UPDATE screens SET last_ping_at = NOW() WHERE id = $1 AND tenant_id = $2', [
        screenId,
        tenant.id,
      ]).catch(() => {
        // Telemetría no bloqueante
      });
    }

    // 4. Estructurar grupos de fusión (Videowall)
    const fusionGroups: Record<string, Screen[]> = {};
    for (const sc of screens) {
      if (sc.fusionGroupId) {
        if (!fusionGroups[sc.fusionGroupId]) {
          fusionGroups[sc.fusionGroupId] = [];
        }
        fusionGroups[sc.fusionGroupId].push(sc);
      }
    }

    // 5. Sanitizar tenant eliminando cualquier posible adminPin
    const { adminPin: _, ...sanitizedTenant } = tenant as any;

    return NextResponse.json(
      {
        tenant: sanitizedTenant,
        screens,
        products,
        categories,
        banners,
        fusionGroups,
        serverTime: new Date().toISOString(),
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0',
        },
      }
    );
  } catch (error) {
    console.error('Error en /api/tv/sync:', error);
    return NextResponse.json(
      { error: 'Error interno al sincronizar pantalla TV' },
      { status: 500 }
    );
  }
}
