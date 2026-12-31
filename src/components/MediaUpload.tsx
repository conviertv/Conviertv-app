'use client';

import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Link as LinkIcon,
  Image as ImageIcon,
  Video as VideoIcon,
  CheckCircle2,
  X,
  Loader2,
  Camera,
} from 'lucide-react';

interface MediaUploadProps {
  value: string;
  onChange: (url: string) => void;
  accept?: 'image' | 'video' | 'all';
  folder?: 'products' | 'banners' | 'logos' | 'videos' | 'promo' | 'media';
  tenantId?: string;
  label?: string;
  placeholder?: string;
  helpText?: string;
  disabled?: boolean;
  required?: boolean;
  allowUrl?: boolean;
  preserveTransparency?: boolean;
}

/**
 * Optimiza imágenes JPG/PNG/WebP en el navegador antes de subir a R2
 * (máx. 1920px, formato WebP calidad 0.84) ahorrando 40–75% de almacenamiento y carga en TV/móvil.
 */
async function compressImageInBrowser(file: File, preserveTransparency = false): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  // Si ya es pequeña (< 180 KB) y es WebP/PNG transparente, conservar tal cual
  if (file.size < 180 * 1024 && (file.type === 'image/webp' || (preserveTransparency && file.type === 'image/png'))) {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1920;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      const targetType = 'image/webp';
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^/.]+$/, '');
          resolve(new File([blob], `${baseName}.webp`, { type: targetType }));
        },
        targetType,
        0.84,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

