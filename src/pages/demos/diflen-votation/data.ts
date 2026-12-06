import { rand } from '@/shared/lib/seed'

export interface Categoria {
  id: number
  pt: string
  en: string
}

export interface Candidato {
  id: number
  nome: string
  categoriaId: number
}

export const BASE_BALLOTS = 120

const CATS: ReadonlyArray<readonly [string, string]> = [
  ['Mais animado', 'Most cheerful'],
  ['Mais prestativo', 'Most helpful'],
  ['Mais engraçado', 'Funniest'],
  ['Melhor voz', 'Best voice'],
  ['Mais pontual', 'Most punctual'],
  ['Maior apetite', 'Biggest appetite'],
  ['Mais criativo', 'Most creative'],
  ['Melhor jogador', 'Best player'],
  ['Melhor líder', 'Best leader'],
  ['Mais dorminhoco', 'Biggest sleepyhead'],
  ['Mais comunicativo', 'Most talkative'],
  ['Melhor companheiro', 'Best teammate'],
  ['Revelação do acampamento', 'Camp breakout star'],
]

const NAMES = [
  'Ana Beatriz Lima',
  'Lucas Prado',
  'Marina Reis',
  'Pedro Valadares',
  'Júlia Figueiredo',
  'Davi Albuquerque',
  'Camila Torres',
  'Mateus Brandão',
  'Larissa Monteiro',
  'Rafael Siqueira',
  'Beatriz Nogueira',
  'Thiago Amaral',
  'Isabela Rangel',
  'Vinícius Tavares',
  'Sofia Medeiros',
  'Caio Azevedo',
]

export function seedCategorias(): Categoria[] {
  return CATS.map(([pt, en], i) => ({ id: i + 1, pt, en }))
}

export function seedCandidatos(): Candidato[] {
  const out: Candidato[] = []
  for (let c = 1; c <= CATS.length; c++) {
    const r = rand(900 + c)
    const pool = [...NAMES]
    for (let k = 0; k < 5; k++) {
      const [nome] = pool.splice(r.int(0, pool.length - 1), 1)
      out.push({ id: c * 100 + k, nome, categoriaId: c })
    }
  }
  return out
}

/** ~120 cédulas pré-geradas: contagem por candidato (determinística, com favoritos). */
export function seedTally(): Record<number, number> {
  const tally: Record<number, number> = {}
  const cands = seedCandidatos()
  for (let c = 1; c <= CATS.length; c++) {
    const r = rand(5000 + c)
    const list = cands.filter((x) => x.categoriaId === c)
    const weights = [...[8, 5, 3, 2, 1]].sort(() => r.next() - 0.5)
    const total = weights.reduce((a, b) => a + b, 0)
    for (let v = 0; v < BASE_BALLOTS; v++) {
      let x = r.next() * total
      let idx = 0
      while (idx < weights.length - 1 && x >= weights[idx]) {
        x -= weights[idx]
        idx++
      }
      const id = list[idx].id
      tally[id] = (tally[id] ?? 0) + 1
    }
  }
  return tally
}

const HUES = [12, 38, 160, 200, 262, 320]

export function initials(nome: string): string {
  const p = nome.trim().split(/\s+/)
  return ((p[0]?.[0] ?? '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase()
}

/** Cor do avatar a partir do nome (hash simples). */
export function avatarColor(nome: string): string {
  let h = 0
  for (let i = 0; i < nome.length; i++) h = (h * 31 + nome.charCodeAt(i)) >>> 0
  return `hsl(${HUES[h % HUES.length]} 60% 62%)`
}

export function maskPhone(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())
