import type { L10n } from '@/shared/i18n'
import type { IconName } from '@/shared/ui'

export type ProjectStatus = 'production' | 'wip' | 'prototype' | 'study' | 'ended'
export type Category = 'backend' | 'cloud' | 'data' | 'mobile' | 'fullstack' | 'iot'

export interface FlowStep {
  label: string
  sub?: string
}

export interface Project {
  slug: string
  /** A = demo própria e mais elaborada; B = demo menor. */
  tier: 'A' | 'B'
  name: L10n
  tagline: L10n
  summary: L10n
  role: L10n
  status: ProjectStatus
  categories: Category[]
  stack: string[]
  highlights: L10n[]
  /** Pipeline/arquitetura em caixas. */
  flow: FlowStep[]
  /** O diagrama é ilustrativo (sem código de referência)? */
  illustrative?: boolean
  /** Capa: imagem (em public/) ou ícone sobre gradiente. */
  cover: { kind: 'image'; src: string } | { kind: 'icon'; icon: IconName }
  /** Cor de identidade usada na capa. */
  hue: string
  /** Só repositórios que já são públicos. */
  repos?: { label: string; url: string }[]
}
