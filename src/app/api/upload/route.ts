import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

// Límite de tamaño: 60MB para permitir videos cortos y fotografías de alta resolución
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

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

    // Límite: 60MB
    const MAX_SIZE = 60 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'El archivo excede el tamaño máximo permitido de 60 MB.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Directorio de almacenamiento: public/uploads
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    // Generar nombre de archivo único y seguro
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

    const publicUrl = `/uploads/${filename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename,
      size: file.size,
      type: mimeType,
      isImage,
      isVideo,
    });
  } catch (error: any) {
    console.error('Error al procesar subida de archivo:', error);
    return NextResponse.json(
      { error: error?.message || 'Error interno al guardar el archivo.' },
      { status: 500 }
    );
  }
}
