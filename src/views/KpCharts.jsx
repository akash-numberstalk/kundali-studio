import ChartImage from '../components/ChartImage'
import DataView from '../components/DataView'

/** KP responses carry their charts at the end; they are what a reader looks for first. */
export default function KpCharts({ data }) {
  const { charts, ...rest } = data
  return (
    <div className="stack">
      {charts && (
        <div className="pair">
          {[['lagnaChart', 'Lagna chart'], ['bhavChart', 'Bhav chalit chart']].map(([key, title]) => charts[key] && (
            <section key={key} className="card kp-chart">
              <h3>{title}</h3>
              <ChartImage svg={charts[key]} alt={title} />
            </section>
          ))}
        </div>
      )}
      <DataView data={rest} />
    </div>
  )
}
