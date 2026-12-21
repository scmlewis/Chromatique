import React, { useState, useMemo } from 'react'
import PropTypes from 'prop-types'
import { oklchString } from '../utils/colors'
import { safeCopyToClipboard } from '../utils/storage'

const ROLES = ['primary', 'secondary', 'accent', 'surface', 'muted', 'highlight', 'extra-1', 'extra-2', 'extra-3', 'extra-4']

const FORMATS = [
  { id: 'css-oklch', label: 'CSS (OKLCH)' },
  { id: 'css-hex', label: 'CSS (HEX)' },
  { id: 'tailwind-v4', label: 'Tailwind v4' },
  { id: 'tailwind-v3', label: 'Tailwind v3' },
  { id: 'tokens', label: 'W3C Tokens' },
  { id: 'scss', label: 'SCSS' },
  { id: 'svg', label: 'SVG' },
  { id: 'hex', label: 'HEX List' },
]

export default function ExportModal({ isOpen, onClose, colors = [], onExportJSON, onDownloadPNG }) {
  const [format, setFormat] = useState('css-oklch')
  const [copied, setCopied] = useState(false)

  const code = useMemo(() => {
    const list = colors || []
    switch (format) {
      case 'css-oklch':
        return `:root {\n${list.map((c, i) => `  --color-${ROLES[i] || `swatch-${i + 1}`}: ${oklchString(c)}; /* ${c} */`).join('\n')}\n}`
      case 'css-hex':
        return `:root {\n${list.map((c, i) => `  --color-${ROLES[i] || `swatch-${i + 1}`}: ${c};`).join('\n')}\n}`
      case 'tailwind-v4':
        return `@theme {\n${list.map((c, i) => `  --color-palette-${ROLES[i] || i + 1}: ${oklchString(c)};`).join('\n')}\n}`
      case 'tailwind-v3':
        return `module.exports = {\n  theme: {\n    extend: {\n      colors: {\n${list.map((c, i) => `        '${ROLES[i] || `palette-${i + 1}`}': '${c}',`).join('\n')}\n      }\n    }\n  }\n}`
      case 'tokens':
        return JSON.stringify(
          {
            palette: Object.fromEntries(
              list.map((c, i) => [ROLES[i] || `color-${i + 1}`, { $type: 'color', $value: c }])
            ),
          },
          null,
          2
        )
      case 'scss':
        return `$palette: (\n${list.map((c, i) => `  "${ROLES[i] || `color-${i + 1}`}": ${c}`).join(',\n')}\n);`
      case 'svg': {
        const w = 120, h = 120, pad = 16
        const totalW = list.length * w + pad * 2
        const totalH = h + pad * 2 + 32
        const rects = list.map((c, i) => {
          const x = pad + i * w
          return `  <rect x="${x}" y="${pad}" width="${w - 6}" height="${h}" fill="${c}" rx="10"/>\n  <text x="${x + (w - 6) / 2}" y="${pad + h + 20}" text-anchor="middle" fill="#a09493" font-family="monospace" font-size="11">${c}</text>`
        }).join('\n')
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">\n  <rect width="${totalW}" height="${totalH}" fill="#1a1110" rx="14"/>\n${rects}\n</svg>`
      }
      case 'hex':
      default:
        return list.join('\n')
    }
  }, [colors, format])

  if (!isOpen) return null

  const handleCopy = async () => {
    const result = await safeCopyToClipboard(code)
    if (result.success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div
        className="w-full max-w-2xl glass-pill rounded-3xl p-6 max-h-[88dvh] flex flex-col gap-5 animate-pop"
        style={{ background: 'var(--color-surface-glass-strong)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-[var(--color-text-primary)] tracking-tight">Export Studio</h3>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">Copy production-ready code or download assets</p>
          </div>
          <button onClick={onClose} className="icon-btn" aria-label="Close export modal">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>

        {/* Palette Strip Preview */}
        <div className="flex h-10 rounded-xl overflow-hidden border border-white/10">
          {colors.map((c, i) => (
            <div key={i} className="flex-1" style={{ background: c }} title={c} />
          ))}
        </div>

        {/* Format Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {FORMATS.map(f => (
            <button
              key={f.id}
              onClick={() => { setFormat(f.id); setCopied(false) }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                format === f.id
                  ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] font-semibold'
                  : 'bg-[var(--color-surface-base)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border-ghost)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Live Code Preview */}
        <div className="relative flex-1 min-h-[180px] overflow-auto rounded-2xl bg-[var(--color-surface-base)] border border-[var(--color-border-ghost)] p-4">
          <pre className="text-xs font-mono text-[var(--color-text-primary)] leading-relaxed whitespace-pre-wrap break-all">
            {code}
          </pre>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--color-border-ghost)]">
          <div className="flex items-center gap-2">
            <button onClick={() => onExportJSON && onExportJSON(colors)} className="btn btn-outline text-xs">
              Download JSON
            </button>
            <button onClick={() => onDownloadPNG && onDownloadPNG(colors, 'chromatique-palette')} className="btn btn-outline text-xs">
              Download PNG
            </button>
          </div>
          <button onClick={handleCopy} className="btn btn-primary text-xs px-5 py-2 font-semibold">
            {copied ? 'Copied to Clipboard' : 'Copy Code'}
          </button>
        </div>
      </div>
    </div>
  )
}

ExportModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  colors: PropTypes.arrayOf(PropTypes.string),
  onExportJSON: PropTypes.func,
  onDownloadPNG: PropTypes.func,
}
