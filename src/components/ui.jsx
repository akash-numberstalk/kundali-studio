import { AlertCircle, RotateCw } from 'lucide-react'

export function PageHeader({ title, subtitle, children }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </header>
  )
}

export function Skeleton({ rows = 3 }) {
  return (
    <div className="stack" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="card skeleton" />)}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card error" role="alert">
      <AlertCircle size={20} aria-hidden />
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn ghost" onClick={onRetry}>
          <RotateCw size={15} aria-hidden /> Try again
        </button>
      )}
    </div>
  )
}

export function Empty({ icon: Icon, title, children }) {
  return (
    <div className="empty">
      {Icon && <Icon size={34} aria-hidden />}
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  )
}

/** Loading, error and success states for one `useApi` result. */
export function Result({ state, children, rows }) {
  if (state.error) return <ErrorState message={state.error} onRetry={state.retry} />
  if (state.loading) return <Skeleton rows={rows} />
  if (state.data === undefined) return null
  return <div className="appear">{children(state.data)}</div>
}
