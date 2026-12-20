import React, { useState, useMemo } from 'react'
import PropTypes from 'prop-types'
import { readableTextColor, contrastRatio, relativeLuminance } from '../utils/colors'

const TEMPLATES = [
  { id: 'dashboard', label: 'SaaS Dashboard' },
  { id: 'editorial', label: 'Editorial Hero' },
  { id: 'mobile', label: 'Mobile App' },
]

export default function UIVisualizer({ palette = [], onCopyHex, onOpenExport }) {
  const safePalette = palette.length >= 2 ? palette : ['#1A1110', '#2A211F', '#FFB4A4', '#E8A849', '#F0EBE9']

  // Smart initial role assignment sorted by luminance
  const defaultMapping = useMemo(() => {
    const indexed = safePalette.map((hex, i) => ({ hex, i, lum: relativeLuminance(hex) }))
    const sorted = [...indexed].sort((a, b) => a.lum - b.lum)
    const bgIdx = sorted[0]?.i ?? 0
    const surfaceIdx = sorted[Math.min(1, sorted.length - 1)]?.i ?? 0
    const primaryIdx = sorted[Math.floor(sorted.length / 2)]?.i ?? 0
    const secondaryIdx = sorted[Math.max(0, sorted.length - 2)]?.i ?? 0
    const accentIdx = sorted[sorted.length - 1]?.i ?? 0
    return { bg: bgIdx, surface: surfaceIdx, primary: primaryIdx, secondary: secondaryIdx, accent: accentIdx }
  }, [safePalette.join(',')])

  const [roleMap, setRoleMap] = useState(defaultMapping)
  const [template, setTemplate] = useState('dashboard')
  const [autoInk, setAutoInk] = useState(true)

  const getHex = (idx) => safePalette[idx % safePalette.length] || '#1A1110'
  const bg = getHex(roleMap.bg)
  const surface = getHex(roleMap.surface)
  const primary = getHex(roleMap.primary)
  const secondary = getHex(roleMap.secondary)
  const accent = getHex(roleMap.accent)

  const textOnBg = autoInk ? readableTextColor(bg) : accent
  const textOnSurface = autoInk ? readableTextColor(surface) : accent
  const textOnPrimary = readableTextColor(primary)
  const textOnSecondary = readableTextColor(secondary)
  const mutedOnSurface = textOnSurface === '#1A1110' ? 'rgba(26,17,16,0.65)' : 'rgba(255,255,255,0.68)'
  const borderOnSurface = textOnSurface === '#1A1110' ? 'rgba(26,17,16,0.12)' : 'rgba(255,255,255,0.12)'

  const handleShuffleRoles = () => {
    const indices = safePalette.map((_, i) => i)
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[indices[i], indices[j]] = [indices[j], indices[i]]
    }
    setRoleMap({
      bg: indices[0] ?? 0,
      surface: indices[1] ?? 0,
      primary: indices[2] ?? 0,
      secondary: indices[3] ?? 0,
      accent: indices[4] ?? indices[0] ?? 0,
    })
  }

  const cycleRole = (key) => {
    setRoleMap(prev => ({ ...prev, [key]: (prev[key] + 1) % safePalette.length }))
  }

  const primaryContrast = contrastRatio(textOnPrimary, primary)
  const bgContrast = contrastRatio(textOnBg, bg)

  const roles = [
    { key: 'bg', label: 'Canvas BG', hex: bg },
    { key: 'surface', label: 'Surface', hex: surface },
    { key: 'primary', label: 'Primary CTA', hex: primary },
    { key: 'secondary', label: 'Secondary', hex: secondary },
    { key: 'accent', label: 'Highlight', hex: accent },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* TOP CONTROLS */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[var(--color-surface-raised)] border border-[var(--color-border-ghost)]">
        <div className="flex items-center gap-1.5 bg-[var(--color-surface-base)] p-1 rounded-xl border border-[var(--color-border-ghost)]">
          {TEMPLATES.map(t => (
            <button
              key={t.id}
              onClick={() => setTemplate(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                template === t.id
                  ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] font-semibold'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-[var(--color-text-secondary)] cursor-pointer mr-2">
            <input
              type="checkbox"
              checked={autoInk}
              onChange={(e) => setAutoInk(e.target.checked)}
              className="accent-[var(--color-primary)] rounded"
            />
            <span>Auto-contrast ink</span>
          </label>
          <button onClick={handleShuffleRoles} className="btn btn-primary text-xs px-3.5 py-1.5">
            Shuffle Roles
          </button>
          {onOpenExport && (
            <button onClick={onOpenExport} className="btn btn-outline text-xs px-3 py-1.5">
              Export Code
            </button>
          )}
          <button onClick={() => setRoleMap(defaultMapping)} className="btn btn-outline text-xs px-3 py-1.5">
            Reset
          </button>
        </div>
      </div>

      {/* ROLE MAPPING STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {roles.map(r => (
          <button
            key={r.key}
            onClick={() => cycleRole(r.key)}
            className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--color-surface-raised)] border border-[var(--color-border-ghost)] hover:border-[var(--color-border-accent)] transition-all text-left group"
            title="Click to cycle color from palette"
          >
            <span
              className="w-8 h-8 rounded-lg shrink-0 ring-1 ring-white/15 transition-transform group-hover:scale-105"
              style={{ background: r.hex }}
            />
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-[var(--color-text-tertiary)] font-semibold">{r.label}</div>
              <div className="font-mono tabular-nums text-xs font-semibold text-[var(--color-text-primary)] truncate">{r.hex}</div>
            </div>
          </button>
        ))}
      </div>

      {/* LIVE MOCKUP FRAME */}
      <div
        className="rounded-3xl overflow-hidden border border-[var(--color-glass-border)] shadow-2xl transition-colors duration-300"
        style={{ background: bg, color: textOnBg }}
      >
        {/* Mockup Browser Chrome */}
        <div
          className="px-4 sm:px-5 py-3 flex items-center justify-between gap-2 border-b"
          style={{ borderColor: borderOnSurface, background: surface, color: textOnSurface }}
        >
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full opacity-40" style={{ background: textOnSurface }} />
            <span className="w-2.5 h-2.5 rounded-full opacity-40" style={{ background: textOnSurface }} />
            <span className="w-2.5 h-2.5 rounded-full opacity-40" style={{ background: textOnSurface }} />
          </div>
          <div className="text-[11px] font-mono tabular-nums opacity-75 truncate">
            BG {bgContrast}:1 · CTA {primaryContrast}:1
          </div>
          <button
            onClick={() => onCopyHex && onCopyHex(primary)}
            className="text-[11px] font-mono px-2 py-0.5 rounded-md opacity-80 hover:opacity-100"
            style={{ background: primary, color: textOnPrimary }}
          >
            {primary}
          </button>
        </div>

        {/* TEMPLATE 1: SAAS DASHBOARD */}
        {template === 'dashboard' && (
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div
              className="lg:col-span-3 rounded-2xl p-4 flex flex-col justify-between gap-6 border"
              style={{ background: surface, color: textOnSurface, borderColor: borderOnSurface }}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg" style={{ background: primary }} />
                  <span className="font-bold text-sm tracking-tight">Kestrel Studio</span>
                </div>
                <div className="space-y-1">
                  {['Overview', 'Revenue', 'Cohorts', 'Experiments', 'Settings'].map((item, idx) => (
                    <div
                      key={item}
                      className="px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between"
                      style={idx === 0 ? { background: primary, color: textOnPrimary } : { color: mutedOnSurface }}
                    >
                      <span>{item}</span>
                      {idx === 2 && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: secondary, color: textOnSecondary }}>
                          14
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-3 rounded-xl border" style={{ borderColor: borderOnSurface, background: bg, color: textOnBg }}>
                <div className="text-[11px] font-semibold">Q4 Forecast</div>
                <div className="text-[10px] opacity-70 mt-0.5">Tracking 18.4% ahead of target</div>
              </div>
            </div>

            <div className="lg:col-span-9 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold tracking-tight" style={{ color: textOnBg }}>Performance Overview</h3>
                  <p className="text-xs opacity-70 mt-0.5" style={{ color: textOnBg }}>Live telemetry styled with your active palette</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold border"
                    style={{ borderColor: borderOnSurface, background: surface, color: textOnSurface }}
                  >
                    Export CSV
                  </button>
                  <button
                    className="px-4 py-2 rounded-xl text-xs font-semibold shadow-sm"
                    style={{ background: primary, color: textOnPrimary }}
                  >
                    New Campaign
                  </button>
                </div>
              </div>

              {/* KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Net Revenue', value: '$84,290', delta: '+14.2%', badgeBg: primary, badgeInk: textOnPrimary },
                  { label: 'Active Workspaces', value: '3,418', delta: '+8.7%', badgeBg: secondary, badgeInk: textOnSecondary },
                  { label: 'Conversion Rate', value: '6.84%', delta: '+1.9%', badgeBg: accent, badgeInk: readableTextColor(accent) },
                ].map(kpi => (
                  <div
                    key={kpi.label}
                    className="p-4 rounded-2xl border"
                    style={{ background: surface, color: textOnSurface, borderColor: borderOnSurface }}
                  >
                    <div className="text-[11px] font-medium" style={{ color: mutedOnSurface }}>{kpi.label}</div>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="text-2xl font-bold font-mono tabular-nums tracking-tight">{kpi.value}</span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full" style={{ background: kpi.badgeBg, color: kpi.badgeInk }}>
                        {kpi.delta}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Chart Card */}
              <div
                className="p-5 rounded-2xl border"
                style={{ background: surface, color: textOnSurface, borderColor: borderOnSurface }}
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-semibold">Monthly Palette Activity</span>
                  <div className="flex items-center gap-3 text-[11px]" style={{ color: mutedOnSurface }}>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: primary }} /> Direct</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: secondary }} /> Organic</span>
                  </div>
                </div>
                <div className="h-36 flex items-end gap-2.5 sm:gap-4">
                  {[42, 68, 55, 86, 74, 95, 62, 88].map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <div className="w-full flex items-end gap-1 h-full">
                        <div className="flex-1 rounded-t-md transition-all duration-300" style={{ height: `${val}%`, background: primary }} />
                        <div className="flex-1 rounded-t-md transition-all duration-300" style={{ height: `${Math.max(20, val - 24)}%`, background: secondary }} />
                      </div>
                      <span className="text-[10px] font-mono" style={{ color: mutedOnSurface }}>M{i + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TEMPLATE 2: EDITORIAL HERO */}
        {template === 'editorial' && (
          <div className="p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span
                className="inline-block px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider"
                style={{ background: secondary, color: textOnSecondary }}
              >
                Issue 09 · Autumn Monograph
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08]" style={{ color: textOnBg }}>
                Crafted color systems for unmistakable products.
              </h2>
              <p className="text-sm sm:text-base max-w-xl leading-relaxed opacity-80" style={{ color: textOnBg }}>
                Test hierarchy, readability, and surface contrast in real time before writing a single line of CSS.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  className="px-6 py-3 rounded-xl text-sm font-semibold shadow-md"
                  style={{ background: primary, color: textOnPrimary }}
                >
                  Start Designing
                </button>
                <button
                  className="px-5 py-3 rounded-xl text-sm font-medium border"
                  style={{ borderColor: borderOnSurface, background: surface, color: textOnSurface }}
                >
                  Inspect Tokens
                </button>
              </div>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="col-span-2 p-6 rounded-2xl border" style={{ background: surface, color: textOnSurface, borderColor: borderOnSurface }}>
                <div className="text-xs font-mono uppercase tracking-wider opacity-60">Primary Surface</div>
                <div className="text-2xl font-bold mt-2">Balanced Rhythm</div>
                <div className="mt-4 h-2 rounded-full overflow-hidden" style={{ background: bg }}>
                  <div className="h-full w-3/4 rounded-full" style={{ background: primary }} />
                </div>
              </div>
              <div className="p-5 rounded-2xl" style={{ background: primary, color: textOnPrimary }}>
                <div className="text-2xl font-bold font-mono">4.8×</div>
                <div className="text-xs opacity-80 mt-1">Faster handoff</div>
              </div>
              <div className="p-5 rounded-2xl" style={{ background: secondary, color: textOnSecondary }}>
                <div className="text-2xl font-bold font-mono">AA+</div>
                <div className="text-xs opacity-80 mt-1">Verified ink</div>
              </div>
            </div>
          </div>
        )}

        {/* TEMPLATE 3: MOBILE APP */}
        {template === 'mobile' && (
          <div className="p-8 flex justify-center">
            <div
              className="w-full max-w-[340px] rounded-[32px] p-5 border-4 shadow-2xl space-y-5"
              style={{ background: surface, color: textOnSurface, borderColor: borderOnSurface }}
            >
              <div className="w-20 h-1.5 rounded-full mx-auto opacity-30" style={{ background: textOnSurface }} />
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs opacity-60">Good evening</div>
                  <div className="text-lg font-bold tracking-tight">Studio Wallet</div>
                </div>
                <div className="w-9 h-9 rounded-full" style={{ background: secondary }} />
              </div>
              <div className="p-5 rounded-2xl space-y-4" style={{ background: primary, color: textOnPrimary }}>
                <div className="text-xs opacity-80">Total Balance</div>
                <div className="text-3xl font-bold font-mono tabular-nums">$12,480.50</div>
                <div className="flex items-center justify-between text-[11px] font-mono opacity-80">
                  <span>•••• 4821</span>
                  <span>09/28</span>
                </div>
              </div>
              <div className="space-y-2.5">
                {[
                  { name: 'Foundry Fonts', amount: '-$148.00' },
                  { name: 'Client Retainer', amount: '+$3,200.00' },
                  { name: 'Print Proofing', amount: '-$64.50' },
                ].map(tx => (
                  <div key={tx.name} className="flex items-center justify-between p-3 rounded-xl" style={{ background: bg, color: textOnBg }}>
                    <span className="text-xs font-medium">{tx.name}</span>
                    <span className="text-xs font-mono tabular-nums font-semibold">{tx.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

UIVisualizer.propTypes = {
  palette: PropTypes.arrayOf(PropTypes.string),
  onCopyHex: PropTypes.func,
}
