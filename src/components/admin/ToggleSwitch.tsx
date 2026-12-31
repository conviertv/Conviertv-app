'use client';

import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  label?: string;
}

export function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  size = 'md',
  label,
}: ToggleSwitchProps) {
  const trackW = size === 'sm' ? 'w-9' : 'w-11';
  const trackH = size === 'sm' ? 'h-5' : 'h-6';
  const dotSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const dotOff = size === 'sm' ? 'translate-x-0.5' : 'translate-x-1';
  const dotOn = size === 'sm' ? 'translate-x-4' : 'translate-x-5';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={[
        'relative inline-flex items-center rounded-full transition-colors duration-200 shrink-0',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-950',
        trackW,
        trackH,
        checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-zinc-700',
        disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
      ].join(' ')}
    >
      <span
        className={[
          'inline-block bg-white rounded-full shadow-sm transition-transform duration-200',
          dotSize,
          checked ? dotOn : dotOff,
        ].join(' ')}
      />
    </button>
  );
}
