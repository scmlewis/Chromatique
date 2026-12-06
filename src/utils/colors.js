export function randomHex() {
  const hex = Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0')
  return `#${hex.toUpperCase()}`
}

export function hslToHex(h, s, l) {
  // h: 0-360, s: 0-100, l: 0-100
  s /= 100
  l /= 100
  const C = (1 - Math.abs(2 * l - 1)) * s
  const X = C * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - C / 2
  let r = 0, g = 0, b = 0
  if (0 <= h && h < 60) { r = C; g = X; b = 0 }
  else if (60 <= h && h < 120) { r = X; g = C; b = 0 }
  else if (120 <= h && h < 180) { r = 0; g = C; b = X }
  else if (180 <= h && h < 240) { r = 0; g = X; b = C }
  else if (240 <= h && h < 300) { r = X; g = 0; b = C }
  else { r = C; g = 0; b = X }
  const R = Math.round((r + m) * 255)
  const G = Math.round((g + m) * 255)
  const B = Math.round((b + m) * 255)
  return `#${[R, G, B].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`
}

export function hexToRgb(hex) {
  const c = hex.replace('#', '')
  const r = parseInt(c.substring(0,2),16)
  const g = parseInt(c.substring(2,4),16)
  const b = parseInt(c.substring(4,6),16)
  return { r, g, b }
}

export function hexToHsl(hex) {
  const { r, g, b } = hexToRgb(hex)
  const r1 = r / 255
  const g1 = g / 255
  const b1 = b / 255
  const max = Math.max(r1, g1, b1)
  const min = Math.min(r1, g1, b1)
  let h = 0, s = 0, l = (max + min) / 2
  if (max === min) {
    h = 0
    s = 0
  } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r1: h = (g1 - b1) / d + (g1 < b1 ? 6 : 0); break
      case g1: h = (b1 - r1) / d + 2; break
      case b1: h = (r1 - g1) / d + 4; break
    }
    h = h * 60
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export function rgbString(hex) {
  const { r, g, b } = hexToRgb(hex)
  return `rgb(${r}, ${g}, ${b})`
}

export function rgbToCmykFromHex(hex) {
  const { r, g, b } = hexToRgb(hex)
  const r1 = r / 255
  const g1 = g / 255
  const b1 = b / 255
  const k = 1 - Math.max(r1, g1, b1)
  let c = 0, m = 0, y = 0
  if (k < 1) {
    c = (1 - r1 - k) / (1 - k)
    m = (1 - g1 - k) / (1 - k)
    y = (1 - b1 - k) / (1 - k)
  }
  return { c: Math.round(c * 100), m: Math.round(m * 100), y: Math.round(y * 100), k: Math.round(k * 100) }
}

export function readableTextColor(hex) {
  // convert hex to luminance -> return warm dark ink or crisp white
  const c = hex.replace('#', '')
  const r = parseInt(c.substring(0,2),16)
  const g = parseInt(c.substring(2,4),16)
  const b = parseInt(c.substring(4,6),16)
  const luminance = (0.2126*r + 0.7152*g + 0.0722*b)/255
  return luminance > 0.55 ? '#1A1110' : '#FFFFFF'
}

export function srgbToLinear(c) {
  c = c / 255
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

export function relativeLuminance(hex) {
  const c = hex.replace('#', '')
  const r = parseInt(c.substring(0,2),16)
  const g = parseInt(c.substring(2,4),16)
  const b = parseInt(c.substring(4,6),16)
  const R = srgbToLinear(r)
  const G = srgbToLinear(g)
  const B = srgbToLinear(b)
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

export function contrastRatio(hex1, hex2) {
  const L1 = relativeLuminance(hex1)
  const L2 = relativeLuminance(hex2)
  const lighter = Math.max(L1, L2)
  const darker = Math.min(L1, L2)
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2))
}

export function wcagLevel(hex1, hex2) {
  const ratio = contrastRatio(hex1, hex2)
  return {
    ratio,
    AA: ratio >= 4.5,
    AA_Large: ratio >= 3,
    AAA: ratio >= 7,
    AAA_Large: ratio >= 4.5,
  }
}

/* --------
   OKLCH / OKLAB PERCEPTUAL COLOR SPACE
   -------- */
function linearToSrgbByte(c) {
  const clamped = Math.max(0, Math.min(1, c))
  const s = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055
  return Math.max(0, Math.min(255, Math.round(s * 255)))
}

export function hexToOklch(hex) {
  const { r, g, b } = hexToRgb(hex)
  const lr = srgbToLinear(r)
  const lg = srgbToLinear(g)
  const lb = srgbToLinear(b)

  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)

  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s

  const C = Math.sqrt(A * A + B * B)
  let H = Math.atan2(B, A) * (180 / Math.PI)
  if (H < 0) H += 360

  return {
    l: Number(L.toFixed(3)),
    c: Number(C.toFixed(3)),
    h: C < 0.0005 ? 0 : Math.round(H),
  }
}

export function oklchToHex(L, C, H) {
  const rad = (H * Math.PI) / 180
  const a = C * Math.cos(rad)
  const b = C * Math.sin(rad)

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b

  const l = l_ * l_ * l_
  const m = m_ * m_ * m_
  const s = s_ * s_ * s_

  const lr = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s

  const R = linearToSrgbByte(lr)
  const G = linearToSrgbByte(lg)
  const B = linearToSrgbByte(lb)

  return `#${[R, G, B].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`
}

export function oklchString(hex) {
  const { l, c, h } = hexToOklch(hex)
  return `oklch(${Math.round(l * 100)}% ${c.toFixed(2)} ${h})`
}