function uploadViaXhr(url: string, file: File, onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url, true);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        reject(new Error(`Error al subir al almacenamiento (${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error('Error de red al subir el archivo a Cloudflare R2.'));
    xhr.send(file);
  });
}

export function MediaUpload({
  value,
  onChange,
  accept = 'image',
  folder = 'media',
  tenantId,
  label,
  placeholder,
  helpText,
  disabled = false,
  required = false,
  allowUrl = false,
  preserveTransparency = false,
}: MediaUploadProps) {
  const [activeMode, setActiveMode] = useState<'upload' | 'url'>(
    allowUrl && value && value.startsWith('http') && !value.includes('/uploads/') ? 'url' : 'upload',
  );
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isVideo =
    accept === 'video' ||
    Boolean(
      value &&
        (value.endsWith('.mp4') ||
          value.endsWith('.webm') ||
          value.endsWith('.mov') ||
          value.includes('youtube.com') ||
          value.includes('youtu.be')),
    );

  const handleFileSelected = async (rawFile: File) => {
    if (!rawFile) return;
    setIsUploading(true);
    setProgress(5);
    setUploadError(null);

    try {
      const file = rawFile.type.startsWith('image/')
        ? await compressImageInBrowser(rawFile, preserveTransparency)
        : rawFile;

      setProgress(15);

      // 1. Solicitar URL firmada directa hacia Cloudflare R2
      const signRes = await fetch('/api/upload/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          size: file.size,
          folder,
          ...(tenantId ? { tenantId } : {}),
        }),
      });

      const signData = (await signRes.json()) as {
        mode?: 'r2' | 'fallback';
        uploadUrl?: string;
        publicUrl?: string;
        error?: string;
      };

      if (!signRes.ok) {
        throw new Error(signData.error || 'No se pudo preparar la subida del archivo.');
      }

      if (signData.mode === 'r2' && signData.uploadUrl && signData.publicUrl) {
        // 2a. Subida directa desde el navegador a Cloudflare R2 (sin límite de 4.5 MB de Vercel)
        await uploadViaXhr(signData.uploadUrl, file, (pct) => {
          setProgress(Math.max(15, pct));
        });
        onChange(signData.publicUrl);
        return;
      }

      // 2b. Fallback de desarrollo local cuando R2 aún no está configurado en .env.local
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      if (tenantId) formData.append('tenantId', tenantId);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Error al subir el archivo.');
      }
      setProgress(100);
      onChange(data.url);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'No se pudo subir el archivo. Intenta de nuevo.';
      setUploadError(msg);
    } finally {
      setIsUploading(false);
      setProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const acceptedTypes =
    accept === 'video'
      ? 'video/mp4,video/webm,video/quicktime'
      : accept === 'all'
        ? 'image/*,video/*'
        : 'image/jpeg,image/png,image/webp,image/gif';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        {label && (
          <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
            {accept === 'video' ? (
              <VideoIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            )}
            {label}
            {required && <span className="text-rose-500">*</span>}
          </label>
        )}

        {allowUrl && (
          <div className="flex bg-slate-100 dark:bg-zinc-800/80 p-0.5 rounded-xl border border-slate-200 dark:border-zinc-700/60 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setActiveMode('upload')}
              className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 ${
                activeMode === 'upload'
                  ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-sm font-bold'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UploadCloud className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              <span>Subir archivo</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('url')}
              className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 ${
                activeMode === 'url'
                  ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-sm font-bold'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LinkIcon className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              <span>URL web</span>
            </button>
          </div>
        )}
      </div>

      {(!allowUrl || activeMode === 'upload') && (
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileSelected(e.target.files[0]);
              }
            }}
            accept={acceptedTypes}
            disabled={disabled || isUploading}
            className="hidden"
          />

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all duration-200 ${
              isDragging
                ? 'border-blue-600 bg-blue-500/10'
                : 'border-slate-300 dark:border-zinc-700/80 hover:border-blue-500/60 bg-slate-50/70 dark:bg-zinc-900/50 hover:bg-slate-50 dark:hover:bg-zinc-900'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isUploading ? (
              <div className="py-3 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 text-blue-600 dark:text-blue-400 animate-spin" />
                <p className="text-xs font-semibold text-slate-700 dark:text-zinc-200">
                  Subiendo archivo... {progress > 0 ? `${progress}%` : ''}
                </p>
                <div className="w-full max-w-[200px] h-1.5 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-200"
                    style={{ width: `${Math.max(8, progress)}%` }}
                  />
                </div>
              </div>
            ) : value ? (
              <div className="flex items-center justify-between gap-3 p-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      Archivo cargado
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate font-mono">
                      {value}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 text-[11px] font-semibold transition"
                  >
                    Cambiar
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange('');
                    }}
                    className="p-1.5 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition"
                    title="Quitar archivo"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-2 flex flex-col items-center justify-center gap-1.5">
                <div className="w-10 h-10 rounded-2xl bg-blue-600/10 border border-blue-600/25 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-0.5">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                  Haz clic o arrastra tu archivo aquí
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                  <Camera className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                  <span>Desde celular, tablet o computadora</span>
                </p>
                <span className="text-[10px] text-slate-400 dark:text-zinc-500">
                  {accept === 'video'
                    ? 'MP4, WebM o MOV (hasta 80 MB)'
                    : accept === 'all'
                      ? 'JPG, PNG, WebP (15 MB) o MP4/WebM (80 MB)'
                      : 'JPG, PNG, WebP o GIF (se optimiza automáticamente a WebP)'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {allowUrl && activeMode === 'url' && (
        <div className="relative">
          <LinkIcon className="w-4 h-4 absolute left-3 top-3 text-slate-400 dark:text-zinc-500" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              placeholder ||
              (accept === 'video'
                ? 'https://.../video.mp4 o enlace de YouTube'
                : 'https://ejemplo.com/imagen.webp')
            }
            disabled={disabled}
            className="w-full bg-white dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-600 transition"
          />
        </div>
      )}

      {uploadError && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-1">
          <X className="w-3.5 h-3.5 shrink-0" /> {uploadError}
        </p>
      )}

      {helpText && (
        <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">{helpText}</p>
      )}

      {value && (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-slate-900 mt-2">
          {isVideo ? (
            value.includes('youtube.com') || value.includes('youtu.be') ? (
              <div className="relative w-full aspect-video">
                <iframe
                  src={value}
                  title="Vista previa de video"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              </div>
            ) : (
              <div className="relative w-full aspect-video bg-black flex items-center justify-center">
                <video src={value} controls className="w-full h-full object-contain" />
              </div>
            )
          ) : (
            <div className="relative h-36 w-full bg-slate-100 dark:bg-zinc-950 flex items-center justify-center">
              <img
                src={value}
                alt="Vista previa"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
