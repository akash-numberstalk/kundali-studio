import { toWire } from './request'

const cache = new Map()
const STORE = 'ks-cache:'
const MAX_PARALLEL = 3
let running = 0
const waiting = []

// The provider limits requests per minute, so never fire more than a few at once.
async function slot(task) {
  if (running >= MAX_PARALLEL) await new Promise((resolve) => waiting.push(resolve))
  else running++
  try {
    return await task()
  } finally {
    const next = waiting.shift()
    if (next) next()
    else running--
  }
}

const MESSAGES = {
  401: 'API key is missing or wrong. Add SUGANDHITH_API_KEY to the .env file.',
  402: 'Your Sugandhith plan is not active, or the wallet balance is too low.',
  403: 'This endpoint is not included in your Sugandhith plan.',
  429: 'Request limit reached. Please wait a moment and try again.',
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function send(path, body, retry = true) {
  let response
  try {
    response = await fetch(`/api/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the server. Check your internet connection and try again.')
  }
  const retryAfter = Number(response.headers.get('Retry-After'))
  if (response.status === 429 && retry && retryAfter > 0 && retryAfter <= 60) {
    await sleep(retryAfter * 1000)
    return send(path, body, false)
  }
  const json = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(MESSAGES[response.status] || json?.error || 'The service could not complete this request.')
  }
  if (json?.data == null) throw new Error('The service returned an empty response.')
  return json.data
}

const keyOf = (path, body) => `${path}:${JSON.stringify(toWire(body))}`

export function cached(path, body) {
  const key = keyOf(path, body)
  if (cache.has(key)) return cache.get(key).data
  try {
    const stored = sessionStorage.getItem(STORE + key)
    return stored ? JSON.parse(stored) : undefined
  } catch {
    return undefined
  }
}

// Every successful call is billed, so identical requests are answered from the cache.
export function call(path, body) {
  const hit = cached(path, body)
  if (hit !== undefined) return Promise.resolve(hit)
  const key = keyOf(path, body)
  if (cache.has(key)) return cache.get(key).promise
  const entry = {}
  entry.promise = slot(() => send(path, toWire(body))).then(
    (data) => {
      entry.data = data
      try {
        sessionStorage.setItem(STORE + key, JSON.stringify(data))
      } catch {
        // Storage full: the in-memory cache still works.
      }
      return data
    },
    (error) => {
      cache.delete(key)
      throw error
    },
  )
  cache.set(key, entry)
  return entry.promise
}
