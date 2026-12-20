import React, { useState } from 'react'
import PropTypes from 'prop-types'
import HSLPanel from './HSLPanel'
import HarmonyPanel from './HarmonyPanel'
import BlindnessSimulator from './BlindnessSimulator'
import GradientPanel from './GradientPanel'
import ImageUploader from './ImageUploader'
import ContrastChecker from './ContrastChecker'
import TintShadeGenerator from './TintShadeGenerator'
import ColorBlender from './ColorBlender'
import PresetPalettes from './PresetPalettes'
import AboutPanel from './AboutPanel'
import PaletteCard from './PaletteCard'
import StudioDock from './StudioDock'
import UIVisualizer from './UIVisualizer'
import ExportModal from './ExportModal'

export default function TabContents(props) {
  const {
    tab,
    onToolChange,
    palette,
    locks,
    favorites,
    onToggleLock,
    onUpdateColor,
    onReorderPalette,
    onInsertColorAt,
    onRemoveColorAt,
    onCopy,
    onSaveFavorite,
    onExportJSON,
    onOpenExport,
    onLoadFavorite,
    onRemoveFavorite,
    onRenameFavorite,
    onGeneratePalette,
    count,
    setCount,
    genMode,
    setGenMode,
    settings,
    onApplyPalette,
    isGenerating,
  } = props

  const [copiedFav, setCopiedFav] = useState(null)
  const [openMenuFav, setOpenMenuFav] = useState(null)
  const [renamingId, setRenamingId] = useState(null)
  const [renamingText, setRenamingText] = useState('')
  const [extractedColors, setExtractedColors] = useState([])
  const [extractedName, setExtractedName] = useState('')
  const [showLoadConfirm, setShowLoadConfirm] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showExportModal, setShowExportModal] = useState(false)
  const [modalColors, setModalColors] = useState([])
  const [modalName, setModalName] = useState('')
  const [modalTags, setModalTags] = useState('')
  const [filterTag, setFilterTag] = useState('')
  const [dragIdx, setDragIdx] = useState(null)
  const [dragOverIdx, setDragOverIdx] = useState(null)

  const allTags = Array.from(new Set((favorites || []).flatMap(f => f.tags || []))).sort()

  const filteredFavorites = (favorites || [])
    .filter(f => {
      if (!searchQuery) return true
      const q = searchQuery.toLowerCase()
      return (
        f.name?.toLowerCase().includes(q) ||
        f.colors.some(c => c.toLowerCase().includes(q)) ||
        f.tags?.some(t => t.toLowerCase().includes(q))
      )
    })
    .filter(f => !filterTag || (f.tags && f.tags.includes(filterTag)))
    .sort((a, b) => {
      if (sortBy === 'newest') return (b.createdAt || b.id) - (a.createdAt || a.id)
      if (sortBy === 'oldest') return (a.createdAt || a.id) - (b.createdAt || b.id)
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '')
      return 0
    })

  function downloadPalettePNG(colors, filename) {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const size = 240
    canvas.width = colors.length * size
    canvas.height = size
    colors.forEach((color, i) => {
      ctx.fillStyle = color
      ctx.fillRect(i * size, 0, size, size)
    })
    const link = document.createElement('a')
    link.download = `${filename}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  function handleMoveColor(index, direction) {
    if (direction === 'up' && index > 0) {
      onReorderPalette(index, index - 1)
    } else if (direction === 'down' && index < palette.length - 1) {
      onReorderPalette(index, index + 1)
    }
  }

  function headerFor(tabKey) {
    switch (tabKey) {
      case 'visualizer':
        return { title: 'Live UI Previewer', desc: 'Test your active palette on real interactive interfaces and shuffle roles live.' }
      case 'hsl':
        return { title: 'HSL Adjuster', desc: 'Fine-tune your colors using Hue, Saturation, and Lightness sliders.' }
      case 'palette':
        return { title: 'Palette Studio', desc: 'Generate, lock, drag, and refine colors on a full-bleed canvas.' }
      case 'harmony':
        return { title: 'Interactive Harmony Wheel', desc: 'Drag the hue ring to explore geometric color relationships in real time.' }
      case 'blindness':
        return { title: 'Accessibility Simulator', desc: 'Preview how your palette appears under different color vision deficiencies.' }
      case 'gradient':
        return { title: 'Gradient & Mesh Maker', desc: 'Craft linear, radial, conic, and mesh gradients with OKLCH interpolation.' }
      case 'favorites':
        return { title: 'Saved Palettes', desc: 'Your curated collection of palettes, searchable and ready to export.' }
      case 'image':
        return { title: 'Image Extractor', desc: 'Drop any image to pull its dominant palette directly into the studio.' }
      case 'contrast':
        return { title: 'Contrast Matrix & Auto-Fix', desc: 'Audit WCAG AA/AAA compliance across your entire palette and auto-fix contrast.' }
      case 'tints':
        return { title: 'Tints & Shades', desc: 'Generate a full perceptual tonal scale from any base color.' }
      case 'blender':
        return { title: 'Color Blender', desc: 'Mix two colors together and generate smooth blend ramps.' }
      case 'presets':
        return { title: 'Acclaimed & Industry Presets', desc: 'Iconic editor themes, timeless art movements, cinema palettes, and industry-ready sets.' }
      case 'about':
        return { title: 'About Chromatique', desc: 'Studio details, philosophy, and keyboard shortcuts.' }
      default:
        return { title: 'Tool', desc: '' }
    }
  }

  const h = headerFor(tab)

  return (
    <>
      {/* ================================================================
          HERO MODE: FULL-BLEED CANVAS PALETTE STUDIO
         ================================================================ */}
      {tab === 'palette' ? (
        <section id="panel-palette" role="tabpanel" className="relative w-full min-h-[100dvh] md:h-[100dvh] pt-16 pb-28 md:pt-0 md:pb-0 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
          {palette && palette.length > 0 ? (
            palette.map((c, i) => {
              const isHighCount = palette.length > 6
              const canInsert = palette.length < 10 && i < palette.length - 1
              return (
                <div
                  key={`palette-card-${i}`}
                  className="relative flex-1 min-h-[132px] md:min-h-0 md:h-full md:min-w-[56px] transition-all duration-300"
                >
                  <PaletteCard
                    color={c}
                    locked={!!(locks && locks[i])}
                    onToggleLock={() => onToggleLock(i)}
                    onColorChange={(newColor) => onUpdateColor && onUpdateColor(i, newColor)}
                    onCopy={() => onCopy(c)}
                    delay={i * 35}
                    settings={settings}
                    isCompact={isHighCount}
                    onMoveUp={i > 0 ? () => handleMoveColor(i, 'up') : null}
                    onMoveDown={i < palette.length - 1 ? () => handleMoveColor(i, 'down') : null}
                    canRemove={palette.length > 2}
                    onRemove={onRemoveColorAt ? () => onRemoveColorAt(i) : null}
                    isDragging={dragIdx === i}
                    isDragOver={dragOverIdx === i && dragIdx !== i}
                    onDragStart={() => setDragIdx(i)}
                    onDragOver={(e) => { e.preventDefault(); setDragOverIdx(i) }}
                    onDragLeave={() => setDragOverIdx(null)}
                    onDrop={(e) => {
                      e.preventDefault()
                      if (dragIdx !== null && dragIdx !== i && onReorderPalette) {
                        onReorderPalette(dragIdx, i)
                      }
                      setDragIdx(null)
                      setDragOverIdx(null)
                    }}
                    onDragEnd={() => { setDragIdx(null); setDragOverIdx(null) }}
                  />

                  {/* HOVER INSERT-BETWEEN '+' BUTTON (OKLCH Midpoint) */}
                  {canInsert && onInsertColorAt && (
                    <div className="hidden md:flex absolute top-1/2 -right-4 -translate-y-1/2 z-20 w-8 h-24 items-center justify-center group/ins">
                      <button
                        onClick={(e) => { e.stopPropagation(); onInsertColorAt(i) }}
                        aria-label={`Insert color between swatch ${i + 1} and ${i + 2}`}
                        title="Insert blended color here"
                        className="w-7 h-7 rounded-full glass-pill text-[var(--color-text-primary)] flex items-center justify-center opacity-0 group-hover/ins:opacity-100 focus:opacity-100 transition-all duration-150 hover:scale-110 active:scale-95 text-sm font-bold"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              )
            })
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 bg-[var(--color-surface-base)] text-[var(--color-text-secondary)]">
              <div className="w-12 h-12 rounded-2xl mb-4 border border-[var(--color-border-accent)] bg-[var(--color-surface-accent)] flex items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="3" /><line x1="9" y1="3" x2="9" y2="21" /><line x1="15" y1="3" x2="15" y2="21" />
                </svg>
              </div>
              <p className="text-sm font-medium text-[var(--color-text-primary)]">No colors generated yet.</p>
              <button onClick={() => onGeneratePalette && onGeneratePalette()} className="btn btn-primary mt-4 text-xs">
                Generate Palette
              </button>
            </div>
          )}

          {/* FLOATING STUDIO DOCK */}
          <StudioDock
            count={count}
            onChangeCount={setCount}
            genMode={genMode}
            onChangeGenMode={setGenMode}
            onGenerate={onGeneratePalette}
            isGenerating={isGenerating}
            onOpenVisualizer={() => onToolChange && onToolChange('visualizer')}
            onOpenSave={() => { setModalColors(palette); setModalName(''); setShowSaveModal(true) }}
            onOpenExport={() => { setModalColors(palette); setShowExportModal(true) }}
          />
        </section>
      ) : (
        /* ================================================================
           SECONDARY STUDIO VIEWS: FLOATING GLASS WORKBENCH OVER AMBIENT CANVAS
           ================================================================ */
        <div className="relative min-h-[100dvh] w-full pt-20 pb-12 px-4 sm:px-6 lg:px-10 overflow-y-auto animate-fade-in">
          <div className="max-w-6xl mx-auto">
            {/* Compact Studio Sheet Header */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">{h.title}</h2>
                {h.desc && (
                  <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-1 max-w-2xl">{h.desc}</p>
                )}
              </div>
              <button
                onClick={() => onToolChange && onToolChange('palette')}
                className="glass-pill rounded-xl px-3.5 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-accent)] transition-all flex items-center gap-2"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
                </svg>
                <span>Back to Canvas</span>
              </button>
            </div>

            {tab === 'visualizer' && (
              <section id="panel-visualizer" role="tabpanel">
                <UIVisualizer
                  palette={palette}
                  onCopyHex={onCopy}
                  onOpenExport={() => {
                    if (onOpenExport) onOpenExport()
                    else { setModalColors(palette); setShowExportModal(true) }
                  }}
                />
              </section>
            )}

            {tab === 'hsl' && (
              <section id="panel-hsl" role="tabpanel">
                <HSLPanel
                  onRequestSave={(colors) => { setModalColors(colors); setModalName(''); setShowSaveModal(true) }}
                  onRequestExport={(colors) => { setModalColors(colors); setShowExportModal(true) }}
                  onCopyHex={onCopy}
                  settings={settings}
                />
              </section>
            )}

            {tab === 'image' && (
              <section id="panel-image" role="tabpanel" className="mb-8">
                <ImageUploader onExtract={(cols) => { setExtractedColors(cols); setExtractedName('') }} />
                {extractedColors && extractedColors.length > 0 && (
                  <div className="mt-6 panel p-6 animate-pop">
                    <h3 className="text-base font-bold text-[var(--color-text-primary)] mb-4">Extracted Colors</h3>
                    <div className="flex gap-3 flex-wrap mb-5">
                      {extractedColors.map((c, i) => (
                        <button
                          key={i}
                          onClick={() => onCopy && onCopy(c)}
                          className="w-16 h-16 rounded-xl shadow-md cursor-pointer hover:scale-105 transition-transform ring-1 ring-white/15"
                          style={{ background: c }}
                          title={`Copy ${c}`}
                        />
                      ))}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                      <div className="flex-1 w-full">
                        <label className="text-[11px] font-semibold text-[var(--color-primary)] uppercase tracking-wider mb-1.5 block">Palette Name</label>
                        <input value={extractedName} onChange={e => setExtractedName(e.target.value)} placeholder="Summer Sunset, Kyoto Dusk..." className="input-field w-full" />
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <button className="btn btn-primary px-4 py-2.5 flex-1 sm:flex-none text-xs" onClick={() => { onApplyPalette && onApplyPalette(extractedColors); onToolChange && onToolChange('palette') }}>
                          Apply to Canvas
                        </button>
                        <button className="btn btn-outline px-4 py-2.5 flex-1 sm:flex-none text-xs" onClick={() => { onSaveFavorite && onSaveFavorite(extractedColors, extractedName); setExtractedColors([]); setExtractedName('') }}>
                          Save Favorite
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {tab === 'harmony' && (
              <section id="panel-harmony" role="tabpanel">
                <HarmonyPanel
                  baseColor={palette[0] || '#ffb4a4'}
                  onApplyPalette={(colors) => { onApplyPalette(colors); onToolChange('palette') }}
                  onSaveFavorite={onSaveFavorite}
                  onCopyHex={onCopy}
                />
              </section>
            )}

            {tab === 'blindness' && (
              <section id="panel-blindness" role="tabpanel">
                <BlindnessSimulator palette={palette} />
              </section>
            )}

            {tab === 'gradient' && (
              <section id="panel-gradient" role="tabpanel">
                <GradientPanel palette={palette} onCopyHex={onCopy} />
              </section>
            )}

            {tab === 'contrast' && (
              <section id="panel-contrast" role="tabpanel">
                <ContrastChecker palette={palette} onCopyHex={onCopy} onUpdateColor={onUpdateColor} />
              </section>
            )}

            {tab === 'tints' && (
              <section id="panel-tints" role="tabpanel">
                <TintShadeGenerator palette={palette} onCopyHex={onCopy} onSaveFavorite={onSaveFavorite} />
              </section>
            )}

            {tab === 'blender' && (
              <section id="panel-blender" role="tabpanel">
                <ColorBlender palette={palette} onCopyHex={onCopy} onSaveFavorite={onSaveFavorite} />
              </section>
            )}

            {tab === 'presets' && (
              <section id="panel-presets" role="tabpanel">
                <PresetPalettes onApplyPalette={(cols) => { onApplyPalette(cols); onToolChange('palette') }} onCopyHex={onCopy} />
              </section>
            )}

            {tab === 'about' && <AboutPanel />}

            {tab === 'favorites' && (
              <section id="panel-favorites" role="tabpanel" aria-label="Favorites" className="mb-8">
                {favorites && favorites.length > 0 && (
                  <div className="mb-4 flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search palettes by name, tag, or hex..."
                        className="input-field w-full pl-9"
                      />
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute left-3 top-3 text-[var(--color-text-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field cursor-pointer">
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="name">Name (A-Z)</option>
                    </select>
                  </div>
                )}

                {allTags.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2 items-center">
                    <button onClick={() => setFilterTag('')} className={`tag-chip ${!filterTag ? 'tag-chip-active' : ''}`}>All</button>
                    {allTags.map(tag => (
                      <button key={tag} onClick={() => setFilterTag(filterTag === tag ? '' : tag)} className={`tag-chip ${filterTag === tag ? 'tag-chip-active' : ''}`}>
                        {tag}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredFavorites.length > 0 ? filteredFavorites.map(f => (
                    <div key={f.id} className="fav-card" onClick={() => setShowLoadConfirm(f)}>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="min-w-0 flex-1">
                          {renamingId === f.id ? (
                            <div className="flex gap-1.5 items-center" onClick={e => e.stopPropagation()}>
                              <input
                                type="text"
                                value={renamingText}
                                onChange={(e) => setRenamingText(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') { onRenameFavorite(f.id, renamingText); setRenamingId(null) }
                                  else if (e.key === 'Escape') setRenamingId(null)
                                }}
                                className="input-field text-xs py-1 flex-1"
                                autoFocus
                              />
                              <button onClick={() => { onRenameFavorite(f.id, renamingText); setRenamingId(null) }} className="btn btn-primary text-xs px-2 py-1">✓</button>
                            </div>
                          ) : (
                            <>
                              <div className="text-label truncate">{f.name || 'Saved Palette'}</div>
                              <div className="text-caption mt-0.5">{new Date(Number(f.createdAt || f.id)).toLocaleDateString()}</div>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => { setRenamingId(f.id); setRenamingText(f.name || '') }}
                            title="Rename palette"
                            aria-label="Rename palette"
                            className="icon-btn"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                          </button>
                          <button
                            onClick={() => onRemoveFavorite(f.id)}
                            title="Remove favorite"
                            aria-label="Remove favorite"
                            className="icon-btn hover:text-[var(--color-error)]"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
                          </button>
                        </div>
                      </div>

                      <div className="flex h-12 rounded-xl overflow-hidden border border-white/10">
                        {f.colors.slice(0, 8).map((col, idx) => (
                          <div key={idx} className="flex-1" style={{ background: col }} title={col} />
                        ))}
                      </div>

                      <div className="mt-3 flex items-center justify-between" onClick={e => e.stopPropagation()}>
                        <span className="font-mono text-[10px] text-[var(--color-text-tertiary)]">{f.colors.length} colors</span>
                        <div className="relative">
                          <button className="btn btn-ghost text-xs py-1 px-2" onClick={() => { setModalColors(f.colors); setShowExportModal(true) }}>
                            Export
                          </button>
                          {copiedFav && copiedFav.id === f.id && <span className="text-[11px] text-[var(--color-success)] ml-2">Copied</span>}
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="col-span-full panel py-14 text-center text-sm text-[var(--color-text-secondary)]">
                      No saved palettes yet
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      {/* SAVE MODAL */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setShowSaveModal(false)}>
          <div className="w-full max-w-md glass-pill rounded-2xl p-6 animate-pop" style={{ background: 'var(--color-surface-glass-strong)' }} onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-1">Save Palette</h3>
            <p className="text-xs text-[var(--color-text-secondary)] mb-4">Name your palette and add optional tags.</p>
            <div className="flex h-8 rounded-xl overflow-hidden mb-4 border border-white/10">
              {modalColors.map((c, i) => <div key={i} className="flex-1" style={{ background: c }} />)}
            </div>
            <input
              value={modalName}
              onChange={e => setModalName(e.target.value)}
              placeholder="Palette name (e.g. Terracotta Studio)"
              className="input-field w-full mb-3"
              autoFocus
            />
            <input
              value={modalTags}
              onChange={e => setModalTags(e.target.value)}
              placeholder="Tags (comma-separated, e.g. warm, brand, ui)"
              className="input-field w-full mb-5"
            />
            <div className="flex justify-end gap-2">
              <button className="btn btn-ghost text-xs" onClick={() => setShowSaveModal(false)}>Cancel</button>
              <button
                className="btn btn-primary text-xs px-5"
                onClick={() => {
                  const tags = modalTags.split(',').map(t => t.trim()).filter(Boolean)
                  onSaveFavorite && onSaveFavorite(modalColors, modalName, tags)
                  setShowSaveModal(false)
                  setModalTags('')
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIVE-PREVIEW EXPORT STUDIO MODAL */}
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        colors={modalColors}
        onExportJSON={onExportJSON}
        onDownloadPNG={downloadPalettePNG}
      />

      {/* LOAD CONFIRMATION MODAL */}
      {showLoadConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setShowLoadConfirm(null)}>
          <div className="w-full max-w-md glass-pill rounded-2xl p-6 animate-pop" style={{ background: 'var(--color-surface-glass-strong)' }} onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-1">Load Palette?</h3>
            <p className="text-xs text-[var(--color-text-secondary)] mb-4">
              Replace your current studio canvas with <strong className="text-[var(--color-primary)]">{showLoadConfirm.name}</strong>.
            </p>
            <div className="flex h-14 rounded-xl overflow-hidden mb-5 border border-white/10">
              {showLoadConfirm.colors.map((col, idx) => (
                <div key={idx} className="flex-1" style={{ background: col }} title={col} />
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button className="btn btn-ghost text-xs" onClick={() => setShowLoadConfirm(null)}>Cancel</button>
              <button
                className="btn btn-primary text-xs px-5"
                onClick={() => {
                  onLoadFavorite && onLoadFavorite(showLoadConfirm.colors)
                  setShowLoadConfirm(null)
                  onToolChange && onToolChange('palette')
                }}
              >
                Load into Canvas
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

TabContents.propTypes = {
  tab: PropTypes.string.isRequired,
  onToolChange: PropTypes.func,
  palette: PropTypes.arrayOf(PropTypes.string),
  locks: PropTypes.arrayOf(PropTypes.bool),
  favorites: PropTypes.array,
  onToggleLock: PropTypes.func,
  onUpdateColor: PropTypes.func,
  onReorderPalette: PropTypes.func,
  onInsertColorAt: PropTypes.func,
  onRemoveColorAt: PropTypes.func,
  onCopy: PropTypes.func,
  onSaveFavorite: PropTypes.func,
  onExportJSON: PropTypes.func,
  onLoadFavorite: PropTypes.func,
  onRemoveFavorite: PropTypes.func,
  onRenameFavorite: PropTypes.func,
  onGeneratePalette: PropTypes.func,
  count: PropTypes.number,
  setCount: PropTypes.func,
  genMode: PropTypes.string,
  setGenMode: PropTypes.func,
  settings: PropTypes.object,
  onApplyPalette: PropTypes.func,
  isGenerating: PropTypes.bool,
}
