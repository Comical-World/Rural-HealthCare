import { useState, useRef, useEffect } from 'react'
import { useLang } from '../context/LanguageContext'
import { Globe, Check, ChevronDown } from 'lucide-react'

const LANG_META = {
  en: { label: 'English', native: 'English', flag: '🇬🇧' },
  hi: { label: 'Hindi',   native: 'हिंदी',   flag: '🇮🇳' },
}

export default function LanguageSwitcher({ variant = 'default' }) {
  const { lang, setLang, t } = useLang()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const current = LANG_META[lang]

  // ── Sidebar variant (dark background) ───────────────────────────────────
  if (variant === 'sidebar') {
    return (
      <div ref={ref} className="relative px-3 pb-3">
        <button
          onClick={() => setOpen(o => !o)}
          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg
                     text-forest-400 hover:bg-forest-800 hover:text-white
                     transition-all duration-150 text-sm group"
        >
          <Globe size={15} className="flex-shrink-0 group-hover:text-forest-300" />
          <span className="flex-1 text-left">{current.native}</span>
          <ChevronDown
            size={13}
            className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {open && (
          <div className="absolute bottom-full left-3 right-3 mb-1 bg-forest-900
                          border border-forest-700 rounded-xl shadow-lg overflow-hidden
                          animate-scale-in z-50">
            {Object.entries(LANG_META).map(([code, meta]) => (
              <button
                key={code}
                onClick={() => { setLang(code); setOpen(false) }}
                className="flex items-center gap-3 w-full px-3 py-2.5
                           text-forest-300 hover:bg-forest-800 hover:text-white
                           transition-colors text-sm"
              >
                <span className="text-base leading-none">{meta.flag}</span>
                <span className="flex-1 text-left">{meta.native}</span>
                {lang === code && (
                  <Check size={13} className="text-forest-400" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ── Default / light variant ──────────────────────────────────────────────
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-stone-200
                   bg-white text-stone-600 hover:bg-stone-50 hover:text-stone-900
                   transition-all duration-150 text-sm font-medium shadow-sm"
      >
        <Globe size={14} className="text-stone-400" />
        <span>{current.flag} {current.native}</span>
        <ChevronDown
          size={13}
          className={`text-stone-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1.5 w-40 bg-white
                        border border-stone-150 rounded-xl shadow-lg overflow-hidden
                        animate-scale-in z-50">
          <div className="px-3 py-2 border-b border-stone-100">
            <p className="text-xs text-stone-400 font-medium uppercase tracking-wider">
              {t('language.label')}
            </p>
          </div>
          {Object.entries(LANG_META).map(([code, meta]) => (
            <button
              key={code}
              onClick={() => { setLang(code); setOpen(false) }}
              className="flex items-center gap-3 w-full px-3 py-2.5
                         text-stone-700 hover:bg-stone-50
                         transition-colors text-sm"
            >
              <span className="text-base leading-none">{meta.flag}</span>
              <span className="flex-1 text-left">{meta.native}</span>
              {lang === code && (
                <Check size={13} className="text-forest-600" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
