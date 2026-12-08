import React, { useState, useMemo } from 'react'
import { PRESET_CATEGORIES } from '../data/presetPalettes'
import { getColorName } from '../utils/colorNames'

export default function PresetPalettes({ onApplyPalette, onCopyHex }) {
  const [activeCategory, setActiveCategory] = useState(PRESET_CATEGORIES[0].id)
  const [search, setSearch] = useState('')
  const [copiedColor, setCopiedColor] = useState(null)

  const category = PRESET_CATEGORIES.find(c => c.id === activeCategory) || PRESET_CATEGORIES[0]

  const displayedPalettes = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return category.palettes.map(p => ({ ...p, categoryLabel: category.label }))
    return PRESET_CATEGORIES.flatMap(cat =>
      cat.palettes
        .filter(p =>
          p.name.toLowerCase().includes(q) ||
          (p.tag && p.tag.toLowerCase().includes(q)) ||
          cat.label.toLowerCase().includes(q)
        )
        .map(p => ({ ...p, categoryLabel: cat.label }))
    )
  }, [category, search])

  async function handleCopyColor(hex) {
    try {
      await navigator.clipboard.writeText(hex)
      if (onCopyHex) onCopyHex(hex)
      setCopiedColor(hex)
      setTimeout(() => setCopiedColor(null), 1200)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Category Tabs + Search */}
      <div className="panel p-4 rounded-2xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {PRESET_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => { setActiveCategory(cat.id); setSearch('') }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  !search && activeCategory === cat.id
                    ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-container)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Catppuccin, Bauhaus, Nord..."
            className="input-field w-full sm:w-64 text-xs"
            aria-label="Search preset palettes"
          />
        </div>
        <p className="text-xs text-[var(--color-text-secondary)]">
          {search
            ? `Showing ${displayedPalettes.length} preset${displayedPalettes.length === 1 ? '' : 's'} matching "${search}"`
            : category.description}
        </p>
      </div>

      {/* Palettes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedPalettes.map((preset, i) => (
          <div
            key={`${preset.name}-${i}`}
            className="panel p-0 rounded-2xl overflow-hidden hover:border-[var(--color-border-accent)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer group flex flex-col"
            onClick={() => onApplyPalette && onApplyPalette(preset.colors)}
          >
            {/* Color Strip */}
            <div className="flex h-24">
              {preset.colors.map((c, ci) => (
                <div
                  key={ci}
                  className="flex-1 relative group/swatch transition-all duration-200 hover:flex-[1.5]"
                  style={{ background: c }}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); handleCopyColor(c) }}
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/swatch:opacity-100 transition-opacity"
                    title={`Copy ${c}`}
                  >
                    <span className="text-[10px] font-mono tabular-nums font-bold px-1.5 py-0.5 rounded bg-black/70 text-white backdrop-blur-sm">
                      {copiedColor === c ? '✓' : c}
                    </span>
                  </button>
                </div>
              ))}
            </div>

            {/* Info */}
            <div className="p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--color-text-primary)] truncate">{preset.name}</span>
                  {preset.tag && (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[var(--color-surface-accent)] text-[var(--color-primary)] shrink-0">
                      {preset.tag}
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-[var(--color-text-tertiary)] mt-1 truncate">
                  {preset.colors.map(c => getColorName(c)).join(' · ')}
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); onApplyPalette && onApplyPalette(preset.colors) }}
                className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg bg-[var(--color-surface-accent)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-on-primary)] transition-colors shrink-0"
              >
                Apply
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
