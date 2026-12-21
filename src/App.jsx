import React, { useEffect, useState, useRef } from 'react'
import TabContents from './components/TabContents'
import HelpModal from './components/HelpModal'
import SettingsModal from './components/SettingsModal'
import StudioTopbar from './components/StudioTopbar'
import CommandPalette from './components/CommandPalette'
import ExportModal from './components/ExportModal'
import Toast from './components/Toast'
import { randomHex, getHarmonyColors, hexToHsl, hslToHex, interpolateOklch } from './utils/colors'
import { safeCopyToClipboard } from './utils/storage'
import { TOAST_DURATION, DEFAULT_PALETTE_COUNT } from './constants'

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/
const MAX_IMPORT_FILE_BYTES = 100 * 1024 // 100 KB

function normalizeHexColor(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (HEX_COLOR_RE.test(trimmed)) return trimmed.toUpperCase()
  if (/^#[0-9A-Fa-f]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase()
  }
  return null
}

function isValidHexList(value) {
  return Array.isArray(value) && value.every(c => normalizeHexColor(c) !== null)
}

function isValidFavorites(value) {
  return (
    Array.isArray(value) &&
    value.every(
      item =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        isValidHexList(item.colors)
    )
  )
}

function isValidSettings(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function useLocalStorage(key, initial, validate) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) return initial
      const parsed = JSON.parse(raw)
      if (validate && !validate(parsed)) return initial
      return parsed
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {
      // ignore quota errors
    }
  }, [key, state])
  return [state, setState]
}

