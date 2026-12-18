import React from 'react';
import { Check, Palette, RotateCcw, Sparkles, Type } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import { THEME_PRESETS, useTheme } from '../../context/ThemeContext';

const RADIUS_OPTIONS = [
  { label: 'Sharp', value: 4 },
  { label: 'Soft', value: 8 },
  { label: 'Rounded', value: 12 },
  { label: 'Pill', value: 20 },
];

const BORDER_OPTIONS = [
  { label: 'None', value: 0 },
  { label: 'Thin', value: 1 },
  { label: 'Medium', value: 1.5 },
  { label: 'Bold', value: 2 },
];

const SHADOW_OPTIONS = [
  { label: 'Flat', value: 'none' },
  { label: 'Soft', value: 'soft' },
  { label: 'Elevated', value: 'elevated' },
];

const FONT_OPTIONS = [
  { label: 'Inter', value: 'Inter' },
  { label: 'Plus Jakarta Sans', value: 'Plus Jakarta Sans' },
  { label: 'System Sans', value: 'System' },
];

const SIZE_OPTIONS = [
  { label: 'Compact', value: 15 },
  { label: 'Default', value: 16 },
  { label: 'Large', value: 17 },
];

const COLOR_FIELDS = [
  { key: 'accent', label: 'Accent Color' },
  { key: 'sidebar', label: 'Sidebar Color' },
  { key: 'canvas', label: 'Background' },
  { key: 'surface', label: 'Card Surface' },
  { key: 'edge', label: 'Border Color' },
  { key: 'ink', label: 'Text Color' },
];

export default function ThemePage() {
  const { theme, updateTheme, applyPreset, resetTheme } = useTheme();

  const handleReset = () => {
    resetTheme();
    toast.success('Theme reset to default');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Theme & Style"
        actions={
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-edge bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Default
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-8 space-y-5">
          {/* Presets */}
          <section className="rounded-xl border border-edge bg-surface p-5">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-sm font-semibold text-ink">Color Presets</h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {THEME_PRESETS.map((preset) => {
                const active = theme.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-teal-600 bg-teal-600/[0.05]'
                        : 'border-edge bg-surface hover:bg-canvas'
                    }`}
                  >
                    <div className="relative flex h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-edge">
                      <span
                        className="h-full w-1/2"
                        style={{ backgroundColor: preset.sidebar }}
                      />
                      <span
                        className="h-full w-1/2"
                        style={{ backgroundColor: preset.accent }}
                      />
                      {active && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-white">
                          <Check className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                    <span className="truncate text-xs font-semibold text-ink">
                      {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Custom Colors */}
          <section className="rounded-xl border border-edge bg-surface p-5">
            <div className="mb-4 flex items-center gap-2">
              <Palette className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-sm font-semibold text-ink">Custom Colors</h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
              {COLOR_FIELDS.map((field) => (
                <label
                  key={field.key}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-edge bg-canvas/50 px-3 py-2.5 hover:bg-canvas transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-ink">{field.label}</div>
                    <div className="font-mono text-[11px] uppercase text-muted">
                      {theme[field.key]}
                    </div>
                  </div>
                  <input
                    type="color"
                    value={theme[field.key]}
                    onChange={(e) =>
                      updateTheme({ presetId: 'custom', [field.key]: e.target.value })
                    }
                    className="h-8 w-8 shrink-0 cursor-pointer rounded-md border border-edge bg-transparent p-0"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Borders & Corners */}
          <section className="rounded-xl border border-edge bg-surface p-5 space-y-5">
            <h2 className="font-display text-sm font-semibold text-ink">Borders &amp; Depth</h2>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Corner Radius</span>
                <span className="font-semibold text-teal-600 tabular-nums">{theme.radius}px</span>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-3 sm:grid-cols-4">
                {RADIUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateTheme({ radius: opt.value })}
                    className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                      theme.radius === opt.value
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-edge bg-canvas/60 text-ink hover:bg-canvas'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={0}
                max={24}
                step={2}
                value={theme.radius}
                onChange={(e) => updateTheme({ radius: Number(e.target.value) })}
                className="w-full accent-teal-600"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-xs font-semibold text-ink">Border Width</div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {BORDER_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateTheme({ borderWidth: opt.value })}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors ${
                        theme.borderWidth === opt.value
                          ? 'border-teal-600 bg-teal-600 text-white'
                          : 'border-edge bg-canvas/60 text-ink hover:bg-canvas'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold text-ink">Card Depth</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {SHADOW_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateTheme({ shadowStyle: opt.value })}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors ${
                        theme.shadowStyle === opt.value
                          ? 'border-teal-600 bg-teal-600 text-white'
                          : 'border-edge bg-canvas/60 text-ink hover:bg-canvas'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Typography */}
          <section className="rounded-xl border border-edge bg-surface p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Type className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-sm font-semibold text-ink">Typography</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-xs font-semibold text-ink">Font Family</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {FONT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateTheme({ fontFamily: opt.value })}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors truncate ${
                        theme.fontFamily === opt.value
                          ? 'border-teal-600 bg-teal-600 text-white'
                          : 'border-edge bg-canvas/60 text-ink hover:bg-canvas'
                      }`}
                    >
                      {opt.label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold text-ink">Text Scale</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {SIZE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateTheme({ fontScale: opt.value })}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                        theme.fontScale === opt.value
                          ? 'border-teal-600 bg-teal-600 text-white'
                          : 'border-edge bg-canvas/60 text-ink hover:bg-canvas'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Live Preview */}
        <aside className="lg:col-span-4">
          <div className="sticky top-22 rounded-xl border border-edge bg-surface p-5 space-y-4">
            <h2 className="font-display text-sm font-semibold text-ink">Live Preview</h2>

            <div className="rounded-xl border border-edge bg-canvas p-4 space-y-3">
              <div className="rounded-xl border border-edge bg-surface p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">Active Deals</span>
                  <span className="rounded-md bg-teal-600/12 px-2 py-0.5 text-[11px] font-semibold text-teal-600">
                    Live
                  </span>
                </div>
                <div className="mt-2 font-display text-2xl font-bold text-ink tabular-nums">
                  ₹22.53 Cr
                </div>
              </div>

              <input
                type="text"
                readOnly
                value="Skyline Towers"
                className="h-9 w-full rounded-lg border border-edge bg-surface px-3 text-xs text-ink"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white"
                >
                  Primary
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-lg border border-edge bg-surface px-3 py-2 text-xs font-semibold text-ink"
                >
                  Secondary
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
