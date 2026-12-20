import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import PropTypes from 'prop-types'
import { HexColorPicker } from 'react-colorful'
import {
  readableTextColor,
  hexToHsl,
  rgbString,
  oklchString,
  generateScaleOklch,
} from '../utils/colors'
import { getColorName } from '../utils/colorNames'
import { getColorPsychology } from '../utils/colorPsychology'
import { addRipple } from '../utils/ui'

const READOUT_FORMATS = ['oklch', 'rgb', 'hsl']

export default function PaletteCard({
  color,
  locked,
  onToggleLock,
  onCopy,
  onColorChange,
  delay,
  settings = {},
  onMoveUp,
  onMoveDown,
  onRemove,
  canRemove,
  isCompact,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
}) {
  if (!color || typeof color !== 'string') return null

  const ink = readableTextColor(color)
  const isDarkInk = ink === '#1A1110'
  const pillBg = isDarkInk ? 'rgba(26, 17, 16, 0.10)' : 'rgba(255, 255, 255, 0.14)'
  const pillBorder = isDarkInk ? 'rgba(26, 17, 16, 0.14)' : 'rgba(255, 255, 255, 0.18)'
  const mutedInk = isDarkInk ? 'rgba(26, 17, 16, 0.68)' : 'rgba(255, 255, 255, 0.72)'

  const [copiedType, setCopiedType] = useState(null)
  const [showPicker, setShowPicker] = useState(false)
  const [showShades, setShowShades] = useState(false)
  const [formatIdx, setFormatIdx] = useState(0)
  const [pickerInput, setPickerInput] = useState(color)
  const [pickerColor, setPickerColor] = useState(color)
  const [error, setError] = useState(null)

  const animStyle = {}
  if (typeof delay === 'number') animStyle.animationDelay = `${delay}ms`

  useEffect(() => {
    setPickerColor(color)
    setPickerInput(color)
  }, [color])

  const validateHex = (value) => /^#?([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(value.trim())

  const normalizeHex = (value) => {
    let hex = value.trim().toUpperCase()
    if (!hex.startsWith('#')) hex = '#' + hex
    if (hex.length === 4) {
      hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3]
    }
    return hex
  }

  const handleEditStart = () => {
    setShowShades(false)
    setShowPicker(true)
    setPickerColor(color)
    setPickerInput(color)
    setError(null)
  }

  const handlePickerChange = (newColor) => {
    const normalized = newColor.toUpperCase()
    setPickerColor(normalized)
    setPickerInput(normalized)
    if (onColorChange) onColorChange(normalized)
  }

  const handlePickerInputChange = (value) => {
    setPickerInput(value)
    if (validateHex(value)) {
      const normalized = normalizeHex(value)
      setPickerColor(normalized)
      if (onColorChange) onColorChange(normalized)
      setError(null)
    } else if (value.trim().length > 0) {
      setError('Invalid hex color')
    } else {
      setError(null)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && validateHex(pickerInput)) {
      setShowPicker(false)
    } else if (e.key === 'Escape') {
      setShowPicker(false)
    }
  }

  const handleEyeDropper = async () => {
    if (typeof window === 'undefined' || !window.EyeDropper) return
    try {
      const dropper = new window.EyeDropper()
      const res = await dropper.open()
      if (res?.sRGBHex) handlePickerChange(res.sRGBHex)
    } catch {
      // User cancelled eyedropper
    }
  }

  const getSecondaryReadout = () => {
    const fmt = READOUT_FORMATS[formatIdx]
    if (fmt === 'oklch') return oklchString(color)
    if (fmt === 'rgb') return rgbString(color)
    const { h, s, l } = hexToHsl(color)
    return `hsl(${h}°, ${s}%, ${l}%)`
  }

  const handleCopyValue = async (e, val = color, type = 'hex') => {
    e.stopPropagation()
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(val)
      }
      if (onCopy) onCopy(val)
      setCopiedType(type)
      setTimeout(() => setCopiedType(null), 1200)
    } catch {
      // ignore clipboard failure
    }
  }

  const shades = showShades ? generateScaleOklch(color, 9) : []
  const colorName = getColorName(color)
  const mood = getColorPsychology(color).mood.split(',')[0]

  return (
    <div
      draggable={!!onDragStart && !showPicker && !showShades}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`palette-card-alt group relative flex flex-col h-full w-full overflow-hidden transition-all duration-300 select-none ${
        isDragging ? 'opacity-50 scale-[0.98]' : ''
      } ${isDragOver ? 'ring-2 ring-inset ring-[var(--color-primary)]' : ''}`}
      style={{
        ...animStyle,
        background: color,
        color: ink,
      }}
      role="img"
      aria-label={`Color swatch ${color}`}
    >
      {/* SHADES SCRUBBER OVERLAY */}
      {showShades ? (
        <div className="absolute inset-0 z-20 flex flex-col animate-fade-in">
          {shades.map((shadeHex, idx) => {
            const shadeInk = readableTextColor(shadeHex)
            const isCurrent = shadeHex.toUpperCase() === color.toUpperCase()
            return (
              <button
                key={`${shadeHex}-${idx}`}
                onClick={(e) => {
                  e.stopPropagation()
                  if (onColorChange) onColorChange(shadeHex)
                  setShowShades(false)
                }}
                className="flex-1 w-full flex items-center justify-between px-4 transition-transform duration-150 hover:scale-[1.02] focus:outline-none"
                style={{ background: shadeHex, color: shadeInk }}
                title={`Select ${shadeHex}`}
              >
                <span className="font-mono tabular-nums text-xs font-semibold tracking-wider">
                  {shadeHex}
                </span>
                {isCurrent && (
                  <span className="w-2 h-2 rounded-full" style={{ background: shadeInk }} />
                )}
              </button>
            )
          })}
          <button
            onClick={(e) => { e.stopPropagation(); setShowShades(false) }}
            className="absolute top-20 right-3 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-black/65 text-white backdrop-blur-md hover:bg-black/80 transition-colors shadow-md"
          >
            Close
          </button>
        </div>
      ) : (
        /* MAIN FULL-BLEED SWATCH SURFACE */
        <div className="relative flex-1 flex flex-col justify-between p-4 sm:p-5 md:pt-20 md:pb-24">
          {/* TOP / FLOATING ACTION RAIL */}
          <div className="flex md:flex-col items-center justify-end md:justify-center gap-1.5 z-10 md:my-auto">
            {/* Desktop vertical hover stack; always visible if locked or on mobile */}
            <div className="flex md:flex-col items-center gap-1.5 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-all duration-200">
              {/* Remove swatch */}
              {canRemove && onRemove && (
                <button
                  onClick={(e) => { e.stopPropagation(); onRemove() }}
                  aria-label="Remove color"
                  title="Remove color"
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-150 hover:scale-110 active:scale-95"
                  style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: ink }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}

              {/* Shades Scrubber */}
              <button
                onClick={(e) => { e.stopPropagation(); setShowShades(true) }}
                aria-label="View shades"
                title="Pick shade or tint"
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-150 hover:scale-110 active:scale-95"
                style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: ink }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <line x1="3" y1="9" x2="21" y2="9" />
                  <line x1="3" y1="15" x2="21" y2="15" />
                </svg>
              </button>

              {/* Edit Color */}
              <button
                onClick={(e) => { e.stopPropagation(); handleEditStart() }}
                aria-label="Edit Color"
                title="Edit Color"
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-150 hover:scale-110 active:scale-95"
                style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: ink }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" />
                </svg>
              </button>

              {/* Reorder Arrows */}
              {(onMoveUp || onMoveDown) && (
                <div className="flex items-center gap-1">
                  {onMoveUp && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onMoveUp() }}
                      aria-label="Move color earlier"
                      title="Move left"
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                      style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: ink }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="rotate-90 md:rotate-0">
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>
                  )}
                  {onMoveDown && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onMoveDown() }}
                      aria-label="Move color later"
                      title="Move right"
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                      style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: ink }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="rotate-90 md:rotate-0">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Lock / Unlock (always visible when locked) */}
            <button
              aria-label={locked ? 'Unlock color' : 'Lock color'}
              onClick={(e) => {
                e.stopPropagation()
                addRipple(e)
                onToggleLock && onToggleLock()
              }}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 ${
                locked ? 'opacity-100 scale-105' : 'opacity-100 lg:opacity-0 lg:group-hover:opacity-100'
              }`}
              style={{
                background: locked ? ink : pillBg,
                color: locked ? color : ink,
                border: `1px solid ${pillBorder}`,
              }}
              title={locked ? 'Unlock' : 'Lock'}
            >
              {locked ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="6" y="11" width="12" height="9" rx="2" />
                  <path d="M9 11V8a3 3 0 0 1 6 0v3" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="6" y="11" width="12" height="9" rx="2" />
                  <path d="M9 11V8a3 3 0 0 1 4.5-2.6" />
                </svg>
              )}
            </button>
          </div>

          {/* BOTTOM TYPOGRAPHIC READOUT */}
          <div className={`flex md:flex-col items-end md:items-center justify-between md:justify-end gap-2 text-left md:text-center z-10 ${isCompact ? 'md:px-1' : ''}`}>
            <div className="min-w-0">
              <button
                onClick={(e) => handleCopyValue(e, color, 'hex')}
                className="group/hex inline-flex items-center gap-1.5 rounded-xl px-2 py-1 -mx-2 transition-colors hover:bg-black/10"
                title="Click to copy HEX"
              >
                <span className={`font-mono tabular-nums font-bold tracking-wider leading-none ${isCompact ? 'text-sm sm:text-base' : 'text-lg sm:text-xl'}`}>
                  {copiedType === 'hex' ? 'COPIED!' : color}
                </span>
              </button>

              {!isCompact && (
                <>
                  <div className="text-xs font-medium mt-1 truncate max-w-[160px]" style={{ color: mutedInk }}>
                    {colorName}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setFormatIdx((formatIdx + 1) % READOUT_FORMATS.length)
                    }}
                    className="mt-1.5 inline-flex items-center px-2 py-0.5 rounded-md font-mono tabular-nums text-[10px] tracking-tight transition-opacity opacity-80 hover:opacity-100"
                    style={{ background: pillBg, color: ink }}
                    title="Click to cycle OKLCH / RGB / HSL"
                  >
                    {getSecondaryReadout()}
                  </button>
                  <div className="hidden xl:block text-[10px] mt-1 opacity-60 italic truncate max-w-[140px]">
                    {mood}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={(e) => handleCopyValue(e, color, 'hex')}
              className="md:mt-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-transform active:scale-95"
              style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: ink }}
            >
              {copiedType === 'hex' ? 'COPIED!' : 'COPY'}
            </button>
          </div>
        </div>
      )}

      {/* COLOR PICKER PORTAL */}
      {showPicker && createPortal(
        <div
          className="fixed inset-0 flex items-center justify-center z-50 bg-black/55 backdrop-blur-sm p-4 animate-fade-in"
        >
          <div
            className="studio-picker w-full max-w-[360px] glass-pill p-5 rounded-2xl animate-pop"
            style={{ background: 'var(--color-surface-glass-strong)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-md ring-1 ring-white/20" style={{ background: pickerColor }} />
                <span className="text-sm font-semibold text-[var(--color-text-primary)]">{getColorName(pickerColor)}</span>
              </div>
              {typeof window !== 'undefined' && window.EyeDropper && (
                <button
                  onClick={handleEyeDropper}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] bg-white/5 hover:bg-white/10 transition-colors"
                  title="Pick color from screen"
                >
                  Eyedropper
                </button>
              )}
            </div>

            <HexColorPicker color={pickerColor} onChange={handlePickerChange} />

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={pickerInput}
                  onChange={(e) => handlePickerInputChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="input-field flex-1 font-mono tabular-nums font-bold text-base uppercase"
                  inputMode="text"
                  pattern="^#?[0-9A-Fa-f]{6}$"
                  aria-label="Color hex input"
                />
                <button
                  onClick={() => setShowPicker(false)}
                  className="btn btn-primary px-4 py-2 text-xs font-semibold"
                >
                  Done
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--color-text-tertiary)] px-0.5">
                <span>{oklchString(pickerColor)}</span>
                <span>{rgbString(pickerColor)}</span>
              </div>
              {error && (
                <div className="text-xs text-[var(--color-error)] font-medium">{error}</div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}

PaletteCard.propTypes = {
  color: PropTypes.string.isRequired,
  locked: PropTypes.bool,
  onToggleLock: PropTypes.func.isRequired,
  onCopy: PropTypes.func.isRequired,
  onColorChange: PropTypes.func,
  delay: PropTypes.number,
  settings: PropTypes.object,
  onMoveUp: PropTypes.func,
  onMoveDown: PropTypes.func,
  onRemove: PropTypes.func,
  canRemove: PropTypes.bool,
  isCompact: PropTypes.bool,
  isDragging: PropTypes.bool,
  isDragOver: PropTypes.bool,
  onDragStart: PropTypes.func,
  onDragOver: PropTypes.func,
  onDragLeave: PropTypes.func,
  onDrop: PropTypes.func,
  onDragEnd: PropTypes.func,
}

PaletteCard.defaultProps = {
  locked: false,
  delay: 0,
  settings: {},
}
