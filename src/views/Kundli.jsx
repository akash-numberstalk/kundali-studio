import DataView from '../components/DataView'
import { formatTime } from '../lib/format'

const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']

export default function Kundli({ data }) {
  const { input, ascendant, avakhada, planets, panchang, ashtakavarga, ...rest } = data
  const bindus = ashtakavarga?.sarva
  return (
    <DataView
      data={{
        ascendant,
        avakhada,
        planets: planets?.map(({ planet, sign, degree, house, nakshatra, pada, retrograde, combust, dignity }) => ({
          planet, sign, degree, house, nakshatra, pada, retrograde, combust, dignity,
        })),
        panchang: panchang && { ...panchang, sunrise: formatTime(panchang.sunrise, input?.tz), sunset: formatTime(panchang.sunset, input?.tz) },
        ...rest,
        ...(bindus && { sarvashtakavarga: Object.fromEntries(bindus.map((n, i) => [SIGNS[i], n])) }),
      }}
    />
  )
}
