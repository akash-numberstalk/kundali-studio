import { useState } from 'react'
import BirthGate from '../components/BirthGate'
import { Field, PlaceFields } from '../components/fields'
import { viewFor } from '../views'
import { PageHeader, Result } from '../components/ui'
import { useApi } from '../lib/useApi'
import { useProfile } from '../lib/profile'
import { clean, DEFAULT_TZ } from '../lib/request'
import { localTime, localToday } from '../lib/format'

// Fixed on purpose: this is the setting whose results match kpvani.com.
const AYANAMSA = 'kpnewcomb'

function Answer({ endpoint, body }) {
  const state = useApi(endpoint, body)
  const View = viewFor(endpoint)
  return <Result state={state}>{(data) => <View data={data} />}</Result>
}

export function KpChart() {
  return (
    <>
      <PageHeader title="KP chart" subtitle="Placidus cusps, star and sub lords, and significators." />
      <BirthGate>{(body) => <Answer endpoint="kp/chart" body={{ ...body, ayanamsa: AYANAMSA }} />}</BirthGate>
    </>
  )
}

/** A form for a question asked at a given place and moment; nothing is sent until submitted. */
function MomentForm({ endpoint, submitLabel, extra, initialExtra = {} }) {
  const { lang, location, setLocation } = useProfile()
  const [form, setForm] = useState(() => ({ ...location, on: localToday(), at: localTime(), ayanamsa: AYANAMSA, ...initialExtra }))
  const [body, setBody] = useState(null)
  const set = (key) => (value) => setForm({ ...form, [key]: value })

  return (
    <div className="stack">
      <form className="card form" onSubmit={(e) => {
          e.preventDefault()
          const { place, lat, lon, tz } = form
          setLocation(clean({ place, lat, lon, tz }))
          setBody(clean(form))
        }}>
        <div className="form-grid">
          {extra?.(form, set)}
          <Field label="Date"><input type="date" value={form.on} onChange={(e) => set('on')(e.target.value)} required /></Field>
          <Field label="Time"><input type="time" value={form.at} onChange={(e) => set('at')(e.target.value)} required /></Field>
          <PlaceFields value={form} onChange={setForm} />
        </div>
        <div className="actions"><button className="btn">{submitLabel}</button></div>
      </form>
      <Answer endpoint={endpoint} body={body && { ...body, lang }} />
    </div>
  )
}

export function RulingPlanets() {
  return (
    <>
      <PageHeader title="Ruling planets" subtitle="Day lord, ascendant and Moon lords for a place and moment." />
      <MomentForm endpoint="kp/ruling-planets" submitLabel="Find ruling planets" />
    </>
  )
}

export function Horary() {
  return (
    <>
      <PageHeader title="KP horary" subtitle="Think of your question, then choose a number from 1 to 249." />
      <MomentForm
        endpoint="kp/horary"
        submitLabel="Cast horary chart"
        initialExtra={{ number: '' }}
        extra={(form, set) => (
          <Field label="Horary number" wide>
            <input type="number" min="1" max="249" value={form.number} onChange={(e) => set('number')(e.target.value && Number(e.target.value))} required placeholder="1 – 249" />
          </Field>
        )}
      />
    </>
  )
}

export function Transit() {
  const { birth, lang } = useProfile()
  const [on, setOn] = useState(localToday)
  const [natal, setNatal] = useState(Boolean(birth))
  const body = { on, ayanamsa: AYANAMSA, lang, tz: DEFAULT_TZ, ...(natal && birth && { birth }) }

  return (
    <>
      <PageHeader title="KP transit" subtitle="Planet positions on a date, with star and sub lords." />
      <div className="stack">
        <div className="card toolbar">
          <Field label="Date"><input type="date" value={on} onChange={(e) => e.target.value && setOn(e.target.value)} /></Field>
          <label className="check">
            <input type="checkbox" checked={natal && Boolean(birth)} disabled={!birth} onChange={(e) => setNatal(e.target.checked)} />
            {birth ? `Compare with ${birth.name || 'saved birth chart'}` : 'Save birth details on Birth chart to compare'}
          </label>
        </div>
        <Answer endpoint="kp/transit" body={body} />
      </div>
    </>
  )
}

function RectifyForm({ birth }) {
  const [window, setWindow] = useState(120)
  const [body, setBody] = useState(null)
  return (
    <div className="stack">
      <form className="card toolbar" onSubmit={(e) => { e.preventDefault(); setBody({ ...birth, window, ayanamsa: AYANAMSA }) }}>
        <Field label={`Search window: ± ${window} minutes`}>
          <input type="range" min="5" max="360" step="5" value={window} onChange={(e) => setWindow(Number(e.target.value))} />
        </Field>
        <button className="btn">Find likely birth times</button>
      </form>
      <Answer endpoint="kp/rectify" body={body} />
    </div>
  )
}

export function Rectify() {
  return (
    <>
      <PageHeader title="Birth-time rectification" subtitle="Time windows that agree with the ruling planets right now." />
      <BirthGate>{(body) => <RectifyForm key={JSON.stringify(body)} birth={body} />}</BirthGate>
    </>
  )
}
