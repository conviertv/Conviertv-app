import type { Category, Product } from '@/lib/types';

export function isYouTubeUrl(url?: string | null): boolean {
  if (!url) return false;
  return /youtube\.com|youtu\.be/i.test(url);
}

export function toYouTubeEmbed(url?: string | null): string {
  if (!url) return '';
  let videoId = '';
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      videoId = u.pathname.replace(/^\//, '').split('/')[0] ?? '';
    } else if (u.pathname.startsWith('/embed/')) {
      videoId = u.pathname.replace('/embed/', '').split('/')[0] ?? '';
    } else if (u.pathname.startsWith('/shorts/')) {
      videoId = u.pathname.replace('/shorts/', '').split('/')[0] ?? '';
    } else {
      videoId = u.searchParams.get('v') ?? '';
    }
  } catch {
    return url;
  }

  if (!videoId) return url;
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1&rel=0&playsinline=1`;
}

export function formatCurrency(amount: number, currency?: string | null): string {
  const code = (currency || 'MXN').trim().toUpperCase();
  const formatted = Number(amount || 0).toLocaleString('es-MX', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  if (code === 'EUR' || code === '€') return `€${formatted}`;
  if (code === 'USD' || code === 'MXN' || code === '$') return `$${formatted}`;
  return `${code} ${formatted}`;
}

/**
 * Evalúa si una categoría está activa según su configuración de Dayparting.
 * Soporta rangos diurnos (07:00–12:00) y rangos nocturnos que cruzan medianoche (22:00–04:00).
 */
export function isCategoryActiveAt(cat: Category, now: Date): boolean {
  if (cat.isActive === false) return false;
  const start = cat.timeStart?.trim();
  const end = cat.timeEnd?.trim();
  if (!start || !end) return true;

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const current = `${hh}:${mm}`;

  if (start <= end) {
    return current >= start && current <= end;
  }
  // Rango nocturno (ej. 22:00 a 04:00)
  return current >= start || current <= end;
}

export function filterActiveProducts(
  products: Product[],
  categories: Category[],
  now: Date,
  assignedCategoryId?: string | null,
): Product[] {
  const activeCatIds = new Set(
    categories.filter((c) => isCategoryActiveAt(c, now)).map((c) => c.id),
  );

  const available = products.filter((p) => {
    if (!p.isAvailable) return false;
    if (categories.length > 0 && p.categoryId && !activeCatIds.has(p.categoryId)) {
      return false;
    }
    return true;
  });

  if (!assignedCategoryId || assignedCategoryId === '__all__') {
    return available;
  }

  if (assignedCategoryId === '__featured__') {
    const featured = available.filter((p) => p.isFeatured || p.isMonthlyPromo);
    return featured.length > 0 ? featured : available;
  }

  const byCat = available.filter((p) => p.categoryId === assignedCategoryId);
  return byCat.length > 0 ? byCat : available;
}

export interface MenuBoardGroup {
  category: Category;
  items: Product[];
}

export interface MenuBoardData {
  hero: Product | null;
  groups: MenuBoardGroup[];
}

export function buildMenuBoardData(products: Product[], categories: Category[]): MenuBoardData {
  const hero =
    products.find((p) => p.isFeatured && p.imageUrl) ||
    products.find((p) => p.isMonthlyPromo && p.imageUrl) ||
    products.find((p) => Boolean(p.imageUrl)) ||
    products[0] ||
    null;

  const sortedCats = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const groups: MenuBoardGroup[] = [];

  for (const cat of sortedCats) {
    const items = products.filter((p) => p.categoryId === cat.id);
    if (items.length > 0) {
      groups.push({ category: cat, items });
    }
  }

  // Si hay artículos sin categoría coincidente, agrupar en "Catálogo"
  const categorizedIds = new Set(groups.flatMap((g) => g.items.map((i) => i.id)));
  const uncategorized = products.filter((p) => !categorizedIds.has(p.id));
  if (uncategorized.length > 0) {
    groups.push({
      category: {
        id: '__general__',
        tenantId: products[0]?.tenantId ?? '',
        name: 'Catálogo',
        sortOrder: 999,
        isActive: true,
      },
      items: uncategorized,
    });
  }

  return { hero, groups };
}
