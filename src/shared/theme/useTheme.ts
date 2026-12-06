import { useCallback, useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'
const KEY = 'gm-theme'

/** O tema é aplicado em <html data-theme>; o script do index.html já o define antes da primeira pintura. */
function current(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#F3F6FC' : '#060B16')
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(current)

  const setTheme = useCallback((t: Theme) => {
    apply(t)
    setThemeState(t)
    try {
      localStorage.setItem(KEY, t)
    } catch {
      /* localStorage indisponível */
    }
  }, [])

  const toggle = useCallback(() => setTheme(current() === 'light' ? 'dark' : 'light'), [setTheme])

  // mantém várias abas em sincronia
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        apply(e.newValue)
        setThemeState(e.newValue)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return { theme, setTheme, toggle }
}
