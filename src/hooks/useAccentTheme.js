import { useState, useEffect, useCallback } from 'react';

const ACCENT_STORAGE_KEY = 'ebt_glass_accent_v1';

export const ACCENT_PRESETS = [
  {
    id: 'indigo',
    name: 'Indigo Violet',
    primary: '#4f46e5',
    hover: '#4338ca',
    soft: 'rgba(79, 70, 229, 0.14)',
    glow: 'rgba(99, 102, 241, 0.35)',
    darkText: '#a5b4fc',
  },
  {
    id: 'cyan',
    name: 'Electric Cyan',
    primary: '#0284c7',
    hover: '#0369a1',
    soft: 'rgba(14, 165, 233, 0.14)',
    glow: 'rgba(56, 189, 248, 0.35)',
    darkText: '#7dd3fc',
  },
  {
    id: 'violet',
    name: 'Neon Orchid',
    primary: '#7c3aed',
    hover: '#6d28d9',
    soft: 'rgba(139, 92, 246, 0.14)',
    glow: 'rgba(167, 139, 250, 0.35)',
    darkText: '#c4b5fd',
  },
  {
    id: 'rose',
    name: 'Sunset Coral',
    primary: '#e11d48',
    hover: '#be123c',
    soft: 'rgba(244, 63, 94, 0.14)',
    glow: 'rgba(251, 113, 133, 0.35)',
    darkText: '#fda4af',
  },
  {
    id: 'amber',
    name: 'Solar Amber',
    primary: '#d97706',
    hover: '#b45309',
    soft: 'rgba(245, 158, 11, 0.16)',
    glow: 'rgba(251, 191, 36, 0.35)',
    darkText: '#fcd34d',
  },
];

function hexToRgba(hex, alpha) {
  const clean = (hex || '').replace('#', '');
  if (clean.length !== 6) return `rgba(79, 70, 229, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) {
    return `rgba(79, 70, 229, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function useAccentTheme() {
  const [accent, setAccent] = useState(() => {
    try {
      const saved = window.localStorage.getItem(ACCENT_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return ACCENT_PRESETS[0];
  });

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent-primary', accent.primary);
    root.style.setProperty('--accent-hover', accent.hover || accent.primary);
    root.style.setProperty(
      '--accent-soft',
      accent.soft || hexToRgba(accent.primary, 0.14)
    );
    root.style.setProperty(
      '--accent-glow',
      accent.glow || hexToRgba(accent.primary, 0.35)
    );
    root.style.setProperty('--accent-dark-text', accent.darkText || '#a5b4fc');

    try {
      window.localStorage.setItem(ACCENT_STORAGE_KEY, JSON.stringify(accent));
    } catch {
      // ignore
    }
  }, [accent]);

  const selectPreset = useCallback((preset) => {
    setAccent(preset);
  }, []);

  const setCustomHex = useCallback((hex) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    setAccent({
      id: 'custom',
      name: `Custom (${hex.toUpperCase()})`,
      primary: hex,
      hover: hex,
      soft: hexToRgba(hex, 0.15),
      glow: hexToRgba(hex, 0.36),
      darkText: hex,
    });
  }, []);

  return {
    accent,
    presets: ACCENT_PRESETS,
    selectPreset,
    setCustomHex,
  };
}
