import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { I18nProvider } from '@/shared/i18n'
import { HomePage } from '@/pages/HomePage'
import { Footer } from '@/widgets/Footer'
import { Header } from './Header'

// A página de projeto (e suas demos) só carrega quando necessária.
const ProjectPage = lazy(() => import('@/pages/ProjectPage').then((m) => ({ default: m.ProjectPage })))

export default function App() {
  return (
    <I18nProvider>
      <HashRouter>
        <Header />
        <main>
          <Suspense fallback={<div className="min-h-screen bg-navy-900" />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/projetos/:slug" element={<ProjectPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </HashRouter>
    </I18nProvider>
  )
}