export function interpolateOklch(hex1, hex2, t = 0.5) {
  const c1 = hexToOklch(hex1)
  const c2 = hexToOklch(hex2)
  let dh = c2.h - c1.h
  if (dh > 180) dh -= 360
  if (dh < -180) dh += 360
  const l = c1.l + (c2.l - c1.l) * t
  const c = c1.c + (c2.c - c1.c) * t
  const h = (c1.h + dh * t + 360) % 360
  return oklchToHex(l, c, h)
}

export function generateScaleOklch(hex, steps = 9) {
  const base = hexToOklch(hex)
  const out = []
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1)
    // Lightest (0.94) to darkest (0.16)
    const L = 0.94 - t * 0.78
    // Taper chroma gently at extremes to stay in gamut & look natural
    const chromaFactor = Math.sin(Math.PI * (0.15 + 0.7 * t))
    const C = Math.min(base.c, base.c * (0.35 + 0.75 * chromaFactor))
    out.push(oklchToHex(L, C, base.h))
  }
  return out
}

export function autoFixContrast(fgHex, bgHex, targetRatio = 4.5) {
  if (contrastRatio(fgHex, bgHex) >= targetRatio) return fgHex
  const bgLum = relativeLuminance(bgHex)
  const fgOklch = hexToOklch(fgHex)
  const goLighter = bgLum < 0.35

  let bestHex = fgHex
  let bestRatio = contrastRatio(fgHex, bgHex)

  for (let step = 1; step <= 40; step++) {
    const delta = (step / 40) * (goLighter ? (0.99 - fgOklch.l) : fgOklch.l)
    const nextL = goLighter ? Math.min(0.99, fgOklch.l + delta) : Math.max(0.05, fgOklch.l - delta)
    const nextC = fgOklch.c * (1 - (step / 40) * 0.45)
    const candidate = oklchToHex(nextL, nextC, fgOklch.h)
    const ratio = contrastRatio(candidate, bgHex)
    if (ratio > bestRatio) {
      bestRatio = ratio
      bestHex = candidate
    }
    if (ratio >= targetRatio) return candidate
  }
  return bestHex
}

export function generateTintsShades(hex, steps = 5) {
  // return array of tints (lighter) and shades (darker)
  const c = hex.replace('#', '')
  const r = parseInt(c.substring(0,2),16)
  const g = parseInt(c.substring(2,4),16)
  const b = parseInt(c.substring(4,6),16)
  const tints = []
  const shades = []
  for (let i=1;i<=steps;i++){
    const f = i/(steps+1)
    // tint towards white
    const tr = Math.round(r + (255 - r)*f)
    const tg = Math.round(g + (255 - g)*f)
    const tb = Math.round(b + (255 - b)*f)
    tints.push(`#${[tr,tg,tb].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()}`)
    // shade towards black
    const sr = Math.round(r*(1-f))
    const sg = Math.round(g*(1-f))
    const sb = Math.round(b*(1-f))
    shades.push(`#${[sr,sg,sb].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()}`)
  }
  return { tints, shades }
}

export function getHarmonyColors(hex, type = 'complementary') {
  const { h, s, l } = hexToHsl(hex)
  const results = [hex]

  const add = (hueOffset, sOffset = 0, lOffset = 0) => {
    const newH = (h + hueOffset + 360) % 360
    const newS = Math.max(0, Math.min(100, s + sOffset))
    const newL = Math.max(0, Math.min(100, l + lOffset))
    results.push(hslToHex(newH, newS, newL))
  }

  switch (type) {
    case 'complementary':
      add(180)
      break
    case 'analogous':
      add(-30)
      add(30)
      break
    case 'triadic':
      add(120)
      add(240)
      break
    case 'split-complementary':
      add(150)
      add(210)
      break
    case 'tetradic':
      add(90)
      add(180)
      add(270)
      break
    case 'monochromatic':
      add(0, -20, 20)
      add(0, -10, -10)
      add(0, 10, 10)
      add(0, 20, -20)
      break
    default:
      break
  }

  return results
}

/**
 * Simulates various color blindness conditions using LMS color space transformations.
 * Reference: Viénot, Brettel and Mollon (1999) & Machado, Oliveira and Fernandes (2009)
 */
export function simulateBlindness(hex, type = 'protanopia') {
  const { r, g, b } = hexToRgb(hex)
  
  // Linear RGB
  const rl = srgbToLinear(r) * 100
  const gl = srgbToLinear(g) * 100
  const bl = srgbToLinear(b) * 100

  let rf = rl, gf = gl, bf = bl

  switch (type) {
    case 'protanopia': // Red-blind
      rf = 0.56667 * rl + 0.43333 * gl + 0 * bl
      gf = 0.55833 * rl + 0.44167 * gl + 0 * bl
      bf = 0 * rl + 0.24167 * gl + 0.75833 * bl
      break
    case 'deuteranopia': // Green-blind
      rf = 0.625 * rl + 0.375 * gl + 0 * bl
      gf = 0.7 * rl + 0.3 * gl + 0 * bl
      bf = 0 * rl + 0.3 * gl + 0.7 * bl
      break
    case 'tritanopia': // Blue-blind
      rf = 0.95 * rl + 0.05 * gl + 0 * bl
      gf = 0 * rl + 0.43333 * gl + 0.56667 * bl
      bf = 0 * rl + 0.475 * gl + 0.525 * bl
      break
    case 'achromatopsia': // Total color blind (Grayscale)
      const grey = rl * 0.2126 + gl * 0.7152 + bl * 0.0722
      rf = gf = bf = grey
      break
    default:
      break
  }

  // Linear to sRGB
  const toSRGB = (c) => {
    c /= 100
    c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055
    return Math.max(0, Math.min(255, Math.round(c * 255)))
  }

  const R = toSRGB(rf)
  const G = toSRGB(gf)
  const B = toSRGB(bf)

  return `#${[R, G, B].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`
}