export default function App() {
  const [palette, setPalette] = useLocalStorage('palette:current', [], isValidHexList)
  const [count, setCount] = useState(() => (Array.isArray(palette) && palette.length >= 2 ? Math.min(10, palette.length) : DEFAULT_PALETTE_COUNT))
  const [locks, setLocks] = useLocalStorage('palette:locks', [], v => Array.isArray(v))
  const [favorites, setFavorites] = useLocalStorage('palette:favs', [], isValidFavorites)
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)
  const fileInputRef = useRef(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [showGlobalExport, setShowGlobalExport] = useState(false)
  const [settings, setSettings] = useLocalStorage('palette:settings', { showCMYK: true, defaultCopy: 'hex', reducedMotion: false }, isValidSettings)
  const [isGenerating, setIsGenerating] = useState(false)
  const [currentTool, setCurrentTool] = useLocalStorage('palette:tool', 'palette', v => typeof v === 'string')
  const [genMode, setGenMode] = useLocalStorage('palette:gen-mode', 'random', v => typeof v === 'string')

  const [history, setHistory] = useState(() => (Array.isArray(palette) && palette.length > 0 ? [palette] : []))
  const [historyIndex, setHistoryIndex] = useState(() => (Array.isArray(palette) && palette.length > 0 ? 0 : -1))

  function pushHistory(newPalette) {
    setHistory(prev => {
      const trimmed = prev.slice(0, historyIndex + 1)
      return [...trimmed, newPalette]
    })
    setHistoryIndex(prev => prev + 1)
  }

  function undo() {
    if (historyIndex > 0) {
      const nextIdx = historyIndex - 1
      setHistoryIndex(nextIdx)
      setPalette(history[nextIdx])
    }
  }

  function redo() {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1
      setHistoryIndex(nextIdx)
      setPalette(history[nextIdx])
    }
  }

  // Load palette from URL hash on mount
  useEffect(() => {
    try {
      const hash = window.location.hash.slice(1)
      if (hash) {
        const decoded = decodeURIComponent(hash)
        const colors = decoded
          .split(',')
          .map(c => (c.startsWith('#') ? c : `#${c}`))
          .filter(c => /^#[0-9A-Fa-f]{6}$/i.test(c))
        if (colors.length >= 2) {
          setPalette(colors)
          setCount(colors.length)
          setLocks(Array.from({ length: colors.length }, () => false))
          showToast(`Loaded ${colors.length} colors from shared link`, 'info')
        }
      }
    } catch {
      // ignore invalid hash
    }
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        setShowCommandPalette(open => !open)
        return
      }

      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return

      if (e.key === ' ' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        generatePalette()
      } else if ((e.key === 'l' || e.key === 'L') && !e.ctrlKey && !e.metaKey) {
        setLocks(prev => {
          const anyUnlocked = prev && prev.some(l => !l)
          return Array.from({ length: palette.length }, () => anyUnlocked)
        })
      } else if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        e.preventDefault()
        undo()
      } else if ((e.key === 'y' && (e.ctrlKey || e.metaKey)) || (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey)) {
        e.preventDefault()
        redo()
      } else if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey) {
        sharePalette()
      } else if (e.key === 'Escape' && !showSettings && !showHelp && !showCommandPalette && currentTool !== 'palette') {
        setCurrentTool('palette')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [palette, history, historyIndex, showSettings, showHelp, showCommandPalette, currentTool])

  useEffect(() => {
    if (!palette || palette.length === 0) {
      generatePalette()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleCountChange(nextCount) {
    const clamped = Math.max(2, Math.min(10, nextCount))
    setCount(clamped)
    if (!palette || palette.length === 0) return
    if (clamped > palette.length) {
      const additions = []
      let last = palette[palette.length - 1]
      for (let i = palette.length; i < clamped; i++) {
        const nextHex = randomHex()
        additions.push(genMode === 'random' ? nextHex : interpolateOklch(last, nextHex, 0.65))
        last = additions[additions.length - 1]
      }
      const next = [...palette, ...additions]
      setPalette(next)
      setLocks(prev => [...(prev || []), ...additions.map(() => false)])
      pushHistory(next)
    } else if (clamped < palette.length) {
      const next = palette.slice(0, clamped)
      setPalette(next)
      setLocks(prev => (prev || []).slice(0, clamped))
      pushHistory(next)
    }
  }

  function generatePalette(forceCount) {
    setIsGenerating(true)
    setTimeout(() => {
      const n = forceCount ?? count
      let next = []

      if (genMode === 'random') {
        next = Array.from({ length: n }, (_, i) => {
          if (locks && locks[i]) return palette[i] || randomHex()
          return randomHex()
        })
      } else {
        const seed = palette.find((_, i) => locks[i]) || randomHex()
        const harmonyColors = getHarmonyColors(seed, genMode)
        next = Array.from({ length: n }, (_, i) => {
          if (locks && locks[i]) return palette[i]
          const base = harmonyColors[i % harmonyColors.length] || randomHex()
          if (i >= harmonyColors.length) {
            const { h, s, l } = hexToHsl(base)
            const shiftCount = Math.floor(i / harmonyColors.length)
            const newS = Math.max(10, Math.min(100, s + (shiftCount * 10 > 50 ? -20 : 10)))
            const newL = Math.max(10, Math.min(90, l + (shiftCount % 2 === 0 ? 15 : -15)))
            return hslToHex(h, newS, newL)
          }
          return base
        })
      }

      setPalette(next)
      pushHistory(next)
      setLocks(l => Array.from({ length: n }, (_, i) => !!(l && l[i])))
      setIsGenerating(false)
    }, 80)
  }

  function toggleLock(index) {
    setLocks(prev => {
      const copy = [...(prev || [])]
      copy[index] = !copy[index]
      return copy
    })
  }

  function updateColor(index, newColor) {
    setPalette(prev => {
      const copy = [...prev]
      copy[index] = newColor
      return copy
    })
  }

  function reorderPalette(fromIndex, toIndex) {
    if (!Array.isArray(palette) || fromIndex === toIndex) return
    const next = [...palette]
    const [moved] = next.splice(fromIndex, 1)
    next.splice(toIndex, 0, moved)
    setPalette(next)
    pushHistory(next)
    setLocks(prev => {
      const nextLocks = prev ? [...prev] : []
      const [movedLock] = nextLocks.splice(fromIndex, 1)
      nextLocks.splice(toIndex, 0, movedLock)
      return nextLocks
    })
  }

  function insertColorAt(index) {
    if (!palette || palette.length >= 10) return
    const left = palette[index]
    const right = palette[index + 1] || palette[index]
    const mid = interpolateOklch(left, right, 0.5)
    const next = [...palette]
    next.splice(index + 1, 0, mid)
    const nextLocks = [...(locks || [])]
    nextLocks.splice(index + 1, 0, false)
    setPalette(next)
    setCount(next.length)
    setLocks(nextLocks)
    pushHistory(next)
  }

  function removeColorAt(index) {
    if (!palette || palette.length <= 2) return
    const next = palette.filter((_, i) => i !== index)
    const nextLocks = (locks || []).filter((_, i) => i !== index)
    setPalette(next)
    setCount(next.length)
    setLocks(nextLocks)
    pushHistory(next)
  }

  async function copyHex(hex) {
    const result = await safeCopyToClipboard(hex)
    if (!result.success) {
      showToast('Failed to copy to clipboard', 'error')
    }
  }

  function saveFavorite(colors, name, tags = []) {
    const toSave = Array.isArray(colors) && colors.length > 0 ? colors : palette
    if (!toSave || toSave.length === 0) return
    const id = Date.now().toString()
    const item = {
      id,
      name: name || `Palette ${new Date(Number(id)).toLocaleDateString()}`,
      colors: toSave,
      createdAt: id,
      tags: Array.isArray(tags) ? tags : [],
    }
    setFavorites(prev => [item, ...(prev || [])])
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast({ id, message: `Saved: ${item.name}`, actionLabel: 'Undo', previewColors: toSave, type: 'success' })
    toastTimerRef.current = setTimeout(() => { setToast(null); toastTimerRef.current = null }, TOAST_DURATION)
  }

  function handleUndoSave(id) {
    setFavorites(prev => (prev || []).filter(f => f.id !== id))
    closeToast()
  }

  function closeToast() {
    if (toastTimerRef.current) { clearTimeout(toastTimerRef.current); toastTimerRef.current = null }
    setToast(null)
  }

  function showToast(message, type = 'info') {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast({ message, type })
    toastTimerRef.current = setTimeout(() => { setToast(null); toastTimerRef.current = null }, TOAST_DURATION)
  }

  async function sharePalette() {
    if (!palette || palette.length === 0) return
    const hash = palette.map(c => c.replace('#', '')).join(',')
    const url = `${window.location.origin}${window.location.pathname}#${hash}`
    const result = await safeCopyToClipboard(url)
    if (result.success) {
      showToast('Share link copied to clipboard', 'success')
    } else {
      showToast('Failed to copy link', 'error')
    }
  }

  function loadFavorite(colors) {
    setPalette(colors)
    setCount(colors.length)
    setLocks(Array.from({ length: colors.length }, () => false))
    pushHistory(colors)
  }

  function removeFavorite(id) {
    setFavorites(prev => (prev || []).filter(f => f.id !== id))
  }

  function renameFavorite(id, newName) {
    setFavorites(prev => (prev || []).map(f => (f.id === id ? { ...f, name: newName } : f)))
  }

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

  function exportJSON(colors) {
    const toExport = Array.isArray(colors) && colors.length > 0 ? colors : palette
    const payload = JSON.stringify({ colors: toExport }, null, 2)
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'palette.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function onClickImport() {
    fileInputRef.current?.click()
  }

  async function handleFilePicked(e) {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    try {
      if (file.size > MAX_IMPORT_FILE_BYTES) {
        throw new Error('File too large (max 100 KB)')
      }
      const text = await file.text()
      const parsed = JSON.parse(text)
      let colors = []
      if (Array.isArray(parsed)) colors = parsed
      else if (parsed && Array.isArray(parsed.colors)) colors = parsed.colors
      else if (parsed && Array.isArray(parsed.palette)) colors = parsed.palette
      if (!Array.isArray(colors) || colors.length === 0) throw new Error('No colors found')
      const normalized = colors
        .slice(0, 10)
        .map(normalizeHexColor)
        .filter(Boolean)
      if (normalized.length === 0) {
        throw new Error('No valid hex colors found')
      }
      setPalette(normalized)
      setCount(normalized.length)
      setLocks(Array.from({ length: normalized.length }, () => false))
      pushHistory(normalized)
      showToast(`Imported ${normalized.length} colors`, 'success')
    } catch (err) {
      showToast('Import failed: ' + (err.message || 'invalid file'), 'error')
    } finally {
      e.target.value = null
    }
  }

  // Ambient live palette wash behind secondary studio views
  const ambientBg = palette && palette.length >= 2
    ? `radial-gradient(circle at 15% 15%, ${palette[0]}26 0%, transparent 48%), radial-gradient(circle at 85% 80%, ${palette[1]}22 0%, transparent 50%), var(--color-surface-base)`
    : 'var(--color-surface-base)'

  return (
    <div
      className="relative min-h-[100dvh] w-full text-[var(--color-text-primary)] overflow-x-hidden"
      style={{ background: currentTool === 'palette' ? 'var(--color-surface-base)' : ambientBg }}
    >
      {/* Subtle Tactile Micro-Grain */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* Floating Glass Topbar */}
      <StudioTopbar
        currentTool={currentTool}
        onToolChange={setCurrentTool}
        palette={palette}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={undo}
        onRedo={redo}
        onOpenCommandPalette={() => setShowCommandPalette(true)}
        onOpenExport={() => setShowGlobalExport(true)}
        onShare={sharePalette}
        onImport={onClickImport}
        onOpenSettings={() => setShowSettings(true)}
        onOpenHelp={() => setShowHelp(true)}
        favoritesCount={(favorites || []).length}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFilePicked}
        style={{ display: 'none' }}
      />

      {/* Main Canvas or Floating Glass Workbench */}
      <main className="w-full min-h-[100dvh]">
        <TabContents
          tab={currentTool}
          onToolChange={setCurrentTool}
          palette={palette}
          locks={locks}
          favorites={favorites}
          onToggleLock={toggleLock}
          onUpdateColor={updateColor}
          onReorderPalette={reorderPalette}
          onInsertColorAt={insertColorAt}
          onRemoveColorAt={removeColorAt}
          onCopy={copyHex}
          onSaveFavorite={saveFavorite}
          onExportJSON={exportJSON}
          onOpenExport={() => setShowGlobalExport(true)}
          onGeneratePalette={generatePalette}
          count={count}
          setCount={handleCountChange}
          genMode={genMode}
          setGenMode={setGenMode}
          onLoadFavorite={loadFavorite}
          onRemoveFavorite={removeFavorite}
          onRenameFavorite={renameFavorite}
          settings={settings}
          onApplyPalette={(cols) => {
            setPalette(cols)
            setCount(cols.length)
            setLocks(Array.from({ length: cols.length }, () => false))
            pushHistory(cols)
          }}
          isGenerating={isGenerating}
        />
      </main>

      {/* Command Palette (Cmd/Ctrl + K) */}
      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        onSelectTool={setCurrentTool}
        onGenerate={generatePalette}
        onOpenExport={() => setShowGlobalExport(true)}
        onShare={sharePalette}
        onOpenSettings={() => setShowSettings(true)}
        onOpenHelp={() => setShowHelp(true)}
      />

      {/* Global Export Studio Modal */}
      <ExportModal
        isOpen={showGlobalExport}
        onClose={() => setShowGlobalExport(false)}
        colors={palette}
        onExportJSON={exportJSON}
        onDownloadPNG={downloadPalettePNG}
      />

      {/* Settings & Help Modals */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSettingsChange={setSettings}
      />

      {showHelp && (
        <HelpModal
          onClose={() => setShowHelp(false)}
          settings={settings}
          setSettings={setSettings}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          actionLabel={toast.actionLabel}
          previewColors={toast.previewColors}
          type={toast.type || 'info'}
          onAction={() => handleUndoSave(toast.id)}
          onClose={closeToast}
        />
      )}
    </div>
  )
}
