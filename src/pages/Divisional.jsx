import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import BirthGate from '../components/BirthGate'
import ChartImage from '../components/ChartImage'
import DataView from '../components/DataView'
import { PageHeader, Result } from '../components/ui'
import { useApi } from '../lib/useApi'
import { findSvg } from '../lib/format'

const VARGAS = [
  [1, 'Rashi', 'Body and overall life'], [2, 'Hora', 'Wealth'], [3, 'Drekkana', 'Siblings and courage'],
  [4, 'Chaturthamsa', 'Home and fortune'], [7, 'Saptamsa', 'Children'], [9, 'Navamsa', 'Marriage and dharma'],
  [10, 'Dasamsa', 'Career'], [12, 'Dwadasamsa', 'Parents'], [16, 'Shodasamsa', 'Vehicles and comfort'],
  [20, 'Vimsamsa', 'Spiritual practice'], [24, 'Chaturvimsamsa', 'Education'], [27, 'Bhamsa', 'Strengths and weaknesses'],
  [30, 'Trimsamsa', 'Misfortunes'], [40, 'Khavedamsa', 'Maternal legacy'], [45, 'Akshavedamsa', 'Character'],
  [60, 'Shashtiamsa', 'Past karma'],
]

function Tile({ body, varga, name, theme, index, onOpen }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  // Each chart is a billed call, so it is requested only once its tile is near the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    }, { rootMargin: '100px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const state = useApi('kundli/chart', visible ? { ...body, varga: `D${varga}`, palette: 'saffron' } : null)
  const svg = state.data && findSvg(state.data)

  return (
    <article ref={ref} className="tile" style={{ '--i': index % 4 }}>
      <header>
        <b>D{varga}</b>
        <div><h3>{name}</h3><span>{theme}</span></div>
      </header>
      {svg ? (
        <button type="button" className="tile-chart appear" onClick={() => onOpen({ svg, code: `D${varga}`, title: `D${varga} · ${name}` })} aria-label={`Enlarge D${varga} ${name}`}>
          <ChartImage svg={svg} alt={`D${varga} ${name} chart`} />
        </button>
      ) : state.error ? (
        <div className="tile-error">
          <p>{state.error}</p>
          <button type="button" className="link" onClick={state.retry}>Try again</button>
        </div>
      ) : (
        <div className="tile-chart skeleton" />
      )}
    </article>
  )
}

/** One call returns the readings of all 16 charts, so it is made only when a chart is opened. */
function ChartReading({ body, code }) {
  const state = useApi('kundli/varga', body)
  return (
    <Result state={state} rows={2}>
      {(data) => {
        const chart = data.charts?.find((c) => c.code === code)
        if (!chart) return <p className="muted">No reading for this chart.</p>
        const { about, points = [], verdict, level, detail, ...rest } = chart.reading
        return (
          <div className="stack">
            <p>{about}</p>
            {verdict && <p className="callout">{typeof verdict === 'string' ? verdict : verdict.en ?? verdict.hi}</p>}
            <ul className="points">
              {points.map((point, i) => <li key={i} className={point.bad ? 'bad' : 'good'}>{point.en ?? point.hi ?? point.text}</li>)}
            </ul>
            <DataView data={{ level, detail, ...rest }} depth={1} />
          </div>
        )
      }}
    </Result>
  )
}

function Zoom({ chart, body, onClose }) {
  const ref = useRef(null)
  useEffect(() => ref.current.showModal(), [])
  return (
    <dialog ref={ref} className="zoom" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <header>
        <h2>{chart.title}</h2>
        <button type="button" className="icon-btn" aria-label="Close" onClick={() => ref.current.close()}><X size={20} /></button>
      </header>
      <ChartImage svg={chart.svg} alt={chart.title} />
      <ChartReading body={body} code={chart.code} />
    </dialog>
  )
}

function Grid({ body }) {
  const [zoom, setZoom] = useState(null)
  return (
    <div className="stack">
      <div className="tiles">
        {VARGAS.map(([varga, name, theme], index) => (
          <Tile key={varga} index={index} body={body} varga={varga} name={name} theme={theme} onOpen={setZoom} />
        ))}
      </div>
      {zoom && <Zoom chart={zoom} body={body} onClose={() => setZoom(null)} />}
    </div>
  )
}

export default function Divisional() {
  return (
    <>
      <PageHeader title="Divisional charts" subtitle="All 16 vargas, D1 to D60. Select a chart to enlarge it and read what it says." />
      <BirthGate>{(body) => <Grid key={JSON.stringify(body)} body={body} />}</BirthGate>
    </>
  )
}
