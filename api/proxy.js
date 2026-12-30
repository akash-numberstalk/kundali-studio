// Production counterpart of the dev proxy in vite.config.js: /api/<path> -> Sugandhith /v1/<path>.
// The key is read on the server, so it never reaches the browser bundle.

// Only the endpoint groups the app uses, so the key cannot be spent on anything else.
const ALLOWED = /^(kundli|dasha|dosha|kp|match|panchang|remedies)(\/[a-z0-9-]+)*$/

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })

  const path = String(req.query.path || '')
  if (!ALLOWED.test(path)) return res.status(404).json({ error: 'Unknown endpoint.' })

  const key = process.env.SUGANDHITH_API_KEY?.trim()
  if (!key) return res.status(500).json({ error: 'SUGANDHITH_API_KEY is not set on the server.' })

  try {
    const upstream = await fetch(`https://api.sugandhith.in/v1/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify(req.body ?? {}),
    })
    for (const name of ['Content-Type', 'Retry-After']) {
      const value = upstream.headers.get(name)
      if (value) res.setHeader(name, value)
    }
    res.status(upstream.status).send(Buffer.from(await upstream.arrayBuffer()))
  } catch {
    res.status(502).json({ error: 'Could not reach the astrology service.' })
  }
}
