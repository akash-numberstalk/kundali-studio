const LABELS = { text: 'Summary', lat: 'Latitude', lon: 'Longitude', tz: 'Time zone', en: 'English', hi: 'Hindi', kp: 'KP', d1: 'D1', sl: 'Sub lord', ssl: 'Sub-sub lord', nl: 'Star lord' }

export const humanize = (key) => {
  if (LABELS[key]) return LABELS[key]
  if (/^D\d+$/i.test(key)) return key.toUpperCase()
  const words = String(key).replace(/[_-]+/g, ' ').replace(/([a-z0-9])([A-Z])/g, '$1 $2').trim()
  return words.charAt(0).toUpperCase() + words.slice(1).replace(/ ([A-Z])(?=[a-z])/g, (m) => m.toLowerCase())
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/

export const toDate = (value) => {
  const match = typeof value === 'string' && value.match(ISO_DATE)
  return match ? new Date(Number(match[1]), match[2] - 1, Number(match[3])) : null
}

export const formatDate = (value, options = { day: 'numeric', month: 'short', year: 'numeric' }) => {
  const date = value instanceof Date ? value : toDate(value)
  return date ? date.toLocaleDateString('en-IN', options) : String(value)
}

const DATE_TIME = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/

const clock = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

/** Times with an offset are already local to the place; UTC ones are shifted by `tz` when given. */
const wallClock = (value, tz) => {
  if (!value.endsWith('Z')) return value
  const date = new Date(value)
  const minutes = tz == null ? -date.getTimezoneOffset() : tz * 60
  return new Date(date.getTime() + minutes * 60000).toISOString()
}

export const formatTime = (value, tz) => {
  const match = typeof value === 'string' && wallClock(value, tz).match(DATE_TIME)
  return match ? clock(match[2]) : '–'
}

export const formatDateTime = (value, tz) => {
  const match = wallClock(value, tz).match(DATE_TIME)
  return `${formatDate(match[1])}, ${clock(match[2])}`
}

export const formatValue = (value) => {
  if (value === null || value === undefined || value === '') return '–'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'number') return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)))
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDate(value)
  if (DATE_TIME.test(value)) return formatDateTime(value)
  return String(value)
}

export const localToday = () => {
  const now = new Date()
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export const localTime = () => new Date().toTimeString().slice(0, 5)

export const isSvg = (value) => typeof value === 'string' && /^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(value)

export function findSvg(value, depth = 0) {
  if (isSvg(value)) return value
  if (value && typeof value === 'object' && depth < 4) {
    for (const child of Object.values(value)) {
      const found = findSvg(child, depth + 1)
      if (found) return found
    }
  }
  return null
}
