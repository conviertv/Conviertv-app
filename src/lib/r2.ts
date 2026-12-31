/**
 * r2.ts — Integración con Cloudflare R2 (compatible S3, $0 egress ilimitado)
 *
 * Variables de entorno requeridas:
 *   R2_ACCOUNT_ID        — Account ID de Cloudflare
 *   R2_ACCESS_KEY_ID     — Access Key ID del token de R2
 *   R2_SECRET_ACCESS_KEY — Secret Access Key del token de R2
 *   R2_BUCKET_NAME       — Nombre del bucket (ej: "conviertv-media")
 *   R2_PUBLIC_URL        — URL pública del bucket (ej: "https://pub-xxxx.r2.dev" o tu subdominio CDN)
 */

import { S3Client, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command, DeleteObjectsCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

let s3Client: S3Client | null = null;

function getR2Env() {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucketName = process.env.R2_BUCKET_NAME?.trim();
  const publicUrl = process.env.R2_PUBLIC_URL?.trim().replace(/\/$/, '');

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !publicUrl) {
    throw new Error(
      'Cloudflare R2 no está configurado. Define R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME y R2_PUBLIC_URL.'
    );
  }

  return { accountId, accessKeyId, secretAccessKey, bucketName, publicUrl };
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET_NAME &&
    process.env.R2_PUBLIC_URL
  );
}

function getClient(): { client: S3Client; bucketName: string; publicUrl: string } {
  const env = getR2Env();
  if (!s3Client) {
    s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${env.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.accessKeyId,
        secretAccessKey: env.secretAccessKey,
      },
    });
  }
  return { client: s3Client, bucketName: env.bucketName, publicUrl: env.publicUrl };
}

export interface PresignedUploadResult {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  expiresIn: number;
}

/**
 * Genera una URL firmada PUT para que el navegador suba directo a Cloudflare R2
 * sin pasar por el límite de 4.5 MB de Vercel Serverless.
 */
export async function createPresignedUploadUrl(opts: {
  key: string;
  contentType: string;
  contentLength: number;
  expiresIn?: number;
}): Promise<PresignedUploadResult> {
  const { client, bucketName, publicUrl } = getClient();
  const expiresIn = opts.expiresIn ?? 300; // 5 min

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: opts.key,
    ContentType: opts.contentType,
    ContentLength: opts.contentLength,
    CacheControl: 'public, max-age=31536000, immutable',
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn });
  return {
    uploadUrl,
    publicUrl: `${publicUrl}/${opts.key}`,
    key: opts.key,
    expiresIn,
  };
}

/** Sube un Buffer directamente desde servidor a R2 (usado para compatibilidad en archivos pequeños). */
export async function uploadBufferToR2(opts: {
  key: string;
  buffer: Buffer;
  contentType: string;
}): Promise<{ publicUrl: string; key: string }> {
  const { client, bucketName, publicUrl } = getClient();
  await client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: opts.key,
      Body: opts.buffer,
      ContentType: opts.contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    }),
  );
  return {
    publicUrl: `${publicUrl}/${opts.key}`,
    key: opts.key,
  };
}

/** Extrae el key interno de R2 si la URL pertenece al bucket configurado. */
export function extractR2Key(url: string | null | undefined): string | null {
  if (!url || !isR2Configured()) return null;
  const publicBase = process.env.R2_PUBLIC_URL!.trim().replace(/\/$/, '') + '/';
  if (!url.startsWith(publicBase)) return null;
  const key = url.slice(publicBase.length).split('?')[0];
  return key || null;
}

/** Elimina un objeto individual de R2 si pertenece a nuestro bucket. No lanza error si falla. */
export async function deleteFromR2ByUrl(url: string | null | undefined): Promise<void> {
  const key = extractR2Key(url);
  if (!key) return;
  try {
    const { client, bucketName } = getClient();
    await client.send(new DeleteObjectCommand({ Bucket: bucketName, Key: key }));
  } catch (err) {
    console.warn('[R2] Error al eliminar objeto huérfano:', key, err);
  }
}

/** Elimina todos los objetos bajo el prefijo de un tenant (al eliminar cuenta en Superadmin). */
export async function deleteTenantAssetsFromR2(tenantId: string): Promise<void> {
  if (!isR2Configured() || !tenantId) return;
  try {
    const { client, bucketName } = getClient();
    const prefix = `tenants/${tenantId}/`;
    let continuationToken: string | undefined;

    do {
      const listed = await client.send(
        new ListObjectsV2Command({
          Bucket: bucketName,
          Prefix: prefix,
          ContinuationToken: continuationToken,
        }),
      );
      const objects = (listed.Contents ?? [])
        .map((obj) => obj.Key)
        .filter((k): k is string => Boolean(k))
        .map((Key) => ({ Key }));

      if (objects.length > 0) {
        await client.send(
          new DeleteObjectsCommand({
            Bucket: bucketName,
            Delete: { Objects: objects, Quiet: true },
          }),
        );
      }
      continuationToken = listed.IsTruncated ? listed.NextContinuationToken : undefined;
    } while (continuationToken);
  } catch (err) {
    console.warn('[R2] Error al purgar carpeta de tenant:', tenantId, err);
  }
}
