import { createContext, useContext, useState, useCallback } from 'react'
import en from '../i18n/en.json'
import hi from '../i18n/hi.json'

const TRANSLATIONS = { en, hi }
const STORAGE_KEY  = 'preferredLanguage'
const SUPPORTED    = ['en', 'hi']

// ── Nested key resolver: t('auth.signIn') → "Sign in" ───────────────────────
function resolve(obj, path) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj) ?? path
}

// ── Template interpolation: t('doctors.removeConfirm', { name: 'Dr. X' }) ───
function interpolate(str, vars = {}) {
  if (!vars || typeof str !== 'string') return str
  return Object.entries(vars).reduce(
    (s, [k, v]) => s.replaceAll(`{{${k}}}`, v),
    str
  )
}

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    return SUPPORTED.includes(stored) ? stored : 'en'
  })

  const setLang = useCallback((code) => {
    if (!SUPPORTED.includes(code)) return
    localStorage.setItem(STORAGE_KEY, code)
    setLangState(code)
  }, [])

  // Core translate function
  const t = useCallback((key, vars) => {
    const raw = resolve(TRANSLATIONS[lang], key)
    return interpolate(raw, vars)
  }, [lang])

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, supported: SUPPORTED }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang must be used within LanguageProvider')
  return ctx
}
