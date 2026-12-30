export function Field({ label, hint, children, wide }) {
  return (
    <label className={wide ? 'field wide' : 'field'}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

import PlaceInput from './PlaceInput'
import { DEFAULT_TZ } from '../lib/request'

/** Place name, with optional coordinates for places the service cannot find. */
export function PlaceFields({ value, onChange, onPick }) {
  const set = (key) => (event) => onChange({ ...value, [key]: event.target.value })
  const useCoords = value.lat !== '' && value.lat != null && value.lon !== '' && value.lon != null
  return (
    <>
      <div className="field wide">
        <span>Place</span>
        <PlaceInput
          value={value.place ?? ''}
          required={!useCoords}
          // Typing a new name must drop the coordinates of the previous pick.
          onType={(place) => onChange({ ...value, place, lat: '', lon: '', tz: undefined })}
          onPick={({ name, lat, lon, country }) => {
            // Abroad, IST would be wrong: leave it blank so the service uses the local zone.
            const next = { ...value, place: name, lat, lon, tz: country === 'India' ? DEFAULT_TZ : '' }
            onChange(next)
            onPick?.(next)
          }}
        />
      </div>
      <details className="wide coords">
        <summary>Place not found? Enter coordinates</summary>
        <div className="form-grid">
          <Field label="Latitude"><input type="number" step="any" min="-90" max="90" value={value.lat ?? ''} onChange={set('lat')} /></Field>
          <Field label="Longitude"><input type="number" step="any" min="-180" max="180" value={value.lon ?? ''} onChange={set('lon')} /></Field>
          <Field label="Time zone" hint="Hours from UTC. Blank = automatic"><input type="number" step="0.25" min="-14" max="14" value={value.tz ?? DEFAULT_TZ} onChange={set('tz')} /></Field>
        </div>
      </details>
    </>
  )
}

export function BirthFields({ value, onChange, withGender = true }) {
  const set = (key) => (event) => onChange({ ...value, [key]: event.target.value })
  return (
    <>
      <Field label="Name"><input value={value.name ?? ''} onChange={set('name')} placeholder="Optional" /></Field>
      {withGender && (
        <Field label="Gender">
          <select value={value.gender ?? ''} onChange={set('gender')}>
            <option value="">Not specified</option>
            <option value="M">Male</option>
            <option value="F">Female</option>
          </select>
        </Field>
      )}
      <Field label="Date of birth"><input type="date" min="1800-01-01" max="2200-12-31" value={value.date ?? ''} onChange={set('date')} required /></Field>
      <Field label="Time of birth"><input type="time" value={value.time ?? ''} onChange={set('time')} required /></Field>
      <PlaceFields value={value} onChange={onChange} />
    </>
  )
}
