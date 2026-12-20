import React, { useState, useEffect, useMemo, useRef } from 'react'
import PropTypes from 'prop-types'

export default function CommandPalette({
  isOpen,
  onClose,
  onSelectTool,
  onGenerate,
  onOpenExport,
  onShare,
  onOpenSettings,
  onOpenHelp,
}) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef(null)

  const commands = useMemo(() => [
    { id: 'act-generate', group: 'Actions', label: 'Generate New Palette', hint: 'Space', run: () => onGenerate?.() },
    { id: 'act-export', group: 'Actions', label: 'Export Palette Code (CSS / Tailwind / JSON)', hint: 'Export', run: () => onOpenExport?.() },
    { id: 'act-share', group: 'Actions', label: 'Copy Shareable Palette Link', hint: 'S', run: () => onShare?.() },
    { id: 'tool-palette', group: 'Studio Views', label: 'Full-Bleed Palette Canvas', hint: 'Canvas', run: () => onSelectTool('palette') },
    { id: 'tool-visualizer', group: 'Studio Views', label: 'Live UI Previewer (Visualizer)', hint: 'Mockups', run: () => onSelectTool('visualizer') },
    { id: 'tool-harmony', group: 'Studio Views', label: 'Interactive Harmony Wheel', hint: 'Color Wheel', run: () => onSelectTool('harmony') },
    { id: 'tool-gradient', group: 'Studio Views', label: 'Gradient & Mesh Maker', hint: 'CSS', run: () => onSelectTool('gradient') },
    { id: 'tool-contrast', group: 'Studio Views', label: 'Contrast Matrix & Auto-Fix', hint: 'WCAG', run: () => onSelectTool('contrast') },
    { id: 'tool-hsl', group: 'Tools', label: 'HSL Adjuster', hint: 'Sliders', run: () => onSelectTool('hsl') },
    { id: 'tool-tints', group: 'Tools', label: 'Tints & Shades Scale', hint: 'Scale', run: () => onSelectTool('tints') },
    { id: 'tool-blender', group: 'Tools', label: 'Color Blender', hint: 'Mix', run: () => onSelectTool('blender') },
    { id: 'tool-image', group: 'Tools', label: 'Image Color Extractor', hint: 'Upload', run: () => onSelectTool('image') },
    { id: 'tool-blindness', group: 'Tools', label: 'Color Blindness Simulator', hint: 'A11y', run: () => onSelectTool('blindness') },
    { id: 'tool-presets', group: 'Tools', label: 'Industry Presets', hint: 'Library', run: () => onSelectTool('presets') },
    { id: 'tool-favorites', group: 'Library', label: 'Saved Palettes', hint: 'Favorites', run: () => onSelectTool('favorites') },
    { id: 'act-settings', group: 'Preferences', label: 'Open Studio Settings', hint: 'Prefs', run: () => onOpenSettings?.() },
    { id: 'act-help', group: 'Preferences', label: 'Keyboard Shortcuts & Help', hint: '?', run: () => onOpenHelp?.() },
  ], [onGenerate, onOpenExport, onShare, onSelectTool, onOpenSettings, onOpenHelp])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(c =>
      c.label.toLowerCase().includes(q) ||
      c.group.toLowerCase().includes(q) ||
      c.hint.toLowerCase().includes(q)
    )
  }, [commands, query])

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setActiveIdx(0)
      setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [isOpen])

  useEffect(() => {
    setActiveIdx(0)
  }, [query])

  if (!isOpen) return null

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx(i => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx(i => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault()
      filtered[activeIdx].run()
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg glass-pill rounded-2xl overflow-hidden animate-pop"
        style={{ background: 'var(--color-surface-glass-strong)' }}
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--color-border-ghost)]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--color-primary)] shrink-0">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to tool, generate, export..."
            className="flex-1 bg-transparent border-0 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] outline-none p-0"
            aria-label="Command palette search"
          />
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[var(--color-text-tertiary)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
          {filtered.length > 0 ? filtered.map((cmd, idx) => (
            <button
              key={cmd.id}
              onClick={() => { cmd.run(); onClose() }}
              onMouseEnter={() => setActiveIdx(idx)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors ${
                idx === activeIdx
                  ? 'bg-[var(--color-surface-accent-strong)] text-[var(--color-primary)]'
                  : 'text-[var(--color-text-primary)] hover:bg-white/5'
              }`}
            >
              <div>
                <div className="text-xs font-medium">{cmd.label}</div>
                <div className="text-[10px] text-[var(--color-text-tertiary)]">{cmd.group}</div>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-black/25 text-[var(--color-text-secondary)]">
                {cmd.hint}
              </span>
            </button>
          )) : (
            <div className="py-8 text-center text-xs text-[var(--color-text-tertiary)]">
              No matching commands
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

CommandPalette.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSelectTool: PropTypes.func.isRequired,
  onGenerate: PropTypes.func,
  onShare: PropTypes.func,
  onOpenSettings: PropTypes.func,
  onOpenHelp: PropTypes.func,
}
