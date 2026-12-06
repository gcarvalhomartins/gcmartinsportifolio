import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export const sections = ['about', 'experience', 'stack', 'projects', 'contact'] as const
export type SectionId = (typeof sections)[number]

/**
 * Com HashRouter o hash da URL é a rota, então âncoras (#sobre) não funcionam.
 * Este hook rola até a seção; se estiver em outra rota, volta para a home e rola depois.
 */
/** Logo: na home rola suave até o topo; vindo de outra página, volta para a home já no topo. */
export function useGoTop() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return useCallback(() => {
    if (pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      navigate('/')
      window.scrollTo(0, 0)
    }
  }, [pathname, navigate])
}

export function useGoToSection() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return useCallback(
    (id: SectionId) => {
      if (pathname === '/') {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        navigate('/', { state: { scrollTo: id } })
      }
    },
    [pathname, navigate],
  )
}
