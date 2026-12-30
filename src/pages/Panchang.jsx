import { useState } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { Field, PlaceFields } from '../components/fields'
import DataView from '../components/DataView'
import PanchangDay from '../views/PanchangDay'
import { PageHeader, Result, Empty } from '../components/ui'
import { useApi } from '../lib/useApi'
import { useProfile } from '../lib/profile'
import { clean } from '../lib/request'
import { formatDate, formatDateTime, formatTime, humanize, localToday, toDate } from '../lib/format'

/** Picking a suggestion applies it at once; free text is applied on submit. */
function PlaceBar() {
  const { location, setLocation } = useProfile()
  const [draft, setDraft] = useState(location)
  return (
    <form className="card toolbar" onSubmit={(e) => { e.preventDefault(); setLocation(clean(draft)) }}>
      <PlaceFields value={draft} onChange={setDraft} onPick={(next) => setLocation(clean(next))} />
      <button className="btn">Update place</button>
    </form>
  )
}

function Stepper({ label, onPrev, onNext, children }) {
  return (
    <div className="stepper">
      <button type="button" className="icon-btn" onClick={onPrev} aria-label={`Previous ${label}`}><ChevronLeft size={18} /></button>
      {children}
      <button type="button" className="icon-btn" onClick={onNext} aria-label={`Next ${label}`}><ChevronRight size={18} /></button>
    </div>
  )
}

