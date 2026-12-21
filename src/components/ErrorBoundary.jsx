import React from 'react'
import PropTypes from 'prop-types'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Uncaught application error:', error, info)
  }

  handleReload = () => {
    window.location.reload()
  }

  handleResetAndReload = () => {
    try {
      const keysToRemove = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith('palette:')) keysToRemove.push(key)
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key))
    } catch {
      // ignore storage errors
    }
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-[100dvh] w-full flex items-center justify-center p-6"
          style={{
            background: 'var(--color-surface-base, #1a1110)',
            color: 'var(--color-text-primary, #f5ebe8)',
          }}
        >
          <div
            className="max-w-md w-full rounded-2xl p-6 text-center space-y-4"
            style={{
              background: 'var(--color-surface-raised, #241917)',
              border: '1px solid var(--color-border-ghost, rgba(255,255,255,0.1))',
            }}
          >
            <h1 className="text-xl font-bold tracking-tight">Something went wrong</h1>
            <p
              className="text-sm leading-relaxed"
              style={{ color: 'var(--color-text-secondary, #b9a9a5)' }}
            >
              Chromatique encountered an unexpected error. You can reload the page, or reset saved
              studio data if corrupted local state caused the issue.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button onClick={this.handleReload} className="btn btn-primary text-xs px-4 py-2">
                Reload Page
              </button>
              <button
                onClick={this.handleResetAndReload}
                className="btn btn-outline text-xs px-4 py-2"
              >
                Reset Local Data
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
}
