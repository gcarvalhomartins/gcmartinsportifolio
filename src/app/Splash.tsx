import { useEffect, useState } from 'react'
import { useI18n } from '@/shared/i18n'
import { LogoMark } from '@/shared/ui/LogoMark'
import { profile } from '@/shared/content/profile'

const MIN_MS = 1400 // tempo mínimo da abertura, para a marca aparecer com calma
const MAX_MS = 4000 // limite: nunca prende o visitante se algo demorar

/** Resolve quando a fonte e a foto do hero estiverem prontas (ou falharem; não importa). */
function assetsReady(): Promise<unknown> {
  const font = document.fonts?.ready ?? Promise.resolve()
  const photo = new Promise<void>((resolve) => {
    const img = new Image()
    img.onload = img.onerror = () => resolve()
    img.src = `${import.meta.env.BASE_URL}${profile.photo}`
  })
  const load =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }))
  return Promise.all([font, photo, load])
}

/**
 * Tela de abertura: logo + barra de carregamento sobre o fundo escuro. Enquanto ela está ativa,
 * `html.splash-active` mantém as animações da página pausadas; ao sair, elas começam do zero.
 */
export function Splash() {
  const { lang } = useI18n()
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('splash-active')
    let done = false
    const finish = () => {
      if (done) return
      done = true
      setLeaving(true)
    }
    const minimum = new Promise((resolve) => setTimeout(resolve, MIN_MS))
    Promise.all([minimum, assetsReady()]).then(finish)
    const cap = setTimeout(finish, MAX_MS)
    return () => clearTimeout(cap)
  }, [])

  useEffect(() => {
    if (!leaving) return
    // libera as animações da página junto com o início do fade-out da abertura
    document.documentElement.classList.remove('splash-active')
    const t = setTimeout(() => setGone(true), 650)
    return () => clearTimeout(t)
  }, [leaving])

  if (gone) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-navy-950 transition-opacity duration-500 ${
        leaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="splash-logo relative">
        <span aria-hidden className="absolute inset-0 -z-10 rounded-3xl bg-accent-strong/40 blur-2xl" />
        <LogoMark size={88} />
      </div>
      <div className="mt-8 h-[3px] w-40 overflow-hidden rounded-full bg-white/10">
        <div className="splash-bar h-full origin-left rounded-full bg-gradient-to-r from-accent to-accent-strong" />
      </div>
      <p className="label mt-4 text-slate2-400">{lang === 'en' ? 'Loading' : 'Carregando'}</p>
    </div>
  )
}
