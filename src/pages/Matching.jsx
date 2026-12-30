import { useState } from 'react'
import { HeartHandshake } from 'lucide-react'
import { BirthFields } from '../components/fields'
import MatchResult from '../views/MatchResult'
import { PageHeader, Result, Empty } from '../components/ui'
import { useApi } from '../lib/useApi'
import { useProfile } from '../lib/profile'
import { clean } from '../lib/request'
import { formatDate } from '../lib/format'

export default function Matching() {
  const { lang, birth, couple, setCouple } = useProfile()
  // Saved birth details fill the matching side automatically when the gender is known.
  const fill = (side, gender) => (couple[side].date ? couple[side] : birth?.gender === gender ? birth : couple[side])
  const boy = fill('boy', 'M')
  const girl = fill('girl', 'F')
  const setSide = (side) => (value) => setCouple({ boy, girl, [side]: value })
  const [body, setBody] = useState(null)
  const state = useApi('match', body && { ...body, lang })

  const submit = (event) => {
    event.preventDefault()
    setCouple({ boy, girl })
    setBody({ boy: clean(boy), girl: clean(girl) })
  }

  return (
    <>
      <PageHeader title="Kundli matching" subtitle="36-point Guna Milan with Nadi, Bhakoot, Gana and Manglik checks." />
      <form onSubmit={submit} className="stack">
        <div className="pair">
          {[['Boy', boy, setSide('boy')], ['Girl', girl, setSide('girl')]].map(([title, value, set]) => (
            <fieldset key={title} className="card form">
              <legend>{title}</legend>
              {birth && !value.date && (
                <button type="button" className="link use-saved" onClick={() => set(birth)}>
                  Use saved details ({birth.name || formatDate(birth.date)})
                </button>
              )}
              <div className="form-grid"><BirthFields value={value} onChange={set} withGender={false} /></div>
            </fieldset>
          ))}
        </div>
        <button className="btn center"><HeartHandshake size={17} aria-hidden /> Match kundlis</button>
      </form>
      <div className="results">
        {!body && <Empty title="No match yet">Enter both birth details to see the score.</Empty>}
        <Result state={state}>{(data) => <MatchResult data={data} />}</Result>
      </div>
    </>
  )
}
