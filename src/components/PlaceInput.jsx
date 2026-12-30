import { useEffect, useId, useState } from 'react'
import { MapPin } from 'lucide-react'

const MIN = 2

/** Text input with live place suggestions. Place search is free on the API. */
export default function PlaceInput({ value, onType, onPick, required }) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [found, setFound] = useState({ query: '', items: [] })
  const [active, setActive] = useState(0)
  const query = value.trim()

  useEffect(() => {
    if (!open || query.length < MIN) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/geo/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        const json = await response.json()
        setFound({ query, items: response.ok ? json.data ?? [] : [], failed: !response.ok })
        setActive(0)
      } catch {
        if (!controller.signal.aborted) setFound({ query, items: [], failed: true })
      }
    }, 250)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [open, query])

  const ready = open && query.length >= MIN
  const searching = ready && found.query !== query
  const items = ready ? found.items : []

  const pick = (item) => {
    onPick(item)
    setOpen(false)
  }

  const onKeyDown = (event) => {
    if (!ready) return
    if (event.key === 'Escape') setOpen(false)
    if (!items.length) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((active + 1) % items.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((active - 1 + items.length) % items.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      pick(items[active])
    }
  }

  return (
    <div className="combo">
      <input
        role="combobox"
        aria-label="Place"
        aria-expanded={ready}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={items.length ? `${listId}-${active}` : undefined}
        autoComplete="off"
        value={value}
        required={required}
        placeholder="Start typing a city, e.g. Varanasi"
        onChange={(e) => {
          onType(e.target.value)
          setOpen(true)
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {ready && (
        <ul id={listId} role="listbox" className="suggestions">
          {items.map((item, i) => (
            <li
              key={`${item.lat},${item.lon},${item.name}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault()
                pick(item)
              }}
              onMouseEnter={() => setActive(i)}
            >
              <MapPin size={15} aria-hidden /> {item.name}
            </li>
          ))}
          {!items.length && (
            <li className="hint">
              {searching ? 'Searching…' : found.failed ? 'Suggestions are unavailable right now.' : 'No matching place. You can enter coordinates below.'}
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
