import React from 'react'

export default function Toast({ message, actionLabel, onAction, onClose, previewColors = [], type = 'info' }) {
  return (
    <div className="fixed top-20 sm:top-auto sm:bottom-6 right-3 sm:right-6 z-50 max-w-[calc(100vw-24px)] sm:max-w-sm pointer-events-auto">
      <div
        className="glass-pill rounded-2xl px-4 py-3 animate-pop flex flex-col gap-2.5"
        style={{ background: 'var(--color-surface-glass-strong)' }}
      >
        <div className="flex items-center gap-3">
          {type === 'success' && (
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-success)] shrink-0" aria-hidden="true" />
          )}
          {type === 'error' && (
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-error)] shrink-0" aria-hidden="true" />
          )}
          {type === 'info' && (
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-primary)] shrink-0" aria-hidden="true" />
          )}

          <div className="flex-1 min-w-0 text-xs sm:text-sm font-medium text-[var(--color-text-primary)] leading-snug">
            {message}
          </div>

          {actionLabel && (
            <button
              onClick={onAction}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--color-surface-accent-strong)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-on-primary)] transition-colors shrink-0"
            >
              {actionLabel}
            </button>
          )}

          <button onClick={onClose} aria-label="Close toast" className="icon-btn shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {previewColors && previewColors.length > 0 && (
          <div className="flex h-2 rounded-full overflow-hidden border border-white/10">
            {previewColors.slice(0, 8).map((c, i) => (
              <div key={i} className="flex-1" style={{ background: c }} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
