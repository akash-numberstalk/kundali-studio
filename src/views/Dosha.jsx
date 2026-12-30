import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import DataView from '../components/DataView'
import { formatDate } from '../lib/format'

function Verdict({ title, active, status, text, remedies }) {
  const Icon = active ? AlertTriangle : CheckCircle2
  return (
    <section className={active ? 'card verdict active' : 'card verdict'}>
      <header>
        <Icon size={22} aria-hidden />
        <h2>{title}</h2>
        <span>{status}</span>
      </header>
      <p className="prose">{text}</p>
      {remedies?.length > 0 && (
        <>
          <h4 className="label">Remedies</h4>
          <ul className="bullets">{remedies.map((r) => <li key={r}>{r}</li>)}</ul>
        </>
      )}
    </section>
  )
}

const manglikProps = (d) => ({ title: 'Manglik dosha', active: d.present, status: d.present ? `Present (${d.level})` : 'Not present', text: d.text, remedies: d.remedies })
const kaalSarpProps = (d) => ({ title: 'Kaal Sarp yoga', active: d.present, status: d.present ? `${d.name} · ${d.type}` : 'Not present', text: d.text, remedies: d.remedies })
const pitraProps = (d) => ({ title: 'Pitra dosha', active: d.present, status: d.present ? 'Present' : 'Not present', text: d.text, remedies: d.remedies })
const sadeSatiProps = (d) => ({
  title: 'Sade Sati',
  active: Boolean(d.sadeSati || d.dhaiya),
  status: d.sadeSati ? `Running${d.phase ? ` · ${d.phase}` : ''}` : d.dhaiya ? 'Dhaiya running' : 'Not running',
  text: d.text,
  remedies: d.remedies,
})

/** Verdict first, then the fields the verdict was based on. */
function Detail({ data, props, hide }) {
  const rest = Object.fromEntries(Object.entries(data).filter(([k]) => !['text', 'remedies', 'present', ...hide].includes(k)))
  return (
    <div className="stack">
      <Verdict {...props(data)} />
      <section className="card">
        <h2 className="gap">Chart factors</h2>
        <DataView data={rest} depth={1} />
      </section>
    </div>
  )
}

export const Manglik = ({ data }) => <Detail data={data} props={manglikProps} hide={['isManglik', 'level']} />
export const KaalSarp = ({ data }) => <Detail data={data} props={kaalSarpProps} hide={['name', 'type']} />
export const Pitra = ({ data }) => <Detail data={data} props={pitraProps} hide={[]} />
export const SadeSati = ({ data }) => <Detail data={data} props={sadeSatiProps} hide={['sadeSati']} />

export function DoshaOverview({ data }) {
  const { manglik, kaalSarp, pitra, sadeSati, ...remedies } = data
  return (
    <div className="stack">
      <div className="cards">
        {manglik && <Verdict {...manglikProps(manglik)} />}
        {kaalSarp && <Verdict {...kaalSarpProps(kaalSarp)} />}
        {pitra && <Verdict {...pitraProps(pitra)} />}
        {sadeSati && (
          <Verdict
            {...sadeSatiProps(sadeSati)}
            text={sadeSati.nextSadeSati && !sadeSati.sadeSati ? `${sadeSati.text} Next: ${formatDate(sadeSati.nextSadeSati)}.` : sadeSati.text}
          />
        )}
      </div>
      <DataView data={remedies} />
    </div>
  )
}
