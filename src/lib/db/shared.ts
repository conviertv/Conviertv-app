import crypto from 'crypto';
import { queryDb } from '@/lib/db/client';
import { notifyTenantContentChanged } from '@/lib/realtime';

/** Genera un identificador seguro único compatible con VARCHAR(64). */
export function newId(prefix = 'id'): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

/**
 * Construye cláusulas SET seguras para consultas PATCH.
 * Ignora explícitamente cualquier campo que no esté en `colMap` o esté en `forbidden`.
 */
export function buildSafeSet(
  fields: Record<string, unknown>,
  colMap: Record<string, string>,
  forbidden: ReadonlySet<string> = new Set(['id', 'tenantId', 'createdAt']),
): { setClauses: string[]; values: unknown[]; nextIndex: number } {
  const setClauses: string[] = [];
  const values: unknown[] = [];
  let idx = 1;
  for (const [camel, snake] of Object.entries(colMap)) {
    if (forbidden.has(camel)) continue;
    if (camel in fields && fields[camel] !== undefined) {
      setClauses.push(`${snake} = $${idx++}`);
      values.push(fields[camel]);
    }
  }
  return { setClauses, values, nextIndex: idx };
}

/**
 * Incrementa `content_version` del tenant, invalida el caché del menú móvil SSR
 * y dispara un evento Broadcast ligero a las Smart TVs conectadas (<1s).
 */
export async function bumpTenantVersion(tenantId: string): Promise<void> {
  try {
    const rows = await queryDb<{ slug: string; contentVersion: string | number }>(
      `UPDATE tenants
       SET content_version = COALESCE(content_version, 1) + 1
       WHERE id = $1
       RETURNING slug, content_version as "contentVersion"`,
      [tenantId],
    );
    const row = rows[0];
    if (row) {
      await notifyTenantContentChanged(row.slug, Number(row.contentVersion));
    }
  } catch (err) {
    console.warn('[bumpTenantVersion] Error al incrementar versión:', tenantId, err);
  }
}
