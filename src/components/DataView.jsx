import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import ChartImage from './ChartImage'
import { formatDate, formatValue, humanize, isSvg, toDate } from '../lib/format'

/*
 * Renders any response by its shape: SVG → chart, dated periods → timeline,
 * lists of records → table, scalar fields → stat grid, nested objects → sections.
 */

const isScalar = (v) => v === null || ['string', 'number', 'boolean'].includes(typeof v)
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const isLong = (v) => typeof v === 'string' && v.length > 90 && !isSvg(v)
const START = ['start', 'startDate', 'from']
const END = ['end', 'endDate', 'to']
const NAME = ['lord', 'planet', 'name', 'sign', 'title', 'dasha', 'period']
// Internal identifiers and request echoes that mean nothing to a reader.
const HIDDEN = new Set(['input', 'code', 'lordCode', 'index', 'weekdayIndex', 'key', 'id', 'colors'])
const isShortList = (v) => Array.isArray(v) && v.every((x) => isScalar(x) && String(x).length <= 24)
const cell = (v) => (Array.isArray(v) ? v.map(formatValue).join(', ') || '–' : formatValue(v))

export default function DataView({ data, depth = 0 }) {
  if (isSvg(data)) return <ChartImage svg={data} alt="Chart" />
  if (isScalar(data)) return <p className="prose">{formatValue(data)}</p>
  if (Array.isArray(data)) return <ListView items={data} depth={depth} />
  return <ObjectView data={data} depth={depth} />
}

function ObjectView({ data, depth }) {
  const entries = Object.entries(data).filter(([k, v]) => !HIDDEN.has(k) && v !== null && v !== '' && !(Array.isArray(v) && !v.length))
  if (!entries.length) return <p className="muted">Nothing to show here.</p>

  // e.g. { Sun: {...}, Moon: {...} } reads best as one table.
  const records = entries.map(([, v]) => v)
  if (entries.length > 2 && records.every(isObject) && sameShape(records)) {
    return <ListView items={entries.map(([name, v]) => ({ name: humanize(name), ...v }))} depth={depth} />
  }

  const facts = entries.filter(([, v]) => isScalar(v) && !isLong(v) && !isSvg(v))
  const texts = entries.filter(([, v]) => isLong(v))
  const blocks = entries.filter(([, v]) => !isScalar(v) || isSvg(v))

  return (
    <div className="stack">
      {facts.length > 0 && (
        <dl className="facts">
          {facts.map(([key, value]) => (
            <div key={key} className="fact">
              <dt>{humanize(key)}</dt>
              <dd className={typeof value === 'boolean' ? `flag flag-${value}` : undefined}>{formatValue(value)}</dd>
            </div>
          ))}
        </dl>
      )}
      {texts.map(([key, value]) => (
        <div key={key}>
          <h4 className="label">{humanize(key)}</h4>
          <p className="prose">{value}</p>
        </div>
      ))}
      {blocks.map(([key, value]) => (
        <Section key={key} title={humanize(key)} depth={depth} count={Array.isArray(value) ? value.length : null}>
          <DataView data={value} depth={depth + 1} />
        </Section>
      ))}
    </div>
  )
}

function Section({ title, count, depth, children }) {
  const [open, setOpen] = useState(depth < 2)
  return (
    <section className={depth === 0 ? 'card' : 'subsection'}>
      <button type="button" className="section-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <h3>{title}</h3>
        {count > 3 && <span className="count">{count}</span>}
        <ChevronDown size={18} className="chevron" aria-hidden />
      </button>
      {open && <div className="section-body">{children}</div>}
    </section>
  )
}

function ListView({ items, depth }) {
  if (!items.length) return <p className="muted">None found.</p>
  if (items.every(isScalar)) {
    if (items.some(isLong) || items.some((v) => String(v).length > 40)) {
      return <ul className="bullets">{items.map((v, i) => <li key={i}>{formatValue(v)}</li>)}</ul>
    }
    return <ul className="chips">{items.map((v, i) => <li key={i} className="chip">{formatValue(v)}</li>)}</ul>
  }
  if (!items.every(isObject)) return <div className="stack">{items.map((v, i) => <DataView key={i} data={v} depth={depth + 1} />)}</div>

  const startKey = START.find((k) => toDate(items[0][k]))
  const endKey = END.find((k) => toDate(items[0][k]))
  // Windows within a single day are not life periods; they stay in a table.
  if (startKey && endKey && toDate(items[0][endKey]) > toDate(items[0][startKey])) return <Timeline items={items} startKey={startKey} endKey={endKey} depth={depth} />

  const keys = [...new Set(items.flatMap(Object.keys))].filter((k) => !HIDDEN.has(k))
  const columns = keys.filter((k) => items.every((item) => item[k] == null || isShortList(item[k]) || (isScalar(item[k]) && !isLong(item[k]))))
  // Records carrying prose or nested data read better as cards than as a table.
  if (columns.length < keys.length || columns.length > 16) {
    return (
      <div className="cards">
        {items.map((item, i) => (
          <article key={i} className="mini-card" style={{ '--i': i }}>
            <ObjectView data={item} depth={Math.max(depth + 1, 1)} />
          </article>
        ))}
      </div>
    )
  }
  return <Table items={items} columns={columns} />
}

export function Table({ items, columns }) {
  const numeric = columns.filter((c) => items.every((item) => item[c] == null || typeof item[c] === 'number'))
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{columns.map((c) => <th key={c} className={numeric.includes(c) ? 'num' : undefined}>{humanize(c)}</th>)}</tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              {columns.map((c) => <td key={c} className={numeric.includes(c) ? 'num' : String(cell(item[c])).length > 28 ? 'wrap' : undefined}>{cell(item[c])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Timeline({ items, startKey, endKey, depth }) {
  const now = new Date()
  return (
    <ol className="timeline">
      {items.map((item, i) => {
        const start = toDate(item[startKey])
        const end = toDate(item[endKey])
        const current = start <= now && now < end
        const nameKey = NAME.find((k) => typeof item[k] === 'string')
        const rest = Object.fromEntries(Object.entries(item).filter(([k]) => ![startKey, endKey, nameKey].includes(k)))
        return (
          <li key={i} className={current ? 'is-current' : end <= now ? 'is-past' : undefined} style={{ '--i': i }}>
            <div className="timeline-head">
              <strong>{nameKey ? item[nameKey] : `Period ${i + 1}`}</strong>
              <span>{formatDate(start)} – {formatDate(end)}</span>
              {current && <em className="badge">Running now</em>}
            </div>
            {Object.keys(rest).length > 0 && <Details rest={rest} depth={depth} open={current} />}
          </li>
        )
      })}
    </ol>
  )
}

function Details({ rest, depth, open }) {
  const [shown, setShown] = useState(open)
  return (
    <>
      <button type="button" className="link" aria-expanded={shown} onClick={() => setShown(!shown)}>
        {shown ? 'Hide details' : 'Show details'}
      </button>
      {shown && <ObjectView data={rest} depth={depth + 2} />}
    </>
  )
}

function sameShape(records) {
  const first = Object.keys(records[0]).join()
  return records.every((r) => Object.keys(r).join() === first && Object.values(r).every(isScalar))
}
