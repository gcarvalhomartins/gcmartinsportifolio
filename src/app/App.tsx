import { lazy, Suspense, useEffect, useRef } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { I18nProvider } from '@/shared/i18n'
import { HomePage } from '@/pages/HomePage'
import { Footer } from '@/widgets/Footer'
import { Header } from './Header'
import { Splash } from './Splash'

// A página de projeto (e suas demos) só carrega quando necessária.
const ProjectPage = lazy(() => import('@/pages/ProjectPage').then((m) => ({ default: m.ProjectPage })))

/** Barra fina no topo que cresce e encolhe conforme a rolagem da página. */
function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    // a altura do documento muda ao trocar de página ou carregar demos
    const ro = new ResizeObserver(schedule)
    ro.observe(document.body)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      ro.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-white/5">
      <div
        ref={bar}
        className="h-full origin-left bg-gradient-to-r from-accent to-accent-strong shadow-[0_0_10px_rgba(61,227,255,.8)]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
}

/** Anima a entrada de cada página a cada troca de rota. */
function AnimatedRoutes() {
  const { pathname } = useLocation()
  return (
    <div key={pathname} className="animate-page-in">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projetos/:slug" element={<ProjectPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <Splash />
      <HashRouter>
        <ScrollProgress />
        <Header />
        <main>
          <Suspense fallback={<div className="min-h-screen bg-navy-950" />}>
            <AnimatedRoutes />
          </Suspense>
        </main>
        <Footer />
      </HashRouter>
    </I18nProvider>
  )
}
