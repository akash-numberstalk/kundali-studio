import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const ProfileContext = createContext(null)

const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

/** Birth details are entered once and reused by every birth-based screen. */
export function ProfileProvider({ children }) {
  const [birth, setBirth] = useState(() => load('ks-birth', null))
  const [lang, setLang] = useState(() => load('ks-lang', 'en'))
  const [savedPlace, setLocation] = useState(() => load('ks-location', null))
  const [couple, setCouple] = useState(() => load('ks-couple', { boy: {}, girl: {} }))

  useEffect(() => localStorage.setItem('ks-birth', JSON.stringify(birth)), [birth])
  useEffect(() => localStorage.setItem('ks-lang', JSON.stringify(lang)), [lang])

  useEffect(() => localStorage.setItem('ks-location', JSON.stringify(savedPlace)), [savedPlace])
  useEffect(() => localStorage.setItem('ks-couple', JSON.stringify(couple)), [couple])

  // Panchang and KP screens share one place; it starts as the birth place.
  const location = useMemo(
    () => savedPlace ?? (birth ? { place: birth.place, lat: birth.lat, lon: birth.lon, tz: birth.tz } : { place: 'New Delhi' }),
    [savedPlace, birth],
  )

  const value = useMemo(
    () => ({ birth, setBirth, lang, setLang, location, setLocation, couple, setCouple }),
    [birth, lang, location, couple],
  )
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useProfile = () => useContext(ProfileContext)
