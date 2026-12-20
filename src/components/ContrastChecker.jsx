import React, { useState, useMemo } from 'react'
import { wcagLevel, readableTextColor, contrastRatio, autoFixContrast } from '../utils/colors'
import { getColorName } from '../utils/colorNames'

export default function ContrastChecker({ palette = [], onCopyHex, onUpdateColor }) {
  const [fg, setFg] = useState(palette?.[0] || '#FFFFFF')
  const [bg, setBg] = useState(palette?.[1] || '#1A1110')
  const [fgPaletteIndex, setFgPaletteIndex] = useState(palette?.length ? 0 : null)
  const [appliedFix, setAppliedFix] = useState(false)

  const result = useMemo(() => wcagLevel(fg, bg), [fg, bg])
  const safePalette = palette.length >= 2 ? palette : ['#FFFFFF', '#1A1110', '#FFB4A4', '#A24936']

  const handleAutoFix = (target = 4.5) => {
    const fixed = autoFixContrast(fg, bg, target)
    setFg(fixed)
    setAppliedFix(false)
  }

  const canApplyToPalette =
    typeof onUpdateColor === 'function' &&
    fgPaletteIndex !== null &&
    palette[fgPaletteIndex] &&
    palette[fgPaletteIndex].toUpperCase() !== fg.toUpperCase()

  const handleApplyFix = () => {
    if (!canApplyToPalette) return
    onUpdateColor(fgPaletteIndex, fg)
    setAppliedFix(true)
    setTimeout(() => setAppliedFix(false), 1800)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: COLOR PICKERS & RATIO */}
        <div className="lg:col-span-5 space-y-4">
          <div className="panel p-5 space-y-4">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="text-[10px] font-bold text-[var(--color-text-accent-muted)] uppercase tracking-widest mb-1.5 block">Foreground</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={fg}
                    onChange={(e) => setFg(e.target.value.toUpperCase())}
                    className="w-10 h-10 rounded-lg cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={fg}
                    onChange={(e) => { if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) setFg(e.target.value.toUpperCase()) }}
                    className="input-field w-full font-mono tabular-nums text-xs uppercase"
                    aria-label="Foreground hex"
                  />
                </div>
              </div>

              <button
                onClick={() => { setFg(bg); setBg(fg) }}
                className="icon-btn mb-1"
                title="Swap colors"
                aria-label="Swap foreground and background"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </button>

              <div className="flex-1">
                <label className="text-[10px] font-bold text-[var(--color-text-accent-muted)] uppercase tracking-widest mb-1.5 block">Background</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={bg}
                    onChange={(e) => setBg(e.target.value.toUpperCase())}
                    className="w-10 h-10 rounded-lg cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={bg}
                    onChange={(e) => { if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) setBg(e.target.value.toUpperCase()) }}
                    className="input-field w-full font-mono tabular-nums text-xs uppercase"
                    aria-label="Background hex"
                  />
                </div>
              </div>
            </div>

            {/* Quick Auto-Fix Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--color-border-ghost)]">
              <span className="text-xs text-[var(--color-text-tertiary)]">Auto-nudge foreground:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAutoFix(4.5)}
                  disabled={result.AA}
                  className="btn btn-outline text-xs px-3 py-1 disabled:opacity-40"
                >
                  Fix AA (4.5:1)
                </button>
                <button
                  onClick={() => handleAutoFix(7)}
                  disabled={result.AAA}
                  className="btn btn-primary text-xs px-3 py-1 disabled:opacity-40"
                >
                  Fix AAA (7:1)
                </button>
              </div>
            </div>
          </div>

          {/* Ratio & WCAG Grid */}
          <div className="panel p-5">
            <div className="flex items-baseline justify-between mb-4">
              <div>
                <div className="text-5xl font-bold font-mono tabular-nums tracking-tight text-[var(--color-text-primary)]">
                  {result.ratio}:1
                </div>
                <div className="text-xs text-[var(--color-text-tertiary)] mt-1">
                  {getColorName(fg)} on {getColorName(bg)}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {canApplyToPalette && (
                  <button
                    onClick={handleApplyFix}
                    className="btn btn-primary text-xs px-3 py-1"
                    title={`Replace swatch ${fgPaletteIndex + 1} with ${fg}`}
                  >
                    {appliedFix ? 'Applied!' : 'Apply to Palette'}
                  </button>
                )}
                <button
                  onClick={() => onCopyHex && onCopyHex(fg)}
                  className="btn btn-ghost text-xs font-mono"
                >
                  Copy FG
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'AA Normal', pass: result.AA, desc: '≥ 4.5:1' },
                { label: 'AA Large', pass: result.AA_Large, desc: '≥ 3.0:1' },
                { label: 'AAA Normal', pass: result.AAA, desc: '≥ 7.0:1' },
                { label: 'AAA Large', pass: result.AAA_Large ?? result.AA, desc: '≥ 4.5:1' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-3 rounded-xl flex items-center justify-between"
                  style={{
                    background: item.pass ? 'var(--color-surface-accent)' : 'var(--color-surface-base)',
                    border: `1px solid ${item.pass ? 'var(--color-border-accent)' : 'var(--color-border-ghost)'}`,
                  }}
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--color-text-primary)]">{item.label}</div>
                    <div className="text-[10px] font-mono text-[var(--color-text-tertiary)]">{item.desc}</div>
                  </div>
                  <span className="text-xs font-bold font-mono" style={{ color: item.pass ? 'var(--color-success)' : 'var(--color-error)' }}>
                    {item.pass ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: LIVE TYPOGRAPHY PREVIEW */}
        <div
          className="lg:col-span-7 rounded-3xl p-8 flex flex-col justify-between gap-6 border border-[var(--color-glass-border)] shadow-xl transition-colors duration-200"
          style={{ background: bg, color: fg }}
        >
          <div className="space-y-4">
            <span className="inline-block text-[11px] font-mono uppercase tracking-widest opacity-75">
              Live Legibility Preview
            </span>
            <h3 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight" style={{ color: fg }}>
              Sharp contrast makes interfaces effortless to read.
            </h3>
            <p className="text-base leading-relaxed max-w-xl opacity-90" style={{ color: fg }}>
              Body copy at 16px requires at least a 4.5:1 ratio for WCAG AA compliance, while large display text (18pt or 14pt bold) requires 3:1. Click any cell in the matrix below to test your palette pairs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t" style={{ borderColor: `${fg}26` }}>
            <span className="px-4 py-2 rounded-xl text-xs font-semibold" style={{ background: fg, color: bg }}>
              Primary Button
            </span>
            <span className="px-4 py-2 rounded-xl text-xs font-semibold border" style={{ borderColor: fg, color: fg }}>
              Outlined Button
            </span>
          </div>
        </div>
      </div>

      {/* FULL PALETTE CONTRAST MATRIX */}
      <div className="panel p-5 overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-semibold text-[var(--color-text-primary)]">Palette Contrast Matrix</h4>
            <p className="text-xs text-[var(--color-text-tertiary)]">Click any pair to inspect or auto-fix</p>
          </div>
          <span className="text-[11px] font-mono text-[var(--color-text-tertiary)]">Row = BG · Column = Text</span>
        </div>

        <table className="w-full border-separate border-spacing-1.5 text-center">
          <thead>
            <tr>
              <th className="w-20" />
              {safePalette.map((col, i) => (
                <th key={`th-${i}`} className="pb-1">
                  <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[var(--color-surface-base)] border border-[var(--color-border-ghost)]">
                    <span className="w-3 h-3 rounded-sm" style={{ background: col }} />
                    <span className="font-mono text-[10px] text-[var(--color-text-secondary)]">{col}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {safePalette.map((rowBg, rIdx) => (
              <tr key={`row-${rIdx}`}>
                <td className="text-left pr-2">
                  <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[var(--color-surface-base)] border border-[var(--color-border-ghost)]">
                    <span className="w-3 h-3 rounded-sm" style={{ background: rowBg }} />
                    <span className="font-mono text-[10px] text-[var(--color-text-secondary)]">{rowBg}</span>
                  </div>
                </td>
                {safePalette.map((colFg, cIdx) => {
                  if (rIdx === cIdx) {
                    return (
                      <td key={`cell-${rIdx}-${cIdx}`} className="p-2 rounded-xl bg-[var(--color-surface-base)] opacity-30 font-mono text-[10px]">
                        —
                      </td>
                    )
                  }
                  const ratio = contrastRatio(colFg, rowBg)
                  const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA+' : 'Fail'
                  const isSelected = colFg.toUpperCase() === fg.toUpperCase() && rowBg.toUpperCase() === bg.toUpperCase()
                  const isHardToRead = ratio < 3
                  return (
                    <td key={`cell-${rIdx}-${cIdx}`} className="p-0">
                      <button
                        onClick={() => { setFg(colFg); setBg(rowBg); setFgPaletteIndex(cIdx); setAppliedFix(false) }}
                        className={`w-full py-2.5 px-2 rounded-xl transition-transform hover:scale-105 ${isSelected ? 'ring-2 ring-[var(--color-primary)]' : ''}`}
                        style={{ background: rowBg, color: colFg }}
                        title={`${colFg} on ${rowBg}: ${ratio}:1 (${grade})`}
                      >
                        {isHardToRead ? (
                          <span className="inline-flex flex-col items-center px-1.5 py-0.5 rounded-md bg-black/75 text-white">
                            <span className="font-mono tabular-nums text-xs font-bold leading-none">{ratio}</span>
                            <span className="text-[9px] font-semibold uppercase tracking-wider text-[var(--color-error)] mt-0.5">{grade}</span>
                          </span>
                        ) : (
                          <>
                            <div className="font-mono tabular-nums text-xs font-bold leading-none">{ratio}</div>
                            <div className="text-[9px] font-semibold uppercase tracking-wider opacity-85 mt-1">{grade}</div>
                          </>
                        )}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
