import type { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import {
  getCategoriesByTenant,
  getMobilePromo,
  getProductsByTenant,
  getTenantBySlug,
  toPublicTenant,
} from '@/lib/db/queries';
import { checkTenantLicense } from '@/lib/license';
import { tenantCacheTag } from '@/lib/realtime';
import { MobileCatalogClient } from '@/features/mobile-menu/MobileCatalogClient';

async function fetchMobileCatalogUncached(slug: string) {
  const tenant = await getTenantBySlug(slug);
  if (!tenant) return null;

  const lic = checkTenantLicense(tenant);
  const publicTenant = toPublicTenant(tenant);

  if (lic.isExpired || lic.isPaused) {
    return {
      tenant: publicTenant,
      locked: true as const,
      lockReason: (lic.isPaused ? 'paused' : 'expired') as 'paused' | 'expired',
      categories: [],
      products: [],
      mobilePromo: null,
    };
  }

  const [categories, products, mobilePromo] = await Promise.all([
    getCategoriesByTenant(tenant.id),
    getProductsByTenant(tenant.id),
    getMobilePromo(tenant.id),
  ]);

  return {
    tenant: publicTenant,
    locked: false as const,
    categories,
    products,
    mobilePromo,
  };
}

function getCachedMobileCatalog(slug: string) {
  return unstable_cache(
    () => fetchMobileCatalogUncached(slug),
    ['mobile-catalog', slug],
    {
      tags: [tenantCacheTag(slug)],
      revalidate: 300,
    },
  )();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCachedMobileCatalog(slug.toLowerCase()).catch(() => null);

  if (!data) {
    return {
      title: 'Catálogo no encontrado — ConvierTV',
    };
  }

  const title = `${data.tenant.businessName} — Catálogo Digital`;
  const description = `Explora el catálogo, promociones y novedades de ${data.tenant.businessName}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      ...(data.tenant.logoUrl ? { images: [{ url: data.tenant.logoUrl }] } : {}),
    },
  };
}

export default async function MobileMenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getCachedMobileCatalog(slug.toLowerCase()).catch(() => null);

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl p-8 text-center shadow-sm space-y-3">
          <p className="text-3xl font-black text-blue-600">404</p>
          <h1 className="text-lg font-bold">Catálogo no encontrado</h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Verifica que el enlace o código QR corresponda a una cuenta activa.
          </p>
        </div>
      </div>
    );
  }

  if (data.locked) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl p-8 text-center shadow-sm space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            {data.tenant.businessName}
          </p>
          <h1 className="text-lg font-bold">Catálogo temporalmente no disponible</h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
            Este catálogo digital está en mantenimiento o pausa temporal. Vuelve a intentarlo más tarde.
          </p>
        </div>
      </div>
    );
  }

  return (
    <MobileCatalogClient
      tenant={data.tenant}
      categories={data.categories}
      products={data.products}
      mobilePromo={data.mobilePromo}
    />
  );
}
