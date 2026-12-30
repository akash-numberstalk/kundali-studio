import DataView from '../components/DataView'
import { formatDate } from '../lib/format'

const LEVELS = { maha: 'Mahadasha', antar: 'Antardasha', pratyantar: 'Pratyantar', sookshma: 'Sookshma', prana: 'Prana' }

export default function Dasha({ data }) {
  const { chain = [], mainPeriods = [], current, nakshatra, nakshatraLord, dashaBalance: balance } = data
  return (
    <div className="stack">
      <section className="card">
        <h2>Running now</h2>
        <div className="chain">
          {chain.map((step, i) => (
            <div key={step.level} className="chain-step" style={{ '--i': i }}>
              <span>{LEVELS[step.level] ?? step.level}</span>
              <strong>{step.planet}</strong>
              <small>{formatDate(new Date(step.start))} – {formatDate(new Date(step.end))}</small>
            </div>
          ))}
        </div>
        <p className="muted">
          Born in {nakshatra} ({nakshatraLord}). Dasha balance at birth: {balance?.years} years, {balance?.months} months, {balance?.days} days.
        </p>
      </section>
      <section className="card">
        <h2 className="gap">All mahadashas</h2>
        <DataView
          data={mainPeriods.map(({ subPeriods, ...period }) => ({ ...period, antardashas: subPeriods.map(({ planet, start, end }) => ({ planet, start, end })) }))}
        />
      </section>
      {current && <DataView data={{ currentPeriod: current }} />}
    </div>
  )
}
