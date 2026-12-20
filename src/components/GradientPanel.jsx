import React, { useState, useRef } from 'react'
import PropTypes from 'prop-types'
import { randomHex } from '../utils/colors'

const GRADIENT_MODES = [
  { id: 'linear', label: 'Linear' },
  { id: 'radial', label: 'Radial' },
  { id: 'conic', label: 'Conic' },
  { id: 'mesh', label: 'Mesh' },
]

export default function GradientPanel({ palette, onCopyHex }) {
  const buildStopsFromPalette = (cols) =>
    cols && cols.length >= 2
      ? cols.slice(0, 4).map((c, i, arr) => ({ color: c, position: Math.round((i / (arr.length - 1)) * 100) }))
      : [{ color: '#ffb4a4', position: 0 }, { color: '#a24936', position: 100 }]

  const [stops, setStops] = useState(() => buildStopsFromPalette(palette))
  const [mode, setMode] = useState('linear')
  const [angle, setAngle] = useState(135)
  const [useOklch, setUseOklch] = useState(true)
  const [copiedCss, setCopiedCss] = useState(false)
  const [draggingStop, setDraggingStop] = useState(null)
  const trackRef = useRef(null)

  const sortedStops = [...stops].sort((a, b) => a.position - b.position)
  const stopsCss = sortedStops.map(s => `${s.color} ${s.position}%`).join(', ')
  const colorSpace = useOklch ? ' in oklch' : ''

  const gradientString = (() => {
    if (mode === 'radial') return `radial-gradient(circle at 50% 50%${colorSpace}, ${stopsCss})`
    if (mode === 'conic') return `conic-gradient(from ${angle}deg${colorSpace}, ${stopsCss})`
    if (mode === 'mesh') {
      const c0 = sortedStops[0]?.color || '#ffb4a4'
      const c1 = sortedStops[1]?.color || '#a24936'
      const c2 = sortedStops[2]?.color || c0
      const c3 = sortedStops[3]?.color || c1
      return [
        `radial-gradient(at 18% 22%, ${c0} 0px, transparent 58%)`,
        `radial-gradient(at 84% 18%, ${c1} 0px, transparent 55%)`,
        `radial-gradient(at 78% 84%, ${c2} 0px, transparent 58%)`,
        `radial-gradient(at 22% 82%, ${c3} 0px, transparent 55%)`,
        c0,
      ].join(', ')
    }
    return `linear-gradient(${angle}deg${colorSpace}, ${stopsCss})`
  })()

  const handleUpdateStop = (index, updates) => {
    setStops(prev => prev.map((s, i) => (i === index ? { ...s, ...updates } : s)))
  }

  const handleAddStop = (pos) => {
    if (stops.length >= 6) return
    const nextPos = typeof pos === 'number' ? pos : Math.min(100, Math.round((sortedStops[sortedStops.length - 1]?.position ?? 50) / 2))
    setStops([...stops, { color: randomHex(), position: nextPos }])
  }

  const handleRemoveStop = (index) => {
    if (stops.length <= 2) return
    setStops(stops.filter((_, i) => i !== index))
  }

  const handleTrackPointerMove = (e) => {
    if (draggingStop === null || !trackRef.current) return
    const rect = trackRef.current.getBoundingClientRect()
    const pct = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)))
    handleUpdateStop(draggingStop, { position: pct })
  }

  const handleTrackClick = (e) => {
    if (!trackRef.current || stops.length >= 6 || draggingStop !== null) return
    if (e.target !== trackRef.current) return
    const rect = trackRef.current.getBoundingClientRect()
    const pct = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)))
    handleAddStop(pct)
  }

  const handleCopyCSS = () => {
    const css = `background: ${gradientString};`
    navigator.clipboard?.writeText(css)
    onCopyHex && onCopyHex(css)
    setCopiedCss(true)
    setTimeout(() => setCopiedCss(false), 1400)
  }

  const handleRandomize = () => {
    setStops([
      { color: randomHex(), position: 0 },
      { color: randomHex(), position: 50 },
      { color: randomHex(), position: 100 },
    ])
    setAngle(Math.floor(Math.random() * 360))
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      {/* LEFT CONTROLS */}
      <div className="lg:col-span-5 space-y-5">
        <div className="panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest">Mode</span>
            <div className="flex items-center gap-3">
              {palette && palette.length >= 2 && (
                <button
                  onClick={() => setStops(buildStopsFromPalette(palette))}
                  className="text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
                >
                  Sync Palette
                </button>
              )}
              <button onClick={handleRandomize} className="text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors">
                Randomize
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 bg-[var(--color-surface-base)] p-1 rounded-xl border border-[var(--color-border-ghost)]">
            {GRADIENT_MODES.map(m => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`py-1.5 rounded-lg text-xs font-medium transition-all ${
                  mode === m.id
                    ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] font-semibold'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {mode !== 'mesh' && (
            <label className="flex items-center justify-between text-xs text-[var(--color-text-secondary)] pt-1 cursor-pointer">
              <span>Perceptual OKLCH interpolation</span>
              <input
                type="checkbox"
                checked={useOklch}
                onChange={(e) => setUseOklch(e.target.checked)}
                className="accent-[var(--color-primary)]"
              />
            </label>
          )}
        </div>

        {/* STOPS */}
        <div className="panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest">Stops ({stops.length}/6)</span>
            <button
              onClick={() => handleAddStop()}
              disabled={stops.length >= 6}
              className="text-xs font-semibold text-[var(--color-text-accent)] hover:opacity-80 disabled:opacity-30"
            >
              + Add Stop
            </button>
          </div>

          <div className="space-y-2.5">
            {stops.map((stop, i) => (
              <div key={i} className="flex items-center gap-3 bg-[var(--color-surface-base)] p-2.5 rounded-xl border border-[var(--color-border-ghost)] group">
                <input
                  type="color"
                  value={stop.color}
                  onChange={(e) => handleUpdateStop(i, { color: e.target.value.toUpperCase() })}
                  className="w-8 h-8 rounded-lg cursor-pointer shrink-0"
                />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={stop.position}
                  onChange={(e) => handleUpdateStop(i, { position: parseInt(e.target.value, 10) })}
                  className="flex-1"
                />
                <span className="text-[11px] font-mono tabular-nums text-[var(--color-text-secondary)] w-9 text-right">{stop.position}%</span>
                {stops.length > 2 && (
                  <button
                    onClick={() => handleRemoveStop(i)}
                    className="text-[var(--color-text-tertiary)] hover:text-[var(--color-error)] p-1 transition-colors"
                    aria-label="Remove stop"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {(mode === 'linear' || mode === 'conic') && (
          <div className="panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest">Angle</span>
              <span className="text-xs font-mono tabular-nums text-[var(--color-primary)] bg-[var(--color-surface-accent)] px-2 py-0.5 rounded">{angle}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="360"
              value={angle}
              onChange={(e) => setAngle(parseInt(e.target.value, 10))}
            />
            <div className="grid grid-cols-4 gap-1.5">
              {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
                <button
                  key={a}
                  onClick={() => setAngle(a)}
                  className={`text-[11px] font-mono py-1 rounded-lg border transition-all ${angle === a ? 'btn-primary border-transparent' : 'btn-outline'}`}
                >
                  {a}°
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* RIGHT PREVIEW + INTERACTIVE STOP TRACK */}
      <div className="lg:col-span-7 panel p-6 flex flex-col justify-between gap-5">
        <div
          className="w-full min-h-[320px] flex-1 rounded-2xl shadow-xl border border-white/10 transition-all duration-300"
          style={{ background: gradientString }}
        />

        {/* Draggable Interactive Stop Track */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[var(--color-text-tertiary)]">
            <span>Interactive Stop Track</span>
            <span>Click bar to add · Drag pins to slide</span>
          </div>
          <div
            ref={trackRef}
            onClick={handleTrackClick}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={() => setDraggingStop(null)}
            onPointerLeave={() => setDraggingStop(null)}
            className="relative h-7 rounded-xl cursor-copy border border-white/15 select-none touch-none"
            style={{ background: `linear-gradient(90deg, ${stopsCss})` }}
          >
            {stops.map((s, i) => (
              <button
                key={i}
                onPointerDown={(e) => {
                  e.stopPropagation()
                  e.currentTarget.setPointerCapture?.(e.pointerId)
                  setDraggingStop(i)
                }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-white shadow-md cursor-ew-resize hover:scale-110 transition-transform"
                style={{ left: `${s.position}%`, background: s.color }}
                title={`${s.color} (${s.position}%)`}
                aria-label={`Drag stop ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Live CSS Code Bar */}
        <div className="p-3.5 rounded-xl bg-[var(--color-surface-base)] border border-[var(--color-border-ghost)] flex items-center justify-between gap-3">
          <code className="text-xs font-mono text-[var(--color-text-secondary)] truncate">
            background: {gradientString};
          </code>
          <button onClick={handleCopyCSS} className="btn btn-primary text-xs px-4 py-1.5 shrink-0">
            {copiedCss ? 'Copied!' : 'Copy CSS'}
          </button>
        </div>
      </div>
    </div>
  )
}

GradientPanel.propTypes = {
  palette: PropTypes.arrayOf(PropTypes.string),
  onCopyHex: PropTypes.func,
}
