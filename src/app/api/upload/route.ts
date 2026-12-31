export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import crypto from 'crypto';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { resolveUploadTenant } from '@/lib/api-auth';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';
import { isR2Configured, uploadBufferToR2 } from '@/lib/r2';
import {
  ALLOWED_IMAGE_MIME,
  ALLOWED_VIDEO_MIME,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
} from '@/lib/validation';

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

const ALLOWED_FOLDERS = new Set(['products', 'banners', 'logos', 'videos', 'promo', 'media']);

export async function POST(request: NextRequest) {
  try {
    if (!(await rateLimit(`upload:${clientIp(request)}`, 60, 60 * 60 * 1000))) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const requestedTenantId = (formData.get('tenantId') as string | null) ?? null;
    const rawFolder = ((formData.get('folder') as string) || 'media').trim().toLowerCase();
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'media';

    const { tenantId, error } = await resolveUploadTenant(request, requestedTenantId);
    if (error || !tenantId) return error ?? NextResponse.json({ error: 'No autorizado' }, { status: 401 });

    if (!file) {
      return NextResponse.json({ error: 'No se seleccionó ningún archivo.' }, { status: 400 });
    }

    const mimeType = file.type || '';
    const isImage = (ALLOWED_IMAGE_MIME as readonly string[]).includes(mimeType);
    const isVideo = (ALLOWED_VIDEO_MIME as readonly string[]).includes(mimeType);
    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: 'Formato no soportado. Usa JPG, PNG, WebP, GIF, MP4, WebM o MOV.' },
        { status: 400 },
      );
    }

    const maxSize = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `El archivo excede el máximo permitido (${isVideo ? '80 MB' : '15 MB'}).` },
        { status: 400 },
      );
    }

    const ext = MIME_TO_EXT[mimeType] ?? (isImage ? '.webp' : '.mp4');
    const cleanBase =
      path
        .basename(file.name || 'media', path.extname(file.name || ''))
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '')
        .slice(0, 32) || 'media';
    const uniqueName = `${cleanBase}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    if (isR2Configured()) {
      const key = `tenants/${tenantId}/${folder}/${uniqueName}`;
      const uploaded = await uploadBufferToR2({ key, buffer, contentType: mimeType });
      return NextResponse.json({
        success: true,
        url: uploaded.publicUrl,
        storage: 'r2',
        filename: uploaded.key,
        size: file.size,
        isImage,
        isVideo,
      });
    }

    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        {
          error:
            'Cloudflare R2 no está configurado en producción. Agrega R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME y R2_PUBLIC_URL.',
        },
        { status: 503 },
      );
    }

    // Fallback exclusivamente para desarrollo local sin credenciales R2 configuradas todavía
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', tenantId, folder);
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, uniqueName), buffer);

    return NextResponse.json({
      success: true,
      url: `/uploads/${tenantId}/${folder}/${uniqueName}`,
      storage: 'local',
      filename: uniqueName,
      size: file.size,
      warning: 'Archivo guardado localmente (solo desarrollo). Configura Cloudflare R2 para producción.',
      isImage,
      isVideo,
    });
  } catch (err: unknown) {
    console.error('[API /upload]', err);
    return NextResponse.json({ error: 'Error interno al procesar el archivo.' }, { status: 500 });
  }
}
