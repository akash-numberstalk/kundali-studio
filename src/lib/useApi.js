import { useCallback, useEffect, useState } from 'react'
import { cached, call } from './api'

/** Fetches `path` with `body`. Pass body = null to stay idle. */
export function useApi(path, body) {
  const request = body ? JSON.stringify(body) : null
  const id = `${path}:${request}`
  const [result, setResult] = useState({})
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!request) return
    let stale = false
    call(path, JSON.parse(request)).then(
      (data) => !stale && setResult({ id, data }),
      (error) => !stale && setResult({ id, error: error.message }),
    )
    return () => {
      stale = true
    }
  }, [path, request, id, attempt])

  const retry = useCallback(() => {
    setResult({})
    setAttempt((n) => n + 1)
  }, [])

  const current = result.id === id ? result : {}
  const data = current.data ?? (body ? cached(path, body) : undefined)
  return { data, error: current.error, loading: Boolean(request) && data === undefined && !current.error, retry }
}
