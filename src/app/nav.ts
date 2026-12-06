import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export const sections = ['about', 'experience', 'stack', 'projects', 'contact'] as const
export type SectionId = (typeof sections)[number]

/**
 * Com HashRouter o hash da URL é a rota, então âncoras (#sobre) não funcionam.
 * Este hook rola até a seção; se estiver em outra rota, volta para a home e rola depois.
 */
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
