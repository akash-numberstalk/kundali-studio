import { useState } from 'react'
import { Pencil, Sparkles } from 'lucide-react'
import { BirthFields } from './fields'
import { useProfile } from '../lib/profile'
import { clean } from '../lib/request'
import { formatDate } from '../lib/format'

/** Asks for birth details once, then renders children with the request body. */
export default function BirthGate({ children }) {
  const { birth, setBirth, lang } = useProfile()
  const [draft, setDraft] = useState(null)
  const editing = !birth || draft

  if (editing) {
    const value = draft ?? {}
    const submit = (event) => {
      event.preventDefault()
      setBirth(clean(value))
      setDraft(null)
    }
    return (
      <form className="card form appear" onSubmit={submit}>
        <h2>Birth details</h2>
        <p className="muted">Enter once. Every kundli screen uses the same details.</p>
        <div className="form-grid">
          <BirthFields value={value} onChange={setDraft} />
        </div>
        <div className="actions">
          <button className="btn"><Sparkles size={16} aria-hidden /> Save and continue</button>
          {birth && <button type="button" className="btn ghost" onClick={() => setDraft(null)}>Cancel</button>}
        </div>
      </form>
    )
  }

  return (
    <>
      <div className="profile-bar">
        <span className="avatar" aria-hidden>{(birth.name || 'K').charAt(0).toUpperCase()}</span>
        <div>
          <strong>{birth.name || 'Birth details'}</strong>
          <span>{formatDate(birth.date)} · {birth.time} · {birth.place || `${birth.lat}, ${birth.lon}`}</span>
        </div>
        <button type="button" className="btn ghost" onClick={() => setDraft(birth)}>
          <Pencil size={15} aria-hidden /> Change
        </button>
      </div>
      {children({ ...birth, lang })}
    </>
  )
}
