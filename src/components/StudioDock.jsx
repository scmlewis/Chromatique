import React from 'react'
import PropTypes from 'prop-types'

const HARMONY_MODES = [
  { id: 'random', label: 'Random' },
  { id: 'analogous', label: 'Analogous' },
  { id: 'complementary', label: 'Complementary' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'split-complementary', label: 'Split-Comp' },
  { id: 'tetradic', label: 'Tetradic' },
  { id: 'monochromatic', label: 'Monochrome' },
]

export default function StudioDock({
  count,
  onChangeCount,
  genMode,
  onChangeGenMode,
  onGenerate,
  isGenerating,
  onOpenVisualizer,
  onOpenSave,
  onOpenExport,
}) {
  return (
    <div className="fixed bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-24px)] sm:w-auto max-w-[96vw] pointer-events-auto">
      <div className="glass-pill rounded-2xl px-2 sm:px-3.5 py-1.5 sm:py-2 flex items-center gap-1 sm:gap-2.5 justify-between sm:justify-center">
        {/* Swatch Count Stepper */}
        <div className="flex items-center gap-1 bg-black/25 rounded-xl p-0.5 border border-white/5">
          <button
            onClick={() => onChangeCount(Math.max(2, count - 1))}
            disabled={count <= 2}
            aria-label="Decrease color count"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/10 disabled:opacity-30 transition-colors text-sm font-semibold"
          >
            −
          </button>
          <span className="w-6 text-center font-mono tabular-nums text-xs font-semibold text-[var(--color-text-primary)]" title="Number of colors">
            {count}
          </span>
          <button
            onClick={() => onChangeCount(Math.min(10, count + 1))}
            disabled={count >= 10}
            aria-label="Increase color count"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/10 disabled:opacity-30 transition-colors text-sm font-semibold"
          >
            +
          </button>
        </div>

        {/* Harmony Method (available on mobile & desktop) */}
        <select
          aria-label="Generation method"
          value={genMode}
          onChange={(e) => onChangeGenMode(e.target.value)}
          className="bg-black/25 text-[var(--color-text-primary)] text-[11px] sm:text-xs font-medium rounded-xl px-2 sm:px-2.5 py-1.5 border border-white/10 outline-none focus:border-[var(--color-primary)] cursor-pointer max-w-[84px] sm:max-w-none"
        >
          {HARMONY_MODES.map(m => (
            <option key={m.id} value={m.id} style={{ background: '#211a18', color: '#f0ebe9' }}>
              {m.label}
            </option>
          ))}
        </select>

        <div className="h-5 w-px bg-[var(--color-glass-border)] hidden sm:block" />

        {/* Primary Generate CTA */}
        <button
          onClick={() => onGenerate && onGenerate()}
          disabled={isGenerating}
          className="btn btn-primary rounded-xl px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 shadow-sm"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={isGenerating ? 'animate-spin' : ''}>
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          <span>{isGenerating ? 'Mixing...' : 'Generate'}</span>
          <kbd className="hidden md:inline font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/20 text-[var(--color-on-primary)]">
            Space
          </kbd>
        </button>

        {/* Secondary Actions */}
        <button
          onClick={onOpenVisualizer}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--color-text-primary)] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          title="Preview this palette on live UI mockups"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
          </svg>
          <span>Preview UI</span>
        </button>

        <button
          onClick={onOpenSave}
          className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/10 transition-colors"
          title="Save palette to favorites"
        >
          Save
        </button>
        <button
          onClick={onOpenExport}
          className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/10 transition-colors"
          title="Export palette code & assets"
        >
          Export
        </button>
      </div>
    </div>
  )
}

StudioDock.propTypes = {
  count: PropTypes.number.isRequired,
  onChangeCount: PropTypes.func.isRequired,
  genMode: PropTypes.string.isRequired,
  onChangeGenMode: PropTypes.func.isRequired,
  onGenerate: PropTypes.func,
  isGenerating: PropTypes.bool,
  onOpenVisualizer: PropTypes.func,
  onOpenSave: PropTypes.func,
  onOpenExport: PropTypes.func,
}
