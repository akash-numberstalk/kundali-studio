import {
  Activity, BadgeAlert, CalendarDays, CalendarRange, CircleDot, Clock, Compass, Flame, Gem, Grid3x3, HeartHandshake,
  Hourglass, LayoutGrid, Orbit, PartyPopper, ScrollText, ShieldCheck, Sun, Target, Timer, Waves, Worm,
} from 'lucide-react'

export const NAV = [
  {
    group: 'Kundli',
    items: [
      { to: '/', label: 'Birth chart', icon: Compass },
      { to: '/bhava-chalit', label: 'Bhava chalit', icon: Orbit },
      { to: '/divisional-charts', label: 'Divisional charts', icon: LayoutGrid },
      { to: '/shadbala', label: 'Shadbala', icon: Activity },
      { to: '/lal-kitab', label: 'Lal Kitab', icon: ScrollText },
      { to: '/dasha', label: 'Vimshottari dasha', icon: Hourglass },
    ],
  },
  {
    group: 'Doshas',
    items: [
      { to: '/doshas', label: 'All doshas & remedies', icon: ShieldCheck },
      { to: '/manglik', label: 'Manglik dosha', icon: Flame },
      { to: '/kaal-sarp', label: 'Kaal Sarp yoga', icon: Worm },
      { to: '/pitra', label: 'Pitra dosha', icon: BadgeAlert },
      { to: '/sade-sati', label: 'Sade Sati', icon: Timer },
    ],
  },
  {
    group: 'Remedies',
    items: [
      { to: '/gemstones', label: 'Gemstones', icon: Gem },
      { to: '/rudraksha', label: 'Rudraksha', icon: CircleDot },
      { to: '/puja', label: 'Puja & mantra', icon: Sun },
    ],
  },
  { group: 'Matching', items: [{ to: '/matching', label: 'Kundli matching', icon: HeartHandshake }] },
  {
    group: 'Panchang',
    items: [
      { to: '/panchang', label: 'Daily panchang', icon: CalendarDays },
      { to: '/panchang/month', label: 'Monthly panchang', icon: CalendarRange },
      { to: '/panchang/festivals', label: 'Festivals', icon: PartyPopper },
    ],
  },
  {
    group: 'KP astrology',
    items: [
      { to: '/kp/chart', label: 'KP chart', icon: Grid3x3 },
      { to: '/kp/ruling-planets', label: 'Ruling planets', icon: Target },
      { to: '/kp/horary', label: 'Horary (1–249)', icon: CircleDot },
      { to: '/kp/transit', label: 'Transit', icon: Waves },
      { to: '/kp/rectify', label: 'Birth-time rectification', icon: Clock },
    ],
  },
]
