'use client';

import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  /** Accessible label (aria-label) */
  label?: string;
}

/**
 * Animated pill toggle switch — replaces native <input type="checkbox">
 * for important boolean controls in the admin panel.
 *
 * Usage:
 *   <ToggleSwitch checked={screen.qrEnabled} onChange={(v) => handleUpdate({ qrEnabled: v })} />
 */
export function ToggleSwitch({ checked, onChange, disabled = false, size = 'md', label }: ToggleSwitchProps) {
  const trackW = size === 'sm' ? 'w-8' : 'w-11';
  const trackH = size === 'sm' ? 'h-4' : 'h-6';
  const dotSize = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4';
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
        'relative inline-flex items-center rounded-full transition-colors duration-200',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
        trackW,
        trackH,
        checked ? 'bg-amber-500' : 'bg-zinc-700',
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
