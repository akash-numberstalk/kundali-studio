import { useState } from 'react'
import { Route, Routes, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { NAV } from './nav'
import { useProfile } from './lib/profile'
import { BirthReading, BirthChart } from './pages/Birth'
import Divisional from './pages/Divisional'
import Matching from './pages/Matching'
import { DailyPanchang, MonthPanchang, Festivals } from './pages/Panchang'
import { KpChart, RulingPlanets, Horary, Transit, Rectify } from './pages/Kp'

const READINGS = [
  ['/bhava-chalit', 'kundli/bhava', 'Bhava chalit', 'House cusps and the bhava of every planet (Sripati).'],
  ['/shadbala', 'kundli/shadbala', 'Shadbala', 'The six strengths of the seven planets.'],
  ['/lal-kitab', 'kundli/lalkitab', 'Lal Kitab', 'Lal Kitab chart, debts and remedies.'],
  ['/dasha', 'dasha', 'Vimshottari dasha', 'Current mahadasha, antardasha and pratyantar.'],
  ['/doshas', 'kundli/dosha', 'All doshas & remedies', 'Every dosha in the chart with its remedies.'],
  ['/manglik', 'dosha/manglik', 'Manglik dosha', 'Mars placement, severity and cancellations.'],
  ['/kaal-sarp', 'dosha/kaalsarp', 'Kaal Sarp yoga', 'Planets hemmed between Rahu and Ketu.'],
  ['/pitra', 'dosha/pitra', 'Pitra dosha', 'Ancestral affliction indicators and remedies.'],
  ['/sade-sati', 'dosha/sadesati', 'Sade Sati', 'Saturn’s seven and a half year transit over the Moon.'],
  ['/gemstones', 'remedies/gemstones', 'Gemstones', 'Stones suited to the chart, and how to wear them.'],
  ['/rudraksha', 'remedies/rudraksha', 'Rudraksha', 'Recommended mukhi and how to wear them.'],
  ['/puja', 'remedies/puja', 'Puja & mantra', 'Worship and mantra suggestions for the chart.'],
]

export default function App() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { lang, setLang } = useProfile()

  return (
    <div className="shell">
      <header className="topbar">
        <button type="button" className="icon-btn menu-btn" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <span className="brand"><i aria-hidden />Kundli Studio</span>
        <div className="segmented" role="group" aria-label="Reading language">
          {[['en', 'English'], ['hi', 'हिन्दी']].map(([value, label]) => (
            <button key={value} type="button" aria-pressed={lang === value} onClick={() => setLang(value)}>{label}</button>
          ))}
        </div>
      </header>

      <nav className={open ? 'sidebar open' : 'sidebar'} aria-label="Sections">
        {NAV.map(({ group, items }) => (
          <div key={group}>
            <p>{group}</p>
            {items.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end onClick={() => setOpen(false)}>
                <Icon size={17} aria-hidden /> {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      {open && <button type="button" className="scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}

      <main key={pathname} className="content">
        <Routes>
          <Route path="/" element={<BirthChart />} />
          {READINGS.map(([path, endpoint, title, subtitle]) => (
            <Route key={path} path={path} element={<BirthReading endpoint={endpoint} title={title} subtitle={subtitle} />} />
          ))}
          <Route path="/divisional-charts" element={<Divisional />} />
          <Route path="/matching" element={<Matching />} />
          <Route path="/panchang" element={<DailyPanchang />} />
          <Route path="/panchang/month" element={<MonthPanchang />} />
          <Route path="/panchang/festivals" element={<Festivals />} />
          <Route path="/kp/chart" element={<KpChart />} />
          <Route path="/kp/ruling-planets" element={<RulingPlanets />} />
          <Route path="/kp/horary" element={<Horary />} />
          <Route path="/kp/transit" element={<Transit />} />
          <Route path="/kp/rectify" element={<Rectify />} />
          <Route path="*" element={<p className="muted">This page does not exist. Choose a section from the menu.</p>} />
        </Routes>
      </main>
    </div>
  )
}
