import React, { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'skyvista_theme_v1';

export const THEME_PRESETS = [
  {
    id: 'skyvista',
    name: 'SkyVista Teal',
    accent: '#078C91',
    sidebar: '#0B2038',
    canvas: '#F5F7FA',
    surface: '#FFFFFF',
    edge: '#E7ECF2',
    ink: '#172B45',
    muted: '#758397',
  },
  {
    id: 'ocean',
    name: 'Ocean Blue',
    accent: '#2563EB',
    sidebar: '#0F1E33',
    canvas: '#F4F7FB',
    surface: '#FFFFFF',
    edge: '#E2E8F0',
    ink: '#0F172A',
    muted: '#64748B',
  },
  {
    id: 'emerald',
    name: 'Emerald Luxe',
    accent: '#059669',
    sidebar: '#0C241E',
    canvas: '#F3F7F5',
    surface: '#FFFFFF',
    edge: '#DCE6E1',
    ink: '#102A22',
    muted: '#5F746C',
  },
  {
    id: 'indigo',
    name: 'Indigo Slate',
    accent: '#4F46E5',
    sidebar: '#161B2E',
    canvas: '#F5F6FA',
    surface: '#FFFFFF',
    edge: '#E3E6F0',
    ink: '#1E1B4B',
    muted: '#64748B',
  },
  {
    id: 'amber',
    name: 'Amber Executive',
    accent: '#B45309',
    sidebar: '#1F1B18',
    canvas: '#F8F6F3',
    surface: '#FFFFFF',
    edge: '#EAE4DC',
    ink: '#292524',
    muted: '#78716C',
  },
  {
    id: 'rose',
    name: 'Rose Quartz',
    accent: '#BE123C',
    sidebar: '#211722',
    canvas: '#F9F5F6',
    surface: '#FFFFFF',
    edge: '#EDE2E5',
    ink: '#2E1020',
    muted: '#7A636C',
  },
];

export const DEFAULT_THEME = {
  presetId: 'skyvista',
  accent: '#078C91',
  sidebar: '#0B2038',
  canvas: '#F5F7FA',
  surface: '#FFFFFF',
  edge: '#E7ECF2',
  ink: '#172B45',
  muted: '#758397',
  radius: 12,
  borderWidth: 1,
  fontFamily: 'Inter',
  fontScale: 16,
  shadowStyle: 'soft',
};

function adjustHex(hex, amount) {
  const clean = (hex || '#078C91').replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp(parseInt(clean.slice(0, 2), 16) + amount);
  const g = clamp(parseInt(clean.slice(2, 4), 16) + amount);
  const b = clamp(parseInt(clean.slice(4, 6), 16) + amount);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function applyThemeToDOM(theme) {
  const root = document.documentElement;
  const accentHover = adjustHex(theme.accent, -20);
  const accentMid = adjustHex(theme.accent, -10);
  const accentLight = adjustHex(theme.accent, 36);
  const sidebarDark = adjustHex(theme.sidebar, -8);
  const sidebarLight = adjustHex(theme.sidebar, 14);
  const canvasAlt = adjustHex(theme.canvas, -6);

  root.style.setProperty('--color-teal-600', theme.accent);
  root.style.setProperty('--color-teal-650', accentMid);
  root.style.setProperty('--color-teal-700', accentHover);
  root.style.setProperty('--color-teal-500', accentLight);

  root.style.setProperty('--color-navy-950', theme.sidebar);
  root.style.setProperty('--color-navy-975', sidebarDark);
  root.style.setProperty('--color-navy-900', sidebarLight);

  root.style.setProperty('--color-canvas', theme.canvas);
  root.style.setProperty('--color-canvas-alt', canvasAlt);
  root.style.setProperty('--color-surface', theme.surface);
  root.style.setProperty('--color-edge', theme.edge);
  root.style.setProperty('--color-ink', theme.ink);
  root.style.setProperty('--color-muted', theme.muted);

  root.style.setProperty('--app-radius', `${theme.radius}px`);
  root.style.setProperty('--app-radius-sm', `${Math.max(2, Math.round(theme.radius * 0.65))}px`);
  root.style.setProperty('--app-border-width', `${theme.borderWidth}px`);
  root.style.setProperty(
    '--app-font-family',
    theme.fontFamily === 'System'
      ? "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      : `'${theme.fontFamily}', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
  );
  root.style.fontSize = `${theme.fontScale}px`;
  root.dataset.shadowStyle = theme.shadowStyle || 'soft';
  root.dataset.borderStyle = theme.borderWidth === 0 ? 'none' : 'custom';
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_THEME, ...JSON.parse(saved) };
      }
    } catch {
      // ignore invalid storage
    }
    return DEFAULT_THEME;
  });

  useEffect(() => {
    applyThemeToDOM(theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
    } catch {
      // ignore quota errors
    }
  }, [theme]);

  const updateTheme = (patch) => {
    setTheme((prev) => ({ ...prev, ...patch }));
  };

  const applyPreset = (presetId) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setTheme((prev) => ({
      ...prev,
      presetId: preset.id,
      accent: preset.accent,
      sidebar: preset.sidebar,
      canvas: preset.canvas,
      surface: preset.surface,
      edge: preset.edge,
      ink: preset.ink,
      muted: preset.muted,
    }));
  };

  const resetTheme = () => {
    setTheme(DEFAULT_THEME);
  };

  return (
    <ThemeContext.Provider value={{ theme, updateTheme, applyPreset, resetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
