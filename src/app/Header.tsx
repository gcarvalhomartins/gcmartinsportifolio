import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/shared/i18n'
import { Icon } from '@/shared/ui'
import { LogoMark } from '@/shared/ui/LogoMark'
import { profile } from '@/shared/content/profile'
import { useTheme } from '@/shared/theme/useTheme'
import { sections, useGoToSection, useGoTop } from './nav'

export function Header() {
  const { lang, setLang, ui } = useI18n()
  const goTo = useGoToSection()
  const goTop = useGoTop()
  const { theme, toggle: toggleTheme } = useTheme()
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
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
      <div
        className={`mx-auto max-w-page rounded-2xl border transition-colors duration-300 ${
          solid ? 'border-white/15 bg-navy-900/90 backdrop-blur-md' : 'border-white/10 bg-navy-900/55 backdrop-blur-sm'
        }`}
      >
      <div className="flex h-14 items-center justify-between px-4 lg:px-5">
        <Link to="/" className="flex items-center gap-2 text-white" onClick={(e) => {
            e.preventDefault()
            setOpen(false)
            goTop()
          }}
          aria-label="Gabriel Martins"
        >
          <LogoMark size={32} />
          <span className="hidden text-sm font-bold sm:block">Gabriel Martins</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="principal">
          {sections.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => goTo(id)}
              className="text-sm font-medium text-ice-300 transition-colors hover:text-white"
            >
              {ui.nav[id]}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full bg-white/[.06] p-0.5 text-xs font-bold" role="group" aria-label={ui.langToggle}>
            {(['pt', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`rounded-full px-2.5 py-1 uppercase transition-colors ${
                  lang === l ? 'bg-white/15 text-white' : 'text-slate2-400 hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? ui.themeToggle.toDark : ui.themeToggle.toLight}
            title={theme === 'light' ? ui.themeToggle.toDark : ui.themeToggle.toLight}
            className="rounded-full bg-white/[.06] p-2 text-ice-200 transition-colors hover:bg-white/15 hover:text-white"
          >
            <Icon name={theme === 'light' ? 'moon' : 'sun'} size={16} />
          </button>
          <a className="btn btn-primary hidden !px-4 !py-2 md:inline-flex" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            {ui.hero.ctaContact}
          </a>
          <button
            type="button"
            className="rounded-lg p-2 text-white hover:bg-white/10 md:hidden"
            aria-label={ui.menu}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-white/10 px-5 pb-4 pt-2 md:hidden" aria-label="mobile">
          {sections.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setOpen(false)
                goTo(id)
              }}
              className="block w-full border-b border-white/10 py-3 text-left text-lg font-bold text-ice-200 last:border-0"
            >
              {ui.nav[id]}
            </button>
          ))}
        </nav>
      )}
      </div>
    </header>
  )
}
