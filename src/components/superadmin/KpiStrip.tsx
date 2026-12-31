'use client';

import React from 'react';
import { Building2, CheckCircle2, Clock, PauseCircle, Tv } from 'lucide-react';
import type { Tenant } from '@/lib/types';
import { checkTenantLicense } from '@/lib/license';

interface KpiStripProps {
  tenants: Tenant[];
}

export function KpiStrip({ tenants }: KpiStripProps) {
  let active = 0;
  let trial = 0;
  let issue = 0;
  let totalPairedScreens = 0;
  let renewingSoon = 0;

  for (const t of tenants) {
    const lic = checkTenantLicense(t);
    totalPairedScreens += t.pairedScreensCount ?? 0;
    if (lic.isPaused || lic.isExpired) {
      issue += 1;
    } else if (lic.status === 'trial') {
      trial += 1;
      if (lic.daysRemaining <= 5) renewingSoon += 1;
    } else {
      active += 1;
      if (lic.daysRemaining <= 30) renewingSoon += 1;
    }
  }

  const cards = [
    {
      label: 'Cuentas totales',
      value: tenants.length,
      sub: `${renewingSoon} por vencer pronto`,
      icon: Building2,
      tone: 'text-blue-600 dark:text-blue-400 bg-blue-600/10',
    },
    {
      label: 'Licencias activas',
      value: active,
      sub: 'Suscripción vigente',
      icon: CheckCircle2,
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
    },
    {
      label: 'En prueba (14d)',
      value: trial,
      sub: 'Potenciales clientes',
      icon: Clock,
      tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
    },
    {
      label: 'Pausadas / Vencidas',
      value: issue,
      sub: 'Requieren atención',
      icon: PauseCircle,
      tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/10',
    },
    {
      label: 'TVs activas',
      value: totalPairedScreens,
      sub: 'Vinculadas en vivo',
      icon: Tv,
      tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((c, idx) => {
        const Icon = c.icon;
        const spanClass = idx === cards.length - 1 ? 'col-span-2 sm:col-span-1' : '';
        return (
          <div
            key={c.label}
            className={`bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm ${spanClass}`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 leading-tight">
                {c.label}
              </span>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${c.tone}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
              {c.value}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-0.5">{c.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
