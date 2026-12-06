import { rand } from '@/shared/lib/seed'

export interface Candidate {
  number: string
  name: string
  party: string
  partyShort: string
  color: string
}

/** José (10) e Maria (20) vêm do código original; os demais e os partidos são fictícios. */
export const CANDIDATES: Candidate[] = [
  { number: '10', name: 'José', party: 'Movimento Aurora', partyShort: 'MAU', color: '#2F6FDE' },
  { number: '20', name: 'Maria', party: 'Frente Horizonte', partyShort: 'FHZ', color: '#B4469B' },
  { number: '30', name: 'Rafael Quintana', party: 'Aliança Verde Litoral', partyShort: 'AVL', color: '#2E9B6A' },
  { number: '40', name: 'Helena Prado', party: 'Partido Norte Novo', partyShort: 'PNN', color: '#C9822B' },
]

/** '10'..'40' = candidato, 'B' = branco, 'N' = nulo */
export type VoteCode = string

export const TOTAL_VOTERS = 30

/** Títulos de eleitor inventados (12 dígitos), determinísticos. */
export const VOTER_TITLES: string[] = (() => {
  const r = rand(4242)
  return Array.from({ length: TOTAL_VOTERS }, () => {
    const d = Array.from({ length: 12 }, () => r.int(0, 9)).join('')
    return `${d.slice(0, 4)} ${d.slice(4, 8)} ${d.slice(8)}`
  })
})()

/** Ordem embaralhada dos eleitores (determinística) usada no estado inicial. */
const SHUFFLED: number[] = (() => {
  const r = rand(77)
  const idx = Array.from({ length: TOTAL_VOTERS }, (_, i) => i)
  for (let i = idx.length - 1; i > 0; i--) {
    const j = r.int(0, i)
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  return idx
})()

/** 20 votos pré-gerados: 6 / 7 / 3 / 1 para os candidatos, 2 brancos e 1 nulo. */
export const SEED_VOTES: VoteCode[] = (() => {
  const r = rand(1990)
  const list: VoteCode[] = [
    ...Array<VoteCode>(6).fill('10'),
    ...Array<VoteCode>(7).fill('20'),
    ...Array<VoteCode>(3).fill('30'),
    '40',
    'B',
    'B',
    'N',
  ]
  for (let i = list.length - 1; i > 0; i--) {
    const j = r.int(0, i)
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
})()

export const SEED_VOTED: number[] = SHUFFLED.slice(0, SEED_VOTES.length)
export const SEED_CURRENT: number = SHUFFLED[SEED_VOTES.length]

/** Sorteia o próximo eleitor entre os que ainda não votaram. */
export function pickNext(voted: number[]): number | null {
  const done = new Set(voted)
  const left = Array.from({ length: TOTAL_VOTERS }, (_, i) => i).filter((i) => !done.has(i))
  if (left.length === 0) return null
  return left[Math.floor(Math.random() * left.length)]
}

export interface Tally {
  total: number
  perCandidate: { candidate: Candidate; count: number }[]
  blank: number
  nulls: number
  valid: number
}

export function tally(votes: VoteCode[]): Tally {
  const perCandidate = CANDIDATES.map((candidate) => ({ candidate, count: votes.filter((v) => v === candidate.number).length }))
  const blank = votes.filter((v) => v === 'B').length
  const nulls = votes.filter((v) => v === 'N').length
  const valid = perCandidate.reduce((a, c) => a + c.count, 0)
  return { total: votes.length, perCandidate, blank, nulls, valid }
}

export const pct = (n: number, total: number) =>
  `${(total ? (n / total) * 100 : 0).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`

export function hash8(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).toUpperCase().padStart(8, '0')
}

export const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
