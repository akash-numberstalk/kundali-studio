import DataView from '../components/DataView'
import { formatDateTime, formatTime } from '../lib/format'

const LIMBS = [['tithi', 'Tithi'], ['nakshatra', 'Nakshatra'], ['yoga', 'Yoga'], ['karana', 'Karana']]

function Windows({ title, tone, items = [] }) {
  return (
    <section className={`card windows ${tone}`}>
      <h2>{title}</h2>
      <ul>
        {items.map((w, i) => (
          <li key={i}>
            <span>{w.name}</span>
            <time>{formatTime(w.start)} – {formatTime(w.end)}</time>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function PanchangDay({ data }) {
  const {
    date: _date, place, weekday: _weekday, weekdayIndex: _index, sun, moon, tithi, nakshatra, yoga, karana,
    auspicious, inauspicious, choghadiya, hora, festivals, ...rest
  } = data
  const limbs = { tithi, nakshatra, yoga, karana }

  return (
    <div className="stack">
      {place?.name && <p className="muted">Calculated for {place.name}</p>}
      {festivals?.length > 0 && <ul className="chips">{festivals.map((f) => <li key={f.name} className="chip">{f.name}</li>)}</ul>}
      <div className="limbs">
        {LIMBS.map(([key, title]) => (
          <section key={key} className="card">
            <h3>{title}</h3>
            {limbs[key]?.map((item, i) => (
              <p key={i} className={i ? 'later' : undefined}>
                <strong>{item.paksha ? `${item.paksha} ` : ''}{item.name}</strong>
                <small>till {formatDateTime(item.end)}</small>
              </p>
            ))}
          </section>
        ))}
      </div>
      <dl className="facts">
        {[['Sunrise', sun?.rise], ['Sunset', sun?.set], ['Moonrise', moon?.rise], ['Moonset', moon?.set]].map(([name, value]) => (
          <div key={name} className="fact"><dt>{name}</dt><dd>{formatTime(value)}</dd></div>
        ))}
        <div className="fact"><dt>Sun sign</dt><dd>{sun?.sign}</dd></div>
        <div className="fact"><dt>Moon sign</dt><dd>{moon?.sign}</dd></div>
        <div className="fact"><dt>Moon phase</dt><dd>{moon?.phase?.name} ({moon?.illumination}%)</dd></div>
      </dl>
      <div className="pair">
        <Windows title="Auspicious timings" tone="good" items={auspicious} />
        <Windows title="Inauspicious timings" tone="bad" items={inauspicious} />
      </div>
      <div className="pair">
        <Windows title="Day choghadiya" tone="" items={choghadiya?.day} />
        <Windows title="Night choghadiya" tone="" items={choghadiya?.night} />
      </div>
      <DataView data={{ hora: hora?.map((h) => ({ lord: h.lord, from: formatTime(h.start), to: formatTime(h.end) })) }} depth={2} />
      <DataView data={rest} depth={1} />
    </div>
  )
}
