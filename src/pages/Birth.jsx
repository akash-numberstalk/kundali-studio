import BirthGate from '../components/BirthGate'
import ChartImage from '../components/ChartImage'
import DataView from '../components/DataView'
import { viewFor } from '../views'
import { PageHeader, Result } from '../components/ui'
import { useApi } from '../lib/useApi'
import { findSvg } from '../lib/format'

function Reading({ endpoint, body }) {
  const state = useApi(endpoint, body)
  const View = viewFor(endpoint)
  return <Result state={state}>{(data) => <View data={data} />}</Result>
}

export function BirthReading({ endpoint, title, subtitle }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <BirthGate>{(body) => <Reading endpoint={endpoint} body={body} />}</BirthGate>
    </>
  )
}

function ChartAndDetails({ body }) {
  const chart = useApi('kundli/chart', { ...body, varga: 'D1', palette: 'saffron' })
  return (
    <div className="split">
      <aside className="card chart-card">
        <h3>Lagna chart (D1)</h3>
        <Result state={chart} rows={1}>
          {(data) => {
            const svg = findSvg(data)
            return svg ? <ChartImage svg={svg} alt="Lagna chart" /> : <DataView data={data} />
          }}
        </Result>
      </aside>
      <div className="min-0"><Reading endpoint="kundli" body={body} /></div>
    </div>
  )
}

export function BirthChart() {
  return (
    <>
      <PageHeader title="Birth chart" subtitle="Lagna, rashi, nakshatra, planets, houses and avakhada." />
      <BirthGate>{(body) => <ChartAndDetails body={body} />}</BirthGate>
    </>
  )
}
