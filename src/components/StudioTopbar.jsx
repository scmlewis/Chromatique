import React, { useState, useRef, useEffect } from 'react'
import PropTypes from 'prop-types'

const PRIMARY_VIEWS = [
  { id: 'palette', label: 'Canvas' },
  { id: 'visualizer', label: 'UI Preview' },
  { id: 'presets', label: 'Presets' },
  { id: 'harmony', label: 'Harmony' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'contrast', label: 'Contrast' },
]

const MORE_TOOLS = [
  { group: 'Create', items: [
    { id: 'hsl', label: 'HSL Adjuster', desc: 'Fine-tune hue, saturation & lightness' },
    { id: 'tints', label: 'Tints & Shades', desc: 'Generate perceptual tonal scales' },
    { id: 'blender', label: 'Color Blender', desc: 'Mix two colors into smooth ramps' },
  ]},
  { group: 'Analyze & Library', items: [
    { id: 'image', label: 'Image Extractor', desc: 'Pull palettes from any photo' },
    { id: 'blindness', label: 'Color Blindness', desc: 'Simulate vision deficiencies' },
    { id: 'favorites', label: 'Saved Palettes', desc: 'Browse, tag & reload favorites' },
    { id: 'about', label: 'About', desc: 'Studio info & shortcuts' },
  ]},
]

