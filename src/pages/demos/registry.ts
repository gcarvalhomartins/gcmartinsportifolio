import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

/** slug do projeto -> demo (cada uma vira um chunk separado, carregado sob demanda). */
export const demos: Record<string, LazyExoticComponent<ComponentType>> = {
  'erp-frotas-sap': lazy(() => import('./erp-frotas-sap')),
  'emissor-nfe': lazy(() => import('./emissor-nfe')),
  'bi-campanha-publica': lazy(() => import('./bi-campanha-publica')),
  'etl-manager': lazy(() => import('./etl-manager')),
  'solo-fitt': lazy(() => import('./solo-fitt')),
  'emi-iot': lazy(() => import('./emi-iot')),
  awpy: lazy(() => import('./awpy')),
  'documentos-serverless': lazy(() => import('./documentos-serverless')),
  'painel-andon': lazy(() => import('./painel-andon')),
  'api-livros': lazy(() => import('./api-livros')),
  'banco-digital': lazy(() => import('./banco-digital')),
  'urna-eletronica': lazy(() => import('./urna-eletronica')),
  'diflen-votation': lazy(() => import('./diflen-votation')),
}
