import { queryDb, withTransaction } from '@/lib/db/client';

export interface DailyQrCount {
  date: string; // 'YYYY-MM-DD'
  count: number;
}

/** Incrementa el contador acumulado y registra el evento diario de forma atómica. */
export async function recordQrScanAtomic(tenantId: string): Promise<boolean> {
  return withTransaction(async (client) => {
    const updated = await client.query<{ id: string }>(
      `UPDATE tenants SET total_qr_scans = COALESCE(total_qr_scans, 0) + 1 WHERE id = $1 RETURNING id`,
      [tenantId],
    );
    if (updated.rowCount === 0) return false;
    await client.query(
      `INSERT INTO qr_scan_events (tenant_id, scanned_at) VALUES ($1, NOW())`,
      [tenantId],
    );
    return true;
  });
}

export async function getDailyQrScans(
  tenantId: string,
  days = 30,
): Promise<DailyQrCount[]> {
  return queryDb<DailyQrCount>(
    `SELECT
       TO_CHAR(scanned_at AT TIME ZONE 'America/Mexico_City', 'YYYY-MM-DD') AS date,
       COUNT(*)::int AS count
     FROM qr_scan_events
     WHERE tenant_id = $1
       AND scanned_at >= NOW() - ($2 || ' days')::INTERVAL
     GROUP BY date
     ORDER BY date ASC`,
    [tenantId, days],
  );
}