const shiftDay = (iso, days) => {
  const date = toDate(iso)
  date.setDate(date.getDate() + days)
  return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export function DailyPanchang() {
  const { lang, location } = useProfile()
  const [date, setDate] = useState(localToday)
  const state = useApi('panchang', date ? { ...clean(location), date, lang } : null)

  return (
    <>
      <PageHeader title="Daily panchang" subtitle={formatDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}>
        <Stepper label="day" onPrev={() => setDate(shiftDay(date, -1))} onNext={() => setDate(shiftDay(date, 1))}>
          <input type="date" aria-label="Date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </Stepper>
      </PageHeader>
      <div className="stack">
        <PlaceBar />
        <Result state={state}>{(data) => <PanchangDay data={data} />}</Result>
      </div>
    </>
  )
}

/** The month response's list of days, wherever it sits. */
function findDays(data, depth = 0) {
  if (Array.isArray(data)) return data.length >= 28 && data.length <= 31 && typeof data[0] === 'object' ? data : null
  if (data && typeof data === 'object' && depth < 3) {
    for (const value of Object.values(data)) {
      const found = findDays(value, depth + 1)
      if (found) return found
    }
  }
  return null
}

const label = (value) => (value && typeof value === 'object' ? value.name ?? value.title ?? '' : value ?? '')

function Calendar({ days, year, month }) {
  const today = localToday()
  const iso = (i) => `${year}-${String(month).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`
  const initial = days.findIndex((_, i) => iso(i) === today)
  const [selected, setSelected] = useState(Math.max(initial, 0))
  const offset = new Date(year, month - 1, 1).getDay()

  return (
    <div className="stack">
      <div className="card calendar">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <b key={d}>{d}</b>)}
        {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
        {days.map((day, i) => {
          const festivals = day.festivals ?? []
          return (
            <button key={i} type="button" className={iso(i) === today ? 'day today' : 'day'} aria-pressed={selected === i} onClick={() => setSelected(i)}>
              <strong>{i + 1}</strong>
              <small>{label(day.tithi)}</small>
              {festivals.length > 0 && <em title={festivals.map(label).join(', ')}>{label(festivals[0])}</em>}
            </button>
          )
        })}
      </div>
      <section className="card appear" key={selected}>
        <h2>{formatDate(iso(selected), { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        <DaySummary day={days[selected]} />
      </section>
    </div>
  )
}

function DaySummary({ day }) {
  const facts = [
    ['Tithi', `${day.paksha ?? ''} ${label(day.tithi)}`, day.tithi?.end],
    ['Nakshatra', label(day.nakshatra), day.nakshatra?.end],
    ['Yoga', label(day.yoga), day.yoga?.end],
    ['Hindu month', day.masa?.purnimanta],
    ['Moon sign', day.moonSign],
    ['Sunrise', formatTime(day.sunrise)],
    ['Sunset', formatTime(day.sunset)],
  ]
  return (
    <>
      {day.festivals?.length > 0 && <ul className="chips day-festivals">{day.festivals.map((f) => <li key={f.name} className="chip">{f.name}</li>)}</ul>}
      <dl className="facts">
        {facts.filter(([, value]) => value).map(([name, value, end]) => (
          <div key={name} className="fact">
            <dt>{name}</dt>
            <dd>{value}</dd>
            {end && <small>till {formatDateTime(end)}</small>}
          </div>
        ))}
      </dl>
    </>
  )
}

export function MonthPanchang() {
  const { lang, location } = useProfile()
  const [when, setWhen] = useState(() => ({ year: new Date().getFullYear(), month: new Date().getMonth() + 1 }))
  const state = useApi('panchang/month', { ...clean(location), ...when, lang })
  const shift = (by) => {
    const date = new Date(when.year, when.month - 1 + by, 1)
    setWhen({ year: date.getFullYear(), month: date.getMonth() + 1 })
  }
  const title = new Date(when.year, when.month - 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })

  return (
    <>
      <PageHeader title="Monthly panchang" subtitle="Tithi, nakshatra and festivals for every day.">
        <Stepper label="month" onPrev={() => shift(-1)} onNext={() => shift(1)}>
          <strong className="stepper-label">{title}</strong>
        </Stepper>
      </PageHeader>
      <div className="stack">
        <PlaceBar />
        <Result state={state}>
          {(data) => {
            const days = findDays(data)
            return days ? <Calendar key={`${when.year}-${when.month}`} days={days} {...when} /> : <DataView data={data} />
          }}
        </Result>
      </div>
    </>
  )
}

/** The longest list of dated entries in the response. */
function findDated(data, depth = 0) {
  if (!data || typeof data !== 'object' || depth > 3) return []
  if (Array.isArray(data) && data.length && toDate(data[0]?.date)) return data
  return Object.values(data).map((v) => findDated(v, depth + 1)).sort((a, b) => b.length - a.length)[0] ?? []
}

function FestivalList({ items, year }) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const today = localToday()
  const types = [...new Set(items.map((item) => item.type).filter(Boolean))]
  const shown = items.filter((item) => (!type || item.type === type) && JSON.stringify(item).toLowerCase().includes(query.trim().toLowerCase()))
  const months = Object.groupBy(shown, (item) => item.date.slice(0, 7))
  const upcoming = year === new Date().getFullYear() ? items.find((item) => item.date >= today) : null

  return (
    <div className="stack">
      <label className="search">
        <Search size={17} aria-hidden />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search festivals, ekadashi, purnima…" aria-label="Search festivals" />
      </label>
      {types.length > 1 && (
        <div className="filters" role="group" aria-label="Type">
          {['', ...types].map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}>{t ? humanize(t) : 'All'}</button>
          ))}
        </div>
      )}
      {!shown.length && <Empty title="No festival found">Try a different word.</Empty>}
      {Object.entries(months).map(([key, list]) => (
        <section key={key} className="card">
          <h2>{formatDate(`${key}-01`, { month: 'long' })}</h2>
          <ul className="festivals">
            {list.map((item, i) => {
              const { date, name, tithi, masa, type: kind } = item
              return (
                <li key={i} className={item === upcoming ? 'is-next' : undefined}>
                  <time dateTime={date}><b>{toDate(date).getDate()}</b>{formatDate(date, { weekday: 'short' })}</time>
                  <div>
                    <strong>{name}</strong>
                    <span>{[kind && humanize(kind), tithi, masa].filter(Boolean).join(' · ')}</span>
                  </div>
                  {item === upcoming && <em className="badge">Next</em>}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function Festivals() {
  const { lang, location } = useProfile()
  const [year, setYear] = useState(() => new Date().getFullYear())
  const state = useApi('panchang/festivals', { ...clean(location), year, lang })

  return (
    <>
      <PageHeader title="Festivals" subtitle="Festivals, vrats and sankranti for the whole year.">
        <Stepper label="year" onPrev={() => setYear(year - 1)} onNext={() => setYear(year + 1)}>
          <strong className="stepper-label">{year}</strong>
        </Stepper>
      </PageHeader>
      <div className="stack">
        <PlaceBar />
        <Result state={state}>
          {(data) => {
            const items = findDated(data)
            return items.length ? <FestivalList items={items} year={year} /> : <DataView data={data} />
          }}
        </Result>
      </div>
    </>
  )
}