export default function StudioTopbar({
  currentTool,
  onToolChange,
  palette,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onOpenCommandPalette,
  onOpenExport,
  onShare,
  onImport,
  onOpenSettings,
  onOpenHelp,
  favoritesCount,
}) {
  const [moreOpen, setMoreOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const moreRef = useRef(null)

  useEffect(() => {
    function handleOutside(e) {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false)
      }
    }
    if (moreOpen) {
      window.addEventListener('mousedown', handleOutside)
      return () => window.removeEventListener('mousedown', handleOutside)
    }
  }, [moreOpen])

  const isMoreActive = !PRIMARY_VIEWS.some(v => v.id === currentTool)
  const activeMoreLabel = MORE_TOOLS.flatMap(g => g.items).find(i => i.id === currentTool)?.label

  const brandBg = palette && palette.length >= 2
    ? `linear-gradient(135deg, ${palette[0]} 0%, ${palette[1]} 100%)`
    : 'var(--gradient-primary)'

  return (
    <>
      <header className="fixed top-3 inset-x-3 sm:top-4 sm:inset-x-5 z-40 pointer-events-none flex items-center justify-between gap-2">
        {/* LEFT PILL: Brand + Quick Back to Canvas */}
        <div className="pointer-events-auto glass-pill rounded-2xl px-3 py-1.5 flex items-center gap-2.5">
          <button
            onClick={() => onToolChange('palette')}
            className="flex items-center gap-2.5 group focus:outline-none"
            title="Return to Palette Canvas"
          >
            <div
              className="w-6 h-6 rounded-lg shadow-sm ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-105"
              style={{ background: brandBg }}
            />
            <span className="font-semibold text-[14px] tracking-tight text-[var(--color-text-primary)]">
              Chromatique
            </span>
          </button>

          {currentTool !== 'palette' && palette?.length > 0 && (
            <>
              <div className="h-4 w-px bg-[var(--color-glass-border)] hidden sm:block" />
              <button
                onClick={() => onToolChange('palette')}
                className="hidden sm:flex items-center gap-1 group"
                title="Click to return to full-bleed canvas"
              >
                {palette.slice(0, 6).map((c, i) => (
                  <span
                    key={i}
                    className="w-3.5 h-3.5 rounded-full ring-1 ring-white/20 transition-transform group-hover:scale-110"
                    style={{ background: c }}
                  />
                ))}
              </button>
            </>
          )}
        </div>

        {/* CENTER PILL: Floating Mode Switcher (Desktop) */}
        <nav
          aria-label="Studio tools"
          className="pointer-events-auto hidden lg:flex items-center gap-1 glass-pill rounded-2xl p-1"
        >
          {PRIMARY_VIEWS.map((view) => {
            const active = currentTool === view.id
            return (
              <button
                key={view.id}
                onClick={() => onToolChange(view.id)}
                className={`px-3.5 py-1.5 rounded-xl text-[12px] font-medium transition-all duration-150 ${
                  active
                    ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] font-semibold shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/5'
                }`}
              >
                {view.label}
              </button>
            )
          })}

          <div className="relative" ref={moreRef}>
            <button
              onClick={() => setMoreOpen(o => !o)}
              className={`px-3 py-1.5 rounded-xl text-[12px] font-medium flex items-center gap-1.5 transition-all duration-150 ${
                isMoreActive || moreOpen
                  ? 'bg-[var(--color-surface-accent-strong)] text-[var(--color-primary)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/5'
              }`}
              aria-expanded={moreOpen}
            >
              <span>{isMoreActive && activeMoreLabel ? activeMoreLabel : 'Tools'}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform duration-150 ${moreOpen ? 'rotate-180' : ''}`}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {moreOpen && (
              <div className="absolute right-0 mt-2.5 w-72 rounded-2xl p-3 animate-pop z-50 border border-[var(--color-glass-border)] shadow-2xl" style={{ background: '#211A18' }}>
                {MORE_TOOLS.map((section, idx) => (
                  <div key={section.group} className={idx > 0 ? 'mt-3 pt-3 border-t border-[var(--color-border-ghost)]' : ''}>
                    <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-tertiary)]">
                      {section.group}
                    </div>
                    <div className="space-y-0.5">
                      {section.items.map(item => {
                        const active = currentTool === item.id
                        return (
                          <button
                            key={item.id}
                            onClick={() => { onToolChange(item.id); setMoreOpen(false) }}
                            className={`w-full text-left px-2.5 py-2 rounded-xl transition-colors flex items-center justify-between ${
                              active
                                ? 'bg-[var(--color-surface-accent-strong)] text-[var(--color-primary)]'
                                : 'text-[var(--color-text-primary)] hover:bg-white/5'
                            }`}
                          >
                            <div>
                              <div className="text-[12px] font-medium leading-tight">{item.label}</div>
                              <div className="text-[10px] text-[var(--color-text-tertiary)] mt-0.5">{item.desc}</div>
                            </div>
                            {item.id === 'favorites' && favoritesCount > 0 && (
                              <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md bg-[var(--color-surface-accent)] text-[var(--color-primary)]">
                                {favoritesCount}
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* RIGHT PILL: History, Command Palette, Actions */}
        <div className="pointer-events-auto glass-pill rounded-2xl px-1.5 py-1 flex items-center gap-0.5">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="icon-btn disabled:opacity-30"
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7v6h6" />
              <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
            </svg>
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="icon-btn disabled:opacity-30"
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 7v6h-6" />
              <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
            </svg>
          </button>

          <div className="h-4 w-px bg-[var(--color-glass-border)] mx-1 hidden sm:block" />

          <button
            onClick={onOpenCommandPalette}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/5 transition-colors"
            title="Command Palette (Ctrl+K)"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-white/5 border border-white/10 text-[var(--color-text-tertiary)]">⌘K</kbd>
          </button>

          {onOpenExport && (
            <button className="icon-btn" onClick={onOpenExport} title="Export Palette Code" aria-label="Export">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </button>
          )}
          <button className="icon-btn hidden sm:inline-flex" onClick={onImport} title="Import JSON Palette" aria-label="Import">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </button>
          <button className="icon-btn" onClick={onShare} title="Copy share link (S)" aria-label="Share">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </button>
          <button className="icon-btn hidden md:inline-flex" onClick={onOpenSettings} title="Settings" aria-label="Settings">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
          <button className="icon-btn hidden md:inline-flex" onClick={onOpenHelp} title="Help & Shortcuts" aria-label="Help">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </button>

          {/* Mobile Tool Drawer Trigger */}
          <button
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden icon-btn"
            aria-label="Open menu"
            title="Tools Menu"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>
      </header>

      {/* MOBILE GLASS SHEET MENU */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] h-full glass-drawer p-5 flex flex-col overflow-y-auto animate-fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--color-border-ghost)]">
              <span className="font-semibold text-sm text-[var(--color-text-primary)]">Studio Tools</span>
              <button onClick={() => setMobileNavOpen(false)} className="icon-btn" aria-label="Close menu">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>

            <div className="mt-4 space-y-1">
              {PRIMARY_VIEWS.map(v => (
                <button
                  key={v.id}
                  onClick={() => { onToolChange(v.id); setMobileNavOpen(false) }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    currentTool === v.id
                      ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] font-semibold'
                      : 'text-[var(--color-text-secondary)] hover:bg-white/5 hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            {MORE_TOOLS.map(section => (
              <div key={section.group} className="mt-5 pt-4 border-t border-[var(--color-border-ghost)]">
                <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-tertiary)]">
                  {section.group}
                </div>
                <div className="space-y-1">
                  {section.items.map(item => (
                    <button
                      key={item.id}
                      onClick={() => { onToolChange(item.id); setMobileNavOpen(false) }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                        currentTool === item.id
                          ? 'bg-[var(--color-surface-accent-strong)] text-[var(--color-primary)] font-medium'
                          : 'text-[var(--color-text-secondary)] hover:bg-white/5 hover:text-[var(--color-text-primary)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-auto pt-4 border-t border-[var(--color-border-ghost)] flex items-center gap-2">
              <button onClick={() => { onOpenSettings(); setMobileNavOpen(false) }} className="btn btn-outline flex-1 text-xs">Settings</button>
              <button onClick={() => { onOpenHelp(); setMobileNavOpen(false) }} className="btn btn-outline flex-1 text-xs">Help</button>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}

StudioTopbar.propTypes = {
  currentTool: PropTypes.string.isRequired,
  onToolChange: PropTypes.func.isRequired,
  palette: PropTypes.arrayOf(PropTypes.string),
  canUndo: PropTypes.bool,
  canRedo: PropTypes.bool,
  onUndo: PropTypes.func,
  onRedo: PropTypes.func,
  onOpenCommandPalette: PropTypes.func,
  onShare: PropTypes.func,
  onImport: PropTypes.func,
  onOpenSettings: PropTypes.func,
  onOpenHelp: PropTypes.func,
  favoritesCount: PropTypes.number,
}
