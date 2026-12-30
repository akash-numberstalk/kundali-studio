import DataView, { Table } from '../components/DataView'

export default function Shadbala({ data }) {
  const planets = [...(data.planets ?? [])].sort((a, b) => a.rank - b.rank)
  const max = Math.max(1.5, ...planets.map((p) => p.ratio))
  const rows = planets.map((p) => ({
    planet: p.planet, sthana: p.sthana?.total, dig: p.dig, kala: p.kala?.total, cheshta: p.cheshta,
    naisargika: p.naisargika, drik: p.drik, totalRupa: p.totalRupa, rank: p.rank,
  }))
  return (
    <div className="stack">
      <section className="card">
        <h2>Strength against requirement</h2>
        <p className="muted">1.00 is the required minimum. Strongest: {data.strongest}. Weakest: {data.weakest}.</p>
        <ul className="bars" style={{ '--mark': 1 / max }}>
          {planets.map((p, i) => (
            <li key={p.planet} className={p.strong ? undefined : 'weak'} style={{ '--i': i }}>
              <span>{p.planet}</span>
              <div className="bar"><i style={{ '--v': p.ratio / max }} /></div>
              <b>{p.ratio.toFixed(2)}</b>
              <small>{p.strong ? 'Strong' : 'Weak'}</small>
            </li>
          ))}
        </ul>
        {data.text && <p className="prose">{data.text}</p>}
      </section>
      <section className="card">
        <h2 className="gap">Six strengths (virupas)</h2>
        <Table items={rows} columns={Object.keys(rows[0] ?? {})} />
      </section>
      <DataView data={{ detailedBreakdown: planets.map(({ planet, sthana, kala }) => ({ planet, sthana, kala })), timeLords: data.timeLords }} depth={2} />
    </div>
  )
}
