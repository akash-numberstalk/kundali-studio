export const DEFAULT_TZ = 5.5

/**
 * Drops blank fields and converts coordinates to numbers. A missing time zone becomes IST;
 * a blank one is kept, meaning "let the service work it out from the place".
 */
export function clean(input) {
  const out = {}
  for (const [key, value] of Object.entries(input)) {
    if (value === '' || value === undefined || value === null) continue
    out[key] = ['lat', 'lon', 'tz'].includes(key) ? Number(value) : typeof value === 'string' ? value.trim() : value
  }
  if (input.tz === '') out.tz = ''
  else if (out.tz === undefined && (out.place || out.lat != null)) out.tz = DEFAULT_TZ
  return out
}

/** The service wants coordinates or a place name, not both; the name is kept only for display. */
export function toWire(body) {
  if (!body || typeof body !== 'object') return body
  const out = Object.fromEntries(Object.entries(body).map(([k, v]) => [k, toWire(v)]))
  if (out.lat != null && out.lon != null) delete out.place
  if (out.tz === '') delete out.tz
  return out
}
