import React, { useState, useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { getHarmonyColors, hexToHsl, hslToHex, readableTextColor, oklchString } from '../utils/colors'
import { getColorName } from '../utils/colorNames'

const HARMONY_TYPES = [
  { id: 'complementary', label: 'Complementary', offsets: [0, 180], desc: 'High-contrast opposite hues' },
  { id: 'analogous', label: 'Analogous', offsets: [0, -30, 30], desc: 'Adjacent, cohesive hues' },
  { id: 'triadic', label: 'Triadic', offsets: [0, 120, 240], desc: 'Balanced 120° triangle' },
  { id: 'split-complementary', label: 'Split Complementary', offsets: [0, 150, 210], desc: 'Base plus flanking complements' },
  { id: 'tetradic', label: 'Tetradic', offsets: [0, 90, 180, 270], desc: 'Four-point geometric balance' },
  { id: 'monochromatic', label: 'Monochromatic', offsets: [0], desc: 'Tonal depth from one hue' },
]

export default function HarmonyPanel({ baseColor, onApplyPalette, onSaveFavorite, onCopyHex }) {
  const safeBase = /^#[0-9A-Fa-f]{6}$/.test(baseColor || '') ? baseColor.toUpperCase() : '#D4AF37'
  const [color, setColor] = useState(safeBase)
  const [hexInput, setHexInput] = useState(safeBase)
  const [type, setType] = useState('triadic')
  const [harmonies, setHarmonies] = useState([])
  const [draggingWheel, setDraggingWheel] = useState(false)
  const wheelRef = useRef(null)

  useEffect(() => {
    setHarmonies(getHarmonyColors(color, type))
  }, [color, type])

  const commitColor = (nextHex) => {
    const normalized = nextHex.toUpperCase()
    setColor(normalized)
    setHexInput(normalized)
  }

  const { h, s, l } = hexToHsl(color)
  const activeRule = HARMONY_TYPES.find(t => t.id === type) || HARMONY_TYPES[2]

  const updateFromPointer = (clientX, clientY) => {
    if (!wheelRef.current) return
    const rect = wheelRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = clientX - cx
    const dy = clientY - cy
    const maxR = rect.width / 2 - 14
    const dist = Math.min(maxR, Math.hypot(dx, dy))
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90
    if (angle < 0) angle += 360
    const nextH = Math.round(angle) % 360
    const nextS = Math.max(15, Math.min(100, Math.round((dist / maxR) * 100)))
    commitColor(hslToHex(nextH, nextS, Math.max(25, Math.min(75, l || 50))))
  }

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setDraggingWheel(true)
    updateFromPointer(e.clientX, e.clientY)
  }

  const handlePointerMove = (e) => {
    if (!draggingWheel) return
    updateFromPointer(e.clientX, e.clientY)
  }

  const handlePointerUp = () => setDraggingWheel(false)

  // Compute SVG node coordinates (viewBox 260x260, center 130, radius 106)
  const cx = 130
  const cy = 130
  const maxR = 104
  const satR = Math.max(18, (s / 100) * maxR)

  const wheelNodes = activeRule.offsets.map((offset, idx) => {
    const deg = (h + offset + 360) % 360
    const rad = ((deg - 90) * Math.PI) / 180
    return {
      x: cx + Math.cos(rad) * satR,
      y: cy + Math.sin(rad) * satR,
      hex: harmonies[idx] || hslToHex(deg, s, l),
      isBase: idx === 0,
    }
  })

  return (
    <div className="flex flex-col gap-6">
      {/* 1. TOP BAR: Harmony Type Selection */}
      <div className="bg-[var(--color-surface-container-low)] p-1.5 rounded-2xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 border border-[var(--color-border-ghost)]">
        {HARMONY_TYPES.map((t) => (
          <button
            key={t.id}
            onClick={() => setType(t.id)}
            className={`h-10 md:h-9 w-full min-w-0 text-center px-2 md:px-3 py-2 rounded-xl transition-all text-[9px] sm:text-[10px] md:text-[11px] leading-none whitespace-nowrap ${
              type === t.id
                ? 'bg-[var(--color-primary)] text-[var(--color-surface-dim)] font-bold shadow-sm'
                : 'bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-container-high)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <div className="font-bold uppercase tracking-wider truncate">{t.label}</div>
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* 2. LEFT: INTERACTIVE SVG COLOR WHEEL */}
        <div className="w-full lg:w-[380px] shrink-0 p-6 bg-[var(--color-surface-container-low)] rounded-3xl border border-[var(--color-border-ghost)] flex flex-col items-center gap-5">
          <div className="w-full flex items-center justify-between">
            <span className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest">Base Color</span>
            <span className="text-[11px] text-[var(--color-text-tertiary)]">Drag anywhere on ring</span>
          </div>

          <div
            ref={wheelRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative w-64 h-64 rounded-full cursor-crosshair touch-none select-none shadow-xl"
            style={{
              background: 'conic-gradient(from 0deg, #ff3b30, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)',
            }}
          >
            {/* Radial desaturation center mask */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 70%)',
              }}
            />

            {/* Geometry lines & draggable handles */}
            <svg viewBox="0 0 260 260" className="absolute inset-0 w-full h-full pointer-events-none">
              {wheelNodes.length >= 2 && (
                <polygon
                  points={wheelNodes.map(n => `${n.x},${n.y}`).join(' ')}
                  fill="rgba(26, 17, 16, 0.14)"
                  stroke="rgba(255, 255, 255, 0.85)"
                  strokeWidth="1.5"
                />
              )}
              {wheelNodes.map((n, idx) => (
                <g key={idx}>
                  <line x1={cx} y1={cy} x2={n.x} y2={n.y} stroke="rgba(255,255,255,0.35)" strokeWidth="1" strokeDasharray="3 3" />
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={n.isBase ? 12 : 9}
                    fill={n.hex}
                    stroke="#ffffff"
                    strokeWidth={n.isBase ? 3 : 2}
                  />
                </g>
              ))}
            </svg>
          </div>

          {/* Lightness Slider + Hex Input */}
          <div className="w-full space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--color-text-secondary)]">
              <span>Lightness</span>
              <span>{l}%</span>
            </div>
            <input
              type="range"
              min="15"
              max="85"
              value={Number.isFinite(l) ? l : 50}
              onChange={(e) => commitColor(hslToHex(h, s, Number(e.target.value)))}
              aria-label="Harmony base lightness"
            />
            <div className="flex items-center gap-2 pt-1">
              <div className="w-9 h-9 rounded-lg ring-1 ring-white/15 shrink-0" style={{ backgroundColor: color }} />
              <input
                type="text"
                value={hexInput}
                onChange={(e) => {
                  const raw = e.target.value
                  setHexInput(raw)
                  const cleaned = raw.trim()
                  if (/^#?[0-9A-Fa-f]{6}$/.test(cleaned)) {
                    const normalized = (cleaned.startsWith('#') ? cleaned : `#${cleaned}`).toUpperCase()
                    setColor(normalized)
                  }
                }}
                inputMode="text"
                pattern="^#?[0-9A-Fa-f]{6}$"
                className="input-field flex-1 font-mono tabular-nums text-xs uppercase"
              />
              <button
                onClick={() => onCopyHex(color)}
                className="icon-btn"
                title="Copy base color"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
              </button>
            </div>
          </div>
          {/* Contextual Harmony Tip */}
          <div className="w-full p-3.5 rounded-2xl bg-[var(--color-surface-accent)] border border-[var(--color-border-primary)] text-left">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)] mb-0.5">Tip</div>
            <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
              {type === 'complementary' && 'Strong contrast for CTAs.'}
              {type === 'analogous' && 'Natural and pleasing schemes.'}
              {type === 'triadic' && 'Vibrant and balanced palettes.'}
              {type === 'monochromatic' && 'Professional cohesive looks.'}
              {!['complementary', 'analogous', 'triadic', 'monochromatic'].includes(type) && 'Vibrant and balanced palettes for rich visual hierarchy.'}
            </p>
          </div>
        </div>

        {/* 3. RIGHT: RESULTS */}
        <div className="flex-1 w-full p-6 bg-[var(--color-surface-container-low)] rounded-3xl border border-[var(--color-border-ghost)] flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-bold text-[var(--color-text-primary)] tracking-tight">{activeRule.label} Harmony</h3>
                <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{activeRule.desc}</p>
              </div>
              <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold text-[var(--color-primary)] uppercase tracking-wider bg-[var(--color-surface-accent)]">
                {harmonies.length} colors
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {harmonies.map((hex, i) => {
                const ink = readableTextColor(hex)
                return (
                  <button
                    key={`${hex}-${i}`}
                    onClick={() => onCopyHex(hex)}
                    className="group relative aspect-square w-full rounded-2xl p-4 flex flex-col justify-between text-left transition-transform duration-200 hover:-translate-y-1 shadow-md"
                    style={{ backgroundColor: hex, color: ink }}
                  >
                    <span className="text-[10px] font-mono uppercase tracking-wider opacity-70">
                      {i === 0 ? 'Base' : `Node ${i + 1}`}
                    </span>
                    <div>
                      <div className="font-mono tabular-nums font-bold text-base tracking-wider">{hex}</div>
                      <div className="text-[11px] opacity-80 truncate">{getColorName(hex)}</div>
                      <div className="text-[10px] font-mono opacity-65 mt-0.5">{oklchString(hex)}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-[var(--color-border-ghost)]">
            <button
              onClick={() => onApplyPalette(harmonies)}
              className="btn btn-primary w-full sm:w-auto px-5 py-2.5 text-xs font-semibold"
            >
              Apply to Palette
            </button>
            <button
              onClick={() => onSaveFavorite(harmonies, `${activeRule.label} Harmony`)}
              className="btn btn-outline w-full sm:w-auto px-5 py-2.5 text-xs font-semibold"
            >
              Save as Favorite
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

HarmonyPanel.propTypes = {
  baseColor: PropTypes.string,
  onApplyPalette: PropTypes.func.isRequired,
  onSaveFavorite: PropTypes.func.isRequired,
  onCopyHex: PropTypes.func.isRequired,
}
