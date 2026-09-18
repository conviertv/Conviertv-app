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
  Play,
} from 'lucide-react';

interface Preset {
  label: string;
  url: string;
}

interface MediaUploadProps {
  value: string;
  onChange: (url: string) => void;
  accept?: 'image' | 'video' | 'all';
  label?: string;
  placeholder?: string;
  presets?: Preset[];
  helpText?: string;
  disabled?: boolean;
  required?: boolean;
}

export function MediaUpload({
  value,
  onChange,
  accept = 'image',
  label,
  placeholder,
  presets,
  helpText,
  disabled = false,
  required = false,
}: MediaUploadProps) {
  const [activeMode, setActiveMode] = useState<'upload' | 'url'>(value && value.startsWith('http') && !value.includes('/uploads/') ? 'url' : 'upload');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isVideo = accept === 'video' || (value && (value.endsWith('.mp4') || value.endsWith('.webm') || value.endsWith('.mov') || value.includes('youtube.com') || value.includes('youtu.be')));

  const handleFileSelected = async (file: File) => {
    if (!file) return;
    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al subir el archivo');
      }

      onChange(data.url);
    } catch (err: any) {
      setUploadError(err.message || 'No se pudo subir el archivo. Intenta de nuevo.');
    } finally {
      setIsUploading(false);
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
      {/* Etiqueta y pestañas de selección de modo */}
      <div className="flex items-center justify-between">
        {label && (
          <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
            {accept === 'video' ? (
              <VideoIcon className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
            )}
            {label}
            {required && <span className="text-rose-500">*</span>}
          </label>
        )}

        {/* Selector de modo: Subir desde dispositivo vs Ingresar link */}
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
            <UploadCloud className="w-3 h-3 text-amber-500" />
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
            <LinkIcon className="w-3 h-3 text-amber-500" />
            <span>URL web</span>
          </button>
        </div>
      </div>

      {/* MODO 1: SUBIDA DESDE DISPOSITIVO (CELULAR, COMPUTADORA, TABLET) */}
      {activeMode === 'upload' && (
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
                ? 'border-amber-500 bg-amber-500/10'
                : 'border-slate-300 dark:border-zinc-700/80 hover:border-amber-500/60 bg-slate-50/50 dark:bg-zinc-900/50 hover:bg-slate-50 dark:hover:bg-zinc-900'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isUploading ? (
              <div className="py-4 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-7 h-7 text-amber-500 animate-spin" />
                <p className="text-xs font-bold text-slate-700 dark:text-zinc-200">
                  Subiendo archivo desde tu dispositivo...
                </p>
                <p className="text-[10px] text-slate-400 dark:text-zinc-500">
                  Guardando en el servidor de forma segura
                </p>
              </div>
            ) : value ? (
              <div className="flex items-center justify-between gap-3 p-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 flex-shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      Archivo cargado con éxito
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
                    className="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 text-[11px] font-bold transition"
                  >
                    Cambiar
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange('');
                    }}
                    className="p-1 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition"
                    title="Remover archivo"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-2 flex flex-col items-center justify-center gap-1.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 mb-1">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                  Haz clic para elegir foto o video
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                  <Camera className="w-3 h-3 text-amber-500" />
                  <span>Desde tu teléfono, tablet o computadora (o arrastra aquí)</span>
                </p>
                <span className="text-[10px] text-slate-400 dark:text-zinc-500 mt-0.5">
                  {accept === 'video'
                    ? 'Formatos permitidos: MP4, WebM, MOV (hasta 60 MB)'
                    : accept === 'all'
                    ? 'Formatos: Imágenes (JPG, PNG, WebP) o Videos (MP4)'
                    : 'Formatos permitidos: JPG, PNG, WebP, GIF (hasta 60 MB)'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODO 2: ENLACE / URL WEB EXTERNA */}
      {activeMode === 'url' && (
        <div className="space-y-1.5">
          <div className="relative">
            <LinkIcon className="w-4 h-4 absolute left-3 top-3 text-slate-400 dark:text-zinc-500" />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={
                placeholder ||
                (accept === 'video'
                  ? 'https://.../video.mp4 o link de YouTube'
                  : 'https://images.unsplash.com/photo-...')
              }
              disabled={disabled}
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-2xl pl-9 pr-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition"
            />
          </div>
        </div>
      )}

      {uploadError && (
        <p className="text-xs font-medium text-rose-500 dark:text-rose-400 flex items-center gap-1">
          <X className="w-3.5 h-3.5" /> {uploadError}
        </p>
      )}

      {helpText && (
        <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
          {helpText}
        </p>
      )}

      {/* Presets rápidos (ej. para platillos o fotos demo) */}
      {presets && presets.length > 0 && (
        <div className="space-y-1 pt-1">
          <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-400">
            O elige una foto rápida de catálogo:
          </span>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChange(preset.url)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition flex-shrink-0 active:scale-95 ${
                  value === preset.url
                    ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* PREVIEW EN TIEMPO REAL */}
      {value && (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-slate-900/90 shadow-inner mt-2">
          {isVideo && !value.includes('unsplash.com') ? (
            value.includes('youtube.com') || value.includes('youtu.be') ? (
              <div className="relative w-full aspect-video">
                <iframe
                  src={value}
                  title="Preview de Video"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              </div>
            ) : (
              <div className="relative w-full aspect-video bg-black flex items-center justify-center">
                <video
                  src={value}
                  controls
                  className="w-full h-full object-contain"
                />
              </div>
            )
          ) : (
            <div className="relative h-36 w-full bg-slate-100 dark:bg-zinc-950 flex items-center justify-center">
              <img
                src={value}
                alt="Vista previa"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    presets?.[0]?.url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80';
                }}
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2">
                <p className="text-[10px] text-white font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Vista previa del archivo
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
