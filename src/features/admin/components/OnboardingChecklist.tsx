'use client';

import React, { useState } from 'react';
import { CheckCircle2, Circle, ArrowRight, X, Sparkles } from 'lucide-react';

interface OnboardingChecklistProps {
  slug: string;
  hasCategories: boolean;
  hasProducts: boolean;
  hasPairedScreen: boolean;
  onCreateCategory: () => void;
  onCreateProduct: () => void;
  onOpenTvSetup: () => void;
}

export function OnboardingChecklist({
  slug,
  hasCategories,
  hasProducts,
  hasPairedScreen,
  onCreateCategory,
  onCreateProduct,
  onOpenTvSetup,
}: OnboardingChecklistProps) {
  const storageKey = `conviertv_onboarding_dismissed_${slug}`;
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  });

  const allDone = hasCategories && hasProducts && hasPairedScreen;
  if (dismissed || allDone) return null;

  const steps = [
    {
      done: hasCategories,
      title: '1. Organiza tus secciones',
      desc: 'Define al menos una categoría o departamento.',
      actionLabel: 'Nueva sección',
      onAction: onCreateCategory,
    },
    {
      done: hasProducts,
      title: '2. Agrega tu primer elemento',
      desc: 'Sube un producto, servicio o aviso con imagen.',
      actionLabel: 'Agregar artículo',
      onAction: onCreateProduct,
    },
    {
      done: hasPairedScreen,
      title: '3. Conecta tu primera Smart TV',
      desc: 'Abre /tv y vincula con tu código único.',
      actionLabel: 'Conectar TV',
      onAction: onOpenTvSetup,
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(storageKey, '1');
    } catch {
      // ignore
    }
  };

  return (
    <section className="bg-white dark:bg-[#161618] border border-blue-600/25 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Primeros pasos ({completedCount}/3)
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Deja tu primera pantalla transmitiendo en menos de 3 minutos.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
          aria-label="Ocultar guía"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {steps.map((step) => (
          <div
            key={step.title}
            className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 ${
              step.done
                ? 'bg-emerald-500/5 border-emerald-500/25'
                : 'bg-slate-50 dark:bg-zinc-950/70 border-slate-200 dark:border-zinc-800'
            }`}
          >
            <div className="flex items-start gap-2">
              {step.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p
                  className={`text-xs font-bold ${
                    step.done
                      ? 'text-emerald-700 dark:text-emerald-400 line-through'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {step.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">{step.desc}</p>
              </div>
            </div>

            {!step.done && (
              <button
                type="button"
                onClick={step.onAction}
                className="self-start inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {step.actionLabel} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
