import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useI18n } from '@/shared/i18n'
import { About } from '@/widgets/About'
import { Contact } from '@/widgets/Contact'
import { Education } from '@/widgets/Education'
import { Experience } from '@/widgets/Experience'
import { Hero } from '@/widgets/Hero'
import { ProjectGrid } from '@/widgets/ProjectGrid'
import { Stack } from '@/widgets/Stack'

export function HomePage() {
  const { state } = useLocation()
  const { lang } = useI18n()

  // Vindo de outra rota (ex.: página de projeto), rola até a seção pedida.
  useEffect(() => {
    const id = (state as { scrollTo?: string } | null)?.scrollTo
    if (!id) return
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60)
    return () => window.clearTimeout(timer)
  }, [state])

  useEffect(() => {
    document.title = lang === 'pt' ? 'Gabriel Martins | Portfólio' : 'Gabriel Martins | Portfolio'
  }, [lang])

  return (
    <>
      <Hero />
      <About />
      <Experience />
      <Stack />
      <ProjectGrid />
      <Education />
      <Contact />
    </>
  )
}
