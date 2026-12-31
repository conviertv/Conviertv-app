export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import crypto from 'crypto';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { resolveUploadTenant } from '@/lib/api-auth';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';
import { createPresignedUploadUrl, isR2Configured } from '@/lib/r2';
import {
  ALLOWED_IMAGE_MIME,
  ALLOWED_VIDEO_MIME,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  formatZodError,
  uploadSignSchema,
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

export async function POST(req: NextRequest) {
  try {
    if (!(await rateLimit(`upload-sign:${clientIp(req)}`, 80, 60 * 60 * 1000))) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }

    const raw = await req.json();
    const parsed = uploadSignSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const { filename, contentType, size, folder, tenantId: requestedTenantId } = parsed.data;
    const isImage = (ALLOWED_IMAGE_MIME as readonly string[]).includes(contentType);
    const isVideo = (ALLOWED_VIDEO_MIME as readonly string[]).includes(contentType);

    if (isImage && size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: 'La imagen excede el límite de 15 MB.' }, { status: 400 });
    }
    if (isVideo && size > MAX_VIDEO_BYTES) {
      return NextResponse.json({ error: 'El video excede el límite de 80 MB.' }, { status: 400 });
    }

    const { tenantId, error } = await resolveUploadTenant(req, requestedTenantId);
    if (error || !tenantId) return error ?? NextResponse.json({ error: 'No autorizado' }, { status: 401 });

    if (!isR2Configured()) {
      return NextResponse.json(
        {
          mode: 'fallback',
          r2Configured: false,
          error:
            process.env.NODE_ENV === 'production'
              ? 'Cloudflare R2 no está configurado en el servidor.'
              : 'R2 no configurado en local; usando fallback local de desarrollo.',
        },
        { status: process.env.NODE_ENV === 'production' ? 503 : 200 },
      );
    }

    const ext = MIME_TO_EXT[contentType] ?? (isImage ? '.webp' : '.mp4');
    const cleanBase =
      path
        .basename(filename, path.extname(filename))
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '')
        .slice(0, 32) || 'media';
    const key = `tenants/${tenantId}/${folder}/${cleanBase}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;

    const signed = await createPresignedUploadUrl({
      key,
      contentType,
      contentLength: size,
    });

    return NextResponse.json({
      mode: 'r2',
      r2Configured: true,
      uploadUrl: signed.uploadUrl,
      publicUrl: signed.publicUrl,
      key: signed.key,
      expiresIn: signed.expiresIn,
      isImage,
      isVideo,
    });
  } catch (err: unknown) {
    console.error('[API /upload/sign]', err);
    return NextResponse.json({ error: 'Error interno al firmar la subida.' }, { status: 500 });
  }
}
