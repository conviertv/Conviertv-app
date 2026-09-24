/**
 * cloudinary.ts — Helper de integración con Cloudinary CDN
 *
 * Las imágenes se almacenan permanentemente en la nube de Cloudinary.
 * No se usa el sistema de archivos local (public/uploads) para evitar
 * pérdida de datos en redeploys de Docker/Coolify.
 *
 * Variables de entorno requeridas:
 *   CLOUDINARY_CLOUD_NAME   — Nombre del cloud (ej: "mi-negocio")
 *   CLOUDINARY_API_KEY      — API Key de Cloudinary
 *   CLOUDINARY_API_SECRET   — API Secret de Cloudinary
 */

import { v2 as cloudinary, type UploadApiOptions } from 'cloudinary';

let configured = false;

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      'Cloudinary no está configurado. Agrega CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en tus variables de entorno.'
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function ensureConfigured() {
  if (!configured) {
    const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    configured = true;
  }
}

export interface UploadResult {
  url: string;          // URL permanente HTTPS con CDN
  publicId: string;     // ID para borrar/transformar en el futuro
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
}

/**
 * Sube un Buffer (imagen o video) a Cloudinary y devuelve la URL permanente.
 *
 * @param buffer   - Contenido del archivo como Buffer
 * @param mimeType - MIME type (ej: "image/jpeg", "video/mp4")
 * @param folder   - Carpeta en Cloudinary (ej: "pantalla-tv/products")
 * @param filename - Nombre base para el public_id (sin extensión)
 */
export async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  folder: string = 'pantalla-tv',
  filename?: string,
): Promise<UploadResult> {
  ensureConfigured();

  const isVideo = mimeType.startsWith('video/');
  const resourceType: 'image' | 'video' | 'raw' = isVideo ? 'video' : 'image';

  return new Promise((resolve, reject) => {
    const uploadOptions: UploadApiOptions = {
      resource_type: resourceType,
      folder,
      // Para imágenes: convertir automáticamente a WebP optimizado (ahorra 30–70% de tamaño)
      ...(resourceType === 'image' && {
        format: 'webp',
        quality: 'auto:good',
        // Limitar a 1920px de ancho máximo manteniendo proporción
        transformation: [
          { width: 1920, height: 1920, crop: 'limit' },
          { quality: 'auto:good', fetch_format: 'webp' },
        ],
      }),
      ...(filename && { public_id: `${folder}/${filename}` }),
    };

    const stream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error || !result) {
          reject(new Error(error?.message ?? 'Error desconocido al subir a Cloudinary'));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
        });
      },
    );

    stream.end(buffer);
  });
}

/**
 * Verifica si Cloudinary está configurado correctamente.
 * Útil para dar feedback al admin si faltan variables de entorno.
 */
export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}
