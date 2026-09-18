'use client';

import React, { createContext, useContext, useEffect, useState, useTransition } from 'react';
import { Sun, Moon } from 'lucide-react';

export type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  mounted: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
  setTheme: () => {},
  mounted: false,
});

const STORAGE_KEY = 'pantallatv_theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark');
  const [mounted, setMounted] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    // 1. Verificar preferencia guardada
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
      if (saved === 'light' || saved === 'dark') {
        setThemeState(saved);
        applyTheme(saved);
      } else {
        // Preferencia de sistema
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme: Theme = prefersDark ? 'dark' : 'light';
        setThemeState(initialTheme);
        applyTheme(initialTheme);
      }
    } catch {
      applyTheme('dark');
    }
    setMounted(true);
  }, []);

  const applyTheme = (t: Theme) => {
    const root = document.documentElement;
    if (t === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
      root.setAttribute('data-theme', 'dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      root.style.colorScheme = 'light';
    }
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    applyTheme(newTheme);
    try {
      localStorage.setItem(STORAGE_KEY, newTheme);
    } catch {}
  };

  const toggleTheme = () => {
    startTransition(() => {
      const nextTheme = theme === 'dark' ? 'light' : 'dark';
      setTheme(nextTheme);
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

interface ThemeToggleProps {
  className?: string;
  variant?: 'icon' | 'pill' | 'labeled';
  size?: 'sm' | 'md' | 'lg';
}

export function ThemeToggle({ className = '', variant = 'pill', size = 'md' }: ThemeToggleProps) {
  const { theme, toggleTheme, mounted } = useTheme();

  // Evitar hydration mismatch
  if (!mounted) {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-xl bg-zinc-800/40 border border-white/10 opacity-60 ${
          size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-10 h-10' : 'w-9 h-9'
        } ${className}`}
        aria-hidden="true"
      />
    );
  }

  const isDark = theme === 'dark';

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className={`rounded-xl flex items-center justify-center transition-all duration-200 active:scale-95 ${
          isDark
            ? 'bg-zinc-800/80 hover:bg-zinc-700 text-amber-400 border border-white/10 hover:border-amber-400/40'
            : 'bg-white hover:bg-slate-100 text-amber-600 border border-slate-200 shadow-sm hover:border-amber-500/40'
        } ${
          size === 'sm'
            ? 'w-8 h-8'
            : size === 'lg'
            ? 'w-10 h-10'
            : 'w-9 h-9'
        } ${className}`}
        title={isDark ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
        aria-label={isDark ? 'Activar modo claro' : 'Activar modo oscuro'}
      >
        {isDark ? <Sun className="w-4 h-4 transition-transform duration-300 rotate-0" /> : <Moon className="w-4 h-4 transition-transform duration-300" />}
      </button>
    );
  }

  if (variant === 'labeled') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-bold text-xs transition-all duration-200 active:scale-95 ${
          isDark
            ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700'
            : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-sm'
        } ${className}`}
        title={isDark ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
      >
        {isDark ? (
          <>
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span>Modo Claro</span>
          </>
        ) : (
          <>
            <Moon className="w-3.5 h-3.5 text-indigo-600" />
            <span>Modo Oscuro</span>
          </>
        )}
      </button>
    );
  }

  // Variant 'pill' (por defecto)
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 active:scale-95 select-none ${
        isDark
          ? 'bg-zinc-800/90 hover:bg-zinc-700/90 text-zinc-200 border border-white/10 hover:border-amber-400/40'
          : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 shadow-sm hover:border-amber-500/40'
      } ${className}`}
      title={isDark ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
      aria-label={isDark ? 'Activar modo claro' : 'Activar modo oscuro'}
    >
      {isDark ? (
        <>
          <Sun className="w-3.5 h-3.5 text-amber-400 animate-in spin-in-180 duration-300" />
          <span className="text-[11px] font-semibold text-zinc-300 hidden sm:inline">Claro</span>
        </>
      ) : (
        <>
          <Moon className="w-3.5 h-3.5 text-indigo-500 animate-in spin-in-180 duration-300" />
          <span className="text-[11px] font-semibold text-slate-600 hidden sm:inline">Oscuro</span>
        </>
      )}
    </button>
  );
}
