import { Pool, type PoolClient } from 'pg';

let pool: Pool | null = null;

export function getDbPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return null;
  }

  if (!pool) {
    const isSsl =
      connectionString.includes('sslmode=require') ||
      connectionString.includes('amazonaws.com') ||
      connectionString.includes('supabase.co') ||
      connectionString.includes('supabase.com') ||
      connectionString.includes('neon.tech');

    // Quitar sslmode de la URL para que pg-connection-string no sobrescriba ssl.rejectUnauthorized
    let cleanConnectionString = connectionString;
    if (isSsl) {
      try {
        const parsed = new URL(connectionString);
        parsed.searchParams.delete('sslmode');
        cleanConnectionString = parsed.toString();
      } catch {
        cleanConnectionString = connectionString;
      }
    }

    // En entornos serverless (Vercel) mantener pool compacto para no saturar Supavisor
    const maxConnections = process.env.VERCEL ? 3 : 5;

    pool = new Pool({
      connectionString: cleanConnectionString,
      ssl: isSsl ? { rejectUnauthorized: false } : undefined,
      max: maxConnections,
      idleTimeoutMillis: 15000,
      connectionTimeoutMillis: 8000,
    });
  }

  return pool;
}

export async function queryDb<T = Record<string, unknown>>(
  text: string,
  params?: unknown[],
): Promise<T[]> {
  const p = getDbPool();
  if (!p) {
    throw new Error('DATABASE_URL no está configurada en las variables de entorno');
  }
  const res = await p.query(text, params);
  return res.rows as T[];
}

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const p = getDbPool();
  if (!p) {
    throw new Error('DATABASE_URL no está configurada en las variables de entorno');
  }
  const client = await p.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
