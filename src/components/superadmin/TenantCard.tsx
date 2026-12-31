'use client';

import React from 'react';
import Link from 'next/link';
import {
  Tv,
  QrCode,
  Settings,
  RefreshCw,
  PauseCircle,
  PlayCircle,
  Trash2,
  Mail,
  MessageCircle,
  Pencil,
  Calendar,
  Image as ImageIcon,
  Package,
} from 'lucide-react';
import type { Tenant } from '@/lib/types';
import { checkTenantLicense } from '@/lib/license';

interface TenantCardProps {
  tenant: Tenant;
  busy: boolean;
  onEdit: (tenant: Tenant) => void;
  onRenew: (tenant: Tenant) => void;
  onPause: (tenant: Tenant) => void;
  onResume: (tenant: Tenant) => void;
  onDelete: (tenant: Tenant) => void;
  onResendWelcome: (tenant: Tenant) => void;
}

export function TenantCard({
  tenant,
  busy,
  onEdit,
  onRenew,
  onPause,
  onResume,
  onDelete,
  onResendWelcome,
}: TenantCardProps) {
  const lic = checkTenantLicense(tenant);

  const badgeStyle = lic.isPaused
    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30'
    : lic.isExpired
      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30'
      : lic.status === 'trial'
        ? 'bg-blue-600/10 text-blue-700 dark:text-blue-400 border-blue-600/25'
        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';

  const phoneDigits = (tenant.phone || '').replace(/\D/g, '');
  const waHref =
    phoneDigits.length >= 7
      ? `https://wa.me/${phoneDigits.length === 10 ? `52${phoneDigits}` : phoneDigits}`
      : null;

  const expiresFormatted = new Date(lic.expiresAt).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-4">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          {tenant.logoUrl ? (
            <img
              src={tenant.logoUrl}
              alt={tenant.businessName}
              className="w-11 h-11 rounded-xl object-contain bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-1 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white font-bold text-lg flex items-center justify-center shrink-0">
              {tenant.businessName.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                {tenant.businessName}
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeStyle}`}
              >
                {lic.humanStatus}
              </span>
            </div>
            <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-slate-500 dark:text-zinc-400 mt-1">
              <span className="font-mono text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded-md">
                /{tenant.slug}
              </span>
              <span className="truncate">{tenant.ownerEmail}</span>
              {tenant.phone && <span>{tenant.phone}</span>}
            </div>
          </div>
        </div>

        {/* Accesos directos a las 3 superficies */}
        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          <Link
            href={`/admin/${tenant.slug}`}
            target="_blank"
            className="px-3 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-700 dark:text-blue-400 text-xs font-bold flex items-center gap-1 transition"
          >
            <Settings className="w-3.5 h-3.5" /> Admin
          </Link>
          <Link
            href={`/tv/${tenant.slug}?preview=true`}
            target="_blank"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1 transition"
          >
            <Tv className="w-3.5 h-3.5" /> TV
          </Link>
          <Link
            href={`/m/${tenant.slug}`}
            target="_blank"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1 transition"
          >
            <QrCode className="w-3.5 h-3.5" /> QR
          </Link>
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1 transition"
              title="Escribir por WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Uso real vs cuota + vencimiento */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-slate-200/80 dark:border-zinc-800 text-xs">
        <div className="flex items-center gap-2">
          <Tv className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <div>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400">Pantallas</p>
            <p className="font-bold text-slate-900 dark:text-white">
              {tenant.pairedScreensCount ?? 0} activas / {tenant.maxScreens} máx.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <div>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400">Banners</p>
            <p className="font-bold text-slate-900 dark:text-white">
              {tenant.bannersCount ?? 0} / {tenant.maxBanners}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <div>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400">Catálogo / QR</p>
            <p className="font-bold text-slate-900 dark:text-white tabular-nums">
              {tenant.productsCount ?? 0} {(tenant.productsCount ?? 0) === 1 ? 'ítem' : 'ítems'} ·{' '}
              {tenant.totalQrScans} QR
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <div>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400">Vencimiento</p>
            <p className="font-bold text-slate-900 dark:text-white">{expiresFormatted}</p>
          </div>
        </div>
      </div>

      {/* Nota de pausa guardada */}
      {lic.isPaused && tenant.pauseNote && (
        <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-300">
          <strong>Nota de pausa:</strong> {tenant.pauseNote}
        </div>
      )}

      {/* Acciones operativas */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap pt-2 border-t border-slate-100 dark:border-zinc-800/80">
        <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
          {tenant.licenseKey}
        </span>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            disabled={busy}
            onClick={() => onEdit(tenant)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1 transition"
          >
            <Pencil className="w-3.5 h-3.5" /> Editar
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onRenew(tenant)}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 transition active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" /> +365 días
          </button>

          {lic.isPaused ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onResume(tenant)}
              className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 transition"
            >
              <PlayCircle className="w-3.5 h-3.5" /> Reactivar
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => onPause(tenant)}
              className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-400 text-xs font-bold flex items-center gap-1 transition"
            >
              <PauseCircle className="w-3.5 h-3.5" /> Pausar
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => onResendWelcome(tenant)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition"
            title="Reenviar correo de accesos"
            aria-label="Reenviar correo de accesos"
          >
            <Mail className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onDelete(tenant)}
            className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition"
            title="Eliminar cuenta permanentemente"
            aria-label="Eliminar cuenta permanentemente"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
