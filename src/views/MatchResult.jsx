import DataView, { Table } from '../components/DataView'
import { humanize, formatValue } from '../lib/format'

export default function MatchResult({ data }) {
  const { total, koots = [], boy, girl, manglik, ...rest } = data
  const rows = Object.keys(boy ?? {})
    .filter((k) => !['name', 'lordCode', 'sign', 'nak'].includes(k))
    .map((k) => ({ detail: humanize(k), boy: formatValue(boy[k]), girl: formatValue(girl?.[k]) }))
  return (
    <div className="stack">
      {total && (
        <div className="card score">
          <div className="ring">
            <svg viewBox="0 0 120 120" aria-hidden>
              <circle cx="60" cy="60" r="52" />
              <circle cx="60" cy="60" r="52" className="ring-value" pathLength="100" style={{ strokeDasharray: `${(total.score / total.max) * 100} 100` }} />
            </svg>
            <span><b>{total.score}</b>of {total.max}</span>
          </div>
          <div>
            <h2>{total.label} match</h2>
            <p className="prose">{total.text}</p>
          </div>
        </div>
      )}
      <section className="card">
        <h2 className="gap">Ashtakoot breakdown</h2>
        <ul className="koots">
          {koots.map((k, i) => (
            <li key={k.key} style={{ '--i': i }}>
              <div><strong>{k.name}</strong><span>{k.area}</span></div>
              <div className="bar"><i style={{ '--v': k.score / k.max }} /></div>
              <b>{k.score} / {k.max}</b>
              <p>{k.boy} × {k.girl}. {k.meaning}</p>
            </li>
          ))}
        </ul>
      </section>
      <DataView data={rest} />
      {manglik && <DataView data={{ manglikMatch: manglik }} />}
      <section className="card">
        <h2 className="gap">Moon details</h2>
        <Table items={rows} columns={['detail', 'boy', 'girl']} />
      </section>
    </div>
  )
}
