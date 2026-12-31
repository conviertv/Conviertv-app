'use client';

import React from 'react';
import { AlertTriangle, PauseCircle, RefreshCw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { getRenewalWhatsAppUrl } from '@/lib/license';
import type { PublicTenant } from '@/lib/types';

interface LicenseOverlayProps {
  tenant: PublicTenant;
  reason: 'paused' | 'expired';
  onRetry: () => void;
}

export function LicenseOverlay({ tenant, reason, onRetry }: LicenseOverlayProps) {
  const isPaused = reason === 'paused';
  const renewUrl = getRenewalWhatsAppUrl(tenant.businessName, tenant.slug);

  return (
    <div className="h-screen w-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white flex items-center justify-center p-8">
      <div className="max-w-xl w-full bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl p-10 text-center shadow-2xl space-y-6">
        <div
          className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center ${
            isPaused
              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
          }`}
        >
          {isPaused ? <PauseCircle className="w-9 h-9" /> : <AlertTriangle className="w-9 h-9" />}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
            {tenant.businessName}
          </p>
          <h1 className="text-3xl font-bold tracking-tight">
            {isPaused ? 'Suscripción en Pausa' : 'Licencia Vencida'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md mx-auto">
            {isPaused
              ? 'Esta pantalla se encuentra pausada temporalmente. Contacta al administrador o reactiva tu cuenta para continuar transmitiendo.'
              : 'Tu periodo activo ha finalizado. Escanea el código QR para renovar y reactivar tus pantallas al instante.'}
          </p>
        </div>

        {!isPaused && (
          <div className="inline-flex flex-col items-center bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5">
            <div className="bg-white p-3 rounded-xl shadow-sm mb-2">
              <QRCodeSVG value={renewUrl} size={140} level="M" />
            </div>
            <span className="text-xs font-semibold text-slate-600 dark:text-zinc-300">
              Escanea para renovar por WhatsApp
            </span>
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
          >
            <RefreshCw className="w-4 h-4" />
            Verificar estado ahora
          </button>
        </div>
      </div>
    </div>
  );
}
