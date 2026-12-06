import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/shared/i18n'
import { Icon } from '@/shared/ui'
import { sections, useGoToSection } from './nav'

export function Header() {
  const { lang, setLang, ui } = useI18n()
  const goTo = useGoToSection()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const solid = scrolled || open

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid ? 'border-b border-white/10 bg-navy-900/95 backdrop-blur' : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-page items-center justify-between px-5 sm:px-8">
        <Link to="/" className="group flex items-center gap-3" onClick={() => setOpen(false)} aria-label="Gabriel Martins">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-sm font-bold tracking-tight text-navy-900">
            GM
          </span>
          <span className="hidden text-sm font-medium text-white sm:block">Gabriel Martins</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="principal">
          {sections.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => goTo(id)}
              className="rounded-full px-3.5 py-2 text-sm text-ice-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              {ui.nav[id]}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center rounded-full border border-white/15 p-0.5 text-xs font-semibold"
            role="group"
            aria-label={ui.langToggle}
          >
            {(['pt', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`rounded-full px-2.5 py-1 uppercase transition-colors ${
                  lang === l ? 'bg-white text-navy-900' : 'text-ice-300 hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="rounded-full p-2 text-white hover:bg-white/10 md:hidden"
            aria-label={ui.menu}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-white/10 bg-navy-900 px-5 pb-4 pt-2 md:hidden" aria-label="mobile">
          {sections.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setOpen(false)
                goTo(id)
              }}
              className="block w-full rounded-lg px-3 py-3 text-left text-base text-ice-200 hover:bg-white/5"
            >
              {ui.nav[id]}
            </button>
          ))}
        </nav>
      )}
    </header>
  )
}
