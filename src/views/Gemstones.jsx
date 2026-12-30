import DataView from '../components/DataView'
import { humanize } from '../lib/format'

const WEARING = ['finger', 'metal', 'day', 'carat', 'sub']

export default function Gemstones({ data }) {
  const { stones = [], note, ascendant } = data
  return (
    <div className="stack">
      <div className="cards">
        {stones.map((stone, i) => (
          <article key={stone.role} className="card stone appear">
            <span className="chip">{stone.role}</span>
            <h2>{stone.gem}</h2>
            <p className="muted">For {stone.planet}. {stone.why}</p>
            <dl>
              {WEARING.filter((k) => stone[k]).map((k) => (
                <div key={k}><dt>{k === 'sub' ? 'Substitute' : humanize(k)}</dt><dd>{stone[k]}</dd></div>
              ))}
            </dl>
            {stone.mantra && <p className="callout">{stone.mantra}</p>}
            {stone.caution && <p className="caution">{stone.caution}</p>}
          </article>
        ))}
      </div>
      <DataView data={{ ascendant, note }} />
    </div>
  )
}
