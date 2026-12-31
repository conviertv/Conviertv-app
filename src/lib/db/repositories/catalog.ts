import { queryDb } from '@/lib/db/client';
import { buildSafeSet, bumpTenantVersion, newId } from '@/lib/db/shared';
import type { Category, Product } from '@/lib/types';

const CATEGORY_SELECT_COLS = `
  id, tenant_id as "tenantId", name, sort_order as "sortOrder",
  time_start as "timeStart", time_end as "timeEnd", is_active as "isActive"`;

const PRODUCT_SELECT_COLS = `
  id, tenant_id as "tenantId", category_id as "categoryId",
  name, description, price::float as price, original_price::float as "originalPrice",
  badge, image_url as "imageUrl", is_available as "isAvailable",
  is_featured as "isFeatured", is_monthly_promo as "isMonthlyPromo",
  views_count as "viewsCount", sort_order as "sortOrder", updated_at as "updatedAt"`;

// ─── Categories ──────────────────────────────────────────────────────────────

export async function getCategoriesByTenant(tenantId: string): Promise<Category[]> {
  return queryDb<Category>(
    `SELECT ${CATEGORY_SELECT_COLS} FROM categories WHERE tenant_id = $1 ORDER BY sort_order ASC`,
    [tenantId],
  );
}

export async function categoryBelongsToTenant(
  categoryId: string,
  tenantId: string,
): Promise<boolean> {
  const rows = await queryDb<{ id: string }>(
    `SELECT id FROM categories WHERE id = $1 AND tenant_id = $2`,
    [categoryId, tenantId],
  );
  return rows.length > 0;
}

export async function createCategory(data: Omit<Category, 'id'>): Promise<Category> {
  const id = newId('cat');
  const rows = await queryDb<Category>(
    `INSERT INTO categories (id, tenant_id, name, sort_order, time_start, time_end, is_active)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING ${CATEGORY_SELECT_COLS}`,
    [
      id,
      data.tenantId,
      data.name,
      data.sortOrder,
      data.timeStart || null,
      data.timeEnd || null,
      data.isActive ?? true,
    ],
  );
  await bumpTenantVersion(data.tenantId);
  return rows[0];
}

const CATEGORY_COL_MAP: Record<string, string> = {
  name: 'name',
  sortOrder: 'sort_order',
  timeStart: 'time_start',
  timeEnd: 'time_end',
  isActive: 'is_active',
};

export async function updateCategory(
  id: string,
  fields: Partial<Category>,
): Promise<Category | null> {
  const { setClauses, values, nextIndex } = buildSafeSet(
    fields as Record<string, unknown>,
    CATEGORY_COL_MAP,
  );
  if (setClauses.length === 0) {
    const rows = await queryDb<Category>(
      `SELECT ${CATEGORY_SELECT_COLS} FROM categories WHERE id = $1`,
      [id],
    );
    return rows[0] ?? null;
  }
  values.push(id);
  const rows = await queryDb<Category>(
    `UPDATE categories SET ${setClauses.join(', ')} WHERE id = $${nextIndex}
     RETURNING ${CATEGORY_SELECT_COLS}`,
    values,
  );
  const updated = rows[0] ?? null;
  if (updated) await bumpTenantVersion(updated.tenantId);
  return updated;
}

export async function deleteCategory(id: string): Promise<Category | null> {
  const rows = await queryDb<Category>(
    `DELETE FROM categories WHERE id = $1 RETURNING ${CATEGORY_SELECT_COLS}`,
    [id],
  );
  const deleted = rows[0] ?? null;
  if (deleted) await bumpTenantVersion(deleted.tenantId);
  return deleted;
}

// ─── Products ────────────────────────────────────────────────────────────────

export async function getProductsByTenant(tenantId: string): Promise<Product[]> {
  return queryDb<Product>(
    `SELECT ${PRODUCT_SELECT_COLS} FROM products WHERE tenant_id = $1 ORDER BY sort_order ASC`,
    [tenantId],
  );
}

export async function getProductById(id: string): Promise<Product | null> {
  const rows = await queryDb<Product>(
    `SELECT ${PRODUCT_SELECT_COLS} FROM products WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function createProduct(
  data: Omit<Product, 'id' | 'updatedAt' | 'viewsCount'>,
): Promise<Product> {
  const id = newId('prd');
  const rows = await queryDb<Product>(
    `INSERT INTO products (
      id, tenant_id, category_id, name, description, price, original_price,
      badge, image_url, is_available, is_featured, is_monthly_promo, sort_order
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
    RETURNING ${PRODUCT_SELECT_COLS}`,
    [
      id,
      data.tenantId,
      data.categoryId,
      data.name,
      data.description,
      data.price,
      data.originalPrice ?? null,
      data.badge ?? null,
      data.imageUrl,
      data.isAvailable,
      data.isFeatured,
      data.isMonthlyPromo,
      data.sortOrder,
    ],
  );
  await bumpTenantVersion(data.tenantId);
  return rows[0];
}

// Excluye explícitamente tenantId y viewsCount
const PRODUCT_COL_MAP: Record<string, string> = {
  categoryId: 'category_id',
  name: 'name',
  description: 'description',
  price: 'price',
  originalPrice: 'original_price',
  badge: 'badge',
  imageUrl: 'image_url',
  isAvailable: 'is_available',
  isFeatured: 'is_featured',
  isMonthlyPromo: 'is_monthly_promo',
  sortOrder: 'sort_order',
};

export async function updateProduct(
  id: string,
  fields: Partial<Product>,
): Promise<Product | null> {
  const { setClauses, values, nextIndex } = buildSafeSet(
    fields as Record<string, unknown>,
    PRODUCT_COL_MAP,
  );
  if (setClauses.length === 0) return getProductById(id);
  values.push(id);
  const rows = await queryDb<Product>(
    `UPDATE products SET ${setClauses.join(', ')}, updated_at = NOW() WHERE id = $${nextIndex}
     RETURNING ${PRODUCT_SELECT_COLS}`,
    values,
  );
  const updated = rows[0] ?? null;
  if (updated) await bumpTenantVersion(updated.tenantId);
  return updated;
}

export async function deleteProduct(id: string): Promise<Product | null> {
  const rows = await queryDb<Product>(
    `DELETE FROM products WHERE id = $1 RETURNING ${PRODUCT_SELECT_COLS}`,
    [id],
  );
  const deleted = rows[0] ?? null;
  if (deleted) await bumpTenantVersion(deleted.tenantId);
  return deleted;
}

export async function incrementProductViews(id: string): Promise<void> {
  await queryDb(`UPDATE products SET views_count = views_count + 1 WHERE id = $1`, [id]);
}
