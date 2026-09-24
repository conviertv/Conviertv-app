import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { uploadToCloudinary, isCloudinaryConfigured } from '@/lib/cloudinary';

export const runtime = 'nodejs';

// Límite de tamaño: 20 MB para imágenes, 60 MB para videos
const MAX_IMAGE_SIZE = 20 * 1024 * 1024; // 20 MB
const MAX_VIDEO_SIZE = 60 * 1024 * 1024; // 60 MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const folder = (formData.get('folder') as string) || 'pantalla-tv/media';

    if (!file) {
      return NextResponse.json(
        { error: 'No se seleccionó ningún archivo para subir.' },
        { status: 400 }
      );
    }

    // Validar tipo de archivo (imágenes y videos)
    const mimeType = file.type || '';
    const isImage = mimeType.startsWith('image/');
    const isVideo = mimeType.startsWith('video/');

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: 'Formato no soportado. Solo se permiten imágenes (JPG, PNG, WebP, GIF) y videos (MP4, WebM, MOV).' },
        { status: 400 }
      );
    }

    // Validar tamaño según tipo
    const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
    const maxLabel = isVideo ? '60 MB' : '20 MB';
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `El archivo excede el tamaño máximo permitido (${maxLabel} para ${isVideo ? 'videos' : 'imágenes'}).` },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // ─────────────────────────────────────────────────────────────────────────
    // ALMACENAMIENTO: Cloudinary CDN (producción) o local (desarrollo/fallback)
    // ─────────────────────────────────────────────────────────────────────────
    if (isCloudinaryConfigured()) {
      // ── CLOUDINARY (Producción) ──────────────────────────────────────────
      const originalName = file.name || 'media';
      const ext = path.extname(originalName);
      const cleanBaseName = path
        .basename(originalName, ext)
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '')
        .slice(0, 30) || 'media';
      const filename = `${cleanBaseName}-${Date.now()}`;

      const result = await uploadToCloudinary(buffer, mimeType, folder, filename);

      return NextResponse.json({
        success: true,
        url: result.url,
        storage: 'cloudinary',
        filename: result.publicId,
        size: file.size,
        optimizedBytes: result.bytes,
        width: result.width,
        height: result.height,
        format: result.format,
        isImage,
        isVideo,
      });

    } else {
      // ── LOCAL FALLBACK (Solo para desarrollo local) ─────────────────────
      // ⚠️  ADVERTENCIA: Las imágenes guardadas localmente se PERDERÁN
      //     en cada redeploy de Docker. Configura Cloudinary en producción.
      console.warn(
        '[UPLOAD] Cloudinary no configurado. Guardando en public/uploads (solo para desarrollo local). ' +
        'Configura CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET para producción.'
      );

      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      await mkdir(uploadDir, { recursive: true });

      const originalName = file.name || 'archivo';
      const ext = path.extname(originalName).toLowerCase() || (isImage ? '.jpg' : '.mp4');
      const cleanBaseName = path
        .basename(originalName, ext)
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '')
        .slice(0, 30) || 'media';

      const uniqueId = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
      const filename = `${cleanBaseName}-${uniqueId}${ext}`;
      const filePath = path.join(uploadDir, filename);

      await writeFile(filePath, buffer);

      return NextResponse.json({
        success: true,
        url: `/uploads/${filename}`,
        storage: 'local',
        filename,
        size: file.size,
        warning: 'Imagen guardada localmente. Configura Cloudinary para producción.',
        isImage,
        isVideo,
      });
    }

  } catch (error: unknown) {
    console.error('Error al procesar subida de archivo:', error);
    const message = error instanceof Error ? error.message : 'Error interno al guardar el archivo.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
