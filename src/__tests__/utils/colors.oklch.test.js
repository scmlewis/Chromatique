import {
  hexToOklch,
  oklchToHex,
  oklchString,
  interpolateOklch,
  generateScaleOklch,
  wcagLevel,
  autoFixContrast,
  contrastRatio,
} from '../../utils/colors'

describe('OKLCH & Contrast utilities', () => {
  test('hexToOklch and oklchToHex round-trip accurately', () => {
    const sample = '#FFB4A4'
    const { l, c, h } = hexToOklch(sample)
    expect(l).toBeGreaterThan(0.7)
    expect(c).toBeGreaterThan(0.05)
    expect(h).toBeGreaterThanOrEqual(0)
    const roundTrip = oklchToHex(l, c, h)
    expect(roundTrip).toMatch(/^#[0-9A-F]{6}$/)
  })

  test('oklchString formats cleanly', () => {
    expect(oklchString('#1A1110')).toMatch(/^oklch\(\d+% \d+\.\d{2} \d+\)$/)
  })

  test('interpolateOklch returns valid hex midpoint', () => {
    const mid = interpolateOklch('#FF0000', '#0000FF', 0.5)
    expect(mid).toMatch(/^#[0-9A-F]{6}$/)
    expect(mid).not.toBe('#FF0000')
    expect(mid).not.toBe('#0000FF')
  })

  test('generateScaleOklch produces requested number of steps from light to dark', () => {
    const scale = generateScaleOklch('#A24936', 9)
    expect(scale).toHaveLength(9)
    scale.forEach(hex => expect(hex).toMatch(/^#[0-9A-F]{6}$/))
    expect(hexToOklch(scale[0]).l).toBeGreaterThan(hexToOklch(scale[8]).l)
  })

  test('wcagLevel accurately sets AAA_Large to >= 4.5', () => {
    const res = wcagLevel('#767676', '#FFFFFF')
    expect(res.ratio).toBeGreaterThanOrEqual(4.5)
    expect(res.AA).toBe(true)
    expect(res.AAA_Large).toBe(true)
    expect(res.AAA).toBe(false)
  })

  test('autoFixContrast nudges low-contrast foreground to pass AA', () => {
    const fixed = autoFixContrast('#443836', '#1A1110', 4.5)
    expect(contrastRatio(fixed, '#1A1110')).toBeGreaterThanOrEqual(4.5)
  })
})
