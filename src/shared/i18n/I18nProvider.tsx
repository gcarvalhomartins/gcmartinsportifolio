import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { dict, type Dict } from './dict'
import type { L10n, Lang } from './types'

interface I18nValue {
  lang: Lang
  setLang: (l: Lang) => void
  toggle: () => void
  /** Resolve um texto { pt, en } para o idioma atual. */
  t: (text: L10n) => string
  ui: Dict
}

const Ctx = createContext<I18nValue | null>(null)
const KEY = 'gm-lang'

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'pt' || saved === 'en') return saved
  } catch {
    /* localStorage indisponível */
  }
  return 'pt'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem(KEY, l)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
  }, [lang])

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      setLang,
      toggle: () => setLang(lang === 'pt' ? 'en' : 'pt'),
      t: (text) => text[lang],
      ui: dict[lang],
    }),
    [lang, setLang],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n(): I18nValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useI18n precisa estar dentro de <I18nProvider>')
  return v
}
