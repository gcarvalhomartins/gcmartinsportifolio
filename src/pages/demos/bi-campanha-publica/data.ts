import { rand } from '@/shared/lib/seed'
import type { L10n } from '@/shared/i18n'

export const GOAL = 2000
export const HOURS = ['7h', '8h', '9h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h']
const WEIGHTS = [3, 6, 9, 11, 12, 10, 8, 9, 10, 7, 4]

export interface Region {
  id: string
  name: L10n
  short: L10n
  target: number
  sched: number
  done: number
  quit: number
  checkin: number
  wait: number
  dogs: number
  hours: number[]
}

/** Acréscimos acumulados pelo modo "Ao vivo" (por região). */
export interface Extra {
  sched: number
  done: number
  dogs: number
}

const DEFS: Array<{ id: string; name: L10n; short: L10n; target: number }> = [
  { id: 'north', name: { pt: 'Zona Norte', en: 'North Zone' }, short: { pt: 'Norte', en: 'North' }, target: 380 },
  { id: 'south', name: { pt: 'Zona Sul', en: 'South Zone' }, short: { pt: 'Sul', en: 'South' }, target: 360 },
  { id: 'east', name: { pt: 'Zona Leste', en: 'East Zone' }, short: { pt: 'Leste', en: 'East' }, target: 340 },
  { id: 'west', name: { pt: 'Zona Oeste', en: 'West Zone' }, short: { pt: 'Oeste', en: 'West' }, target: 300 },
  { id: 'center', name: { pt: 'Centro', en: 'Downtown' }, short: { pt: 'Centro', en: 'Downtown' }, target: 260 },
  { id: 'rural', name: { pt: 'Rural', en: 'Rural' }, short: { pt: 'Rural', en: 'Rural' }, target: 360 },
]

function build(): Region[] {
  const r = rand(2024)
  const wsum = WEIGHTS.reduce((a, b) => a + b, 0)
  return DEFS.map((d) => {
    const done = Math.round(d.target * r.float(0.62, 0.88))
    const quit = Math.round(done * r.float(0.08, 0.13))
    const checkin = Math.round(done * r.float(0.03, 0.06))
    const wait = Math.round(done * r.float(0.12, 0.2))
    const dogs = Math.round(done * r.float(0.58, 0.68))
    const hours = WEIGHTS.map((w) => Math.round((done * w * r.float(0.88, 1.12)) / wsum))
    return { ...d, done, quit, checkin, wait, dogs, sched: done + quit + checkin + wait, hours }
  })
}

export const REGIONS: Region[] = build()
export const EMPTY_EXTRA: Extra[] = REGIONS.map(() => ({ sched: 0, done: 0, dogs: 0 }))

export interface View {
  sched: number
  done: number
  quit: number
  checkin: number
  wait: number
  dogs: number
  cats: number
  target: number
  hours: number[]
}

/** Soma as regiões selecionadas (ou todas) já com os acréscimos do modo ao vivo. */
export function summarize(regionId: string, extra: Extra[]): View {
  const v: View = { sched: 0, done: 0, quit: 0, checkin: 0, wait: 0, dogs: 0, cats: 0, target: 0, hours: HOURS.map(() => 0) }
  REGIONS.forEach((r, i) => {
    if (regionId !== 'all' && r.id !== regionId) return
    const e = extra[i]
    const done = r.done + e.done
    const sched = r.sched + e.sched
    v.sched += sched
    v.done += done
    v.quit += r.quit
    v.checkin += r.checkin
    v.wait += Math.max(sched - done - r.quit - r.checkin, 0)
    v.dogs += r.dogs + e.dogs
    v.target += r.target
    r.hours.forEach((h, k) => (v.hours[k] += h))
  })
  v.cats = v.done - v.dogs
  return v
}

export interface Campaign {
  code: string
  name: L10n
  regionId: string
  target: number
  done: number
  period: string
}

/** Campanhas fictícias; a de cada região acompanha o realizado do painel. */
export function campaigns(extra: Extra[]): Campaign[] {
  const base: Campaign[] = REGIONS.map((r, i) => ({
    code: `CMP-0${i + 1}`,
    name: { pt: `Mutirão ${r.name.pt}`, en: `${r.name.en} drive` },
    regionId: r.id,
    target: r.target,
    done: r.done + extra[i].done,
    period: '08/11 – 23/11',
  }))
  const more: Campaign[] = [
    { code: 'CMP-07', name: { pt: 'Reforço de fim de semana', en: 'Weekend boost' }, regionId: 'center', target: 200, done: 138, period: '15/11 – 16/11' },
    { code: 'CMP-08', name: { pt: 'Unidade móvel', en: 'Mobile unit' }, regionId: 'rural', target: 150, done: 97, period: '10/11 – 22/11' },
  ]
  return [...base, ...more]
}

export interface FeedItem {
  id: number
  code: string
  initials: string
  species: 'dog' | 'cat'
  regionId: string
  time: string
}

const LETTERS = 'ABCDEFGHIJLMNOPRSTV'

export function makeEvent(seed: number, id: number, regionId: string, time: string): FeedItem {
  const r = rand(seed)
  const ini = () => LETTERS[r.int(0, LETTERS.length - 1)]
  return {
    id,
    code: `CK-${String(r.int(1000, 9999))}`,
    initials: `${ini()}.${ini()}.`,
    species: r.next() < 0.63 ? 'dog' : 'cat',
    regionId,
    time,
  }
}

export const SEED_FEED: FeedItem[] = [
  makeEvent(11, -5, 'south', '14:31:12'),
  makeEvent(12, -4, 'east', '14:31:20'),
  makeEvent(13, -3, 'north', '14:31:33'),
  makeEvent(14, -2, 'rural', '14:31:41'),
  makeEvent(15, -1, 'center', '14:31:52'),
].reverse()

export const SQL = `CREATE MATERIALIZED VIEW vw_bi_atendimentos AS
SELECT
  a.regiao,
  a.campanha_id,
  a.especie,
  a.status,
  date_trunc('hour', a.checkin_em)                       AS hora,
  COUNT(*)                                               AS total,
  COUNT(*) FILTER (WHERE a.status = 'termo_assinado')    AS atendidos,
  COUNT(*) FILTER (WHERE a.status = 'desistencia')       AS desistencias
FROM agendamentos a
GROUP BY 1, 2, 3, 4, 5;

CREATE UNIQUE INDEX ON vw_bi_atendimentos (regiao, campanha_id, especie, status, hora);
REFRESH MATERIALIZED VIEW CONCURRENTLY vw_bi_atendimentos;`

export const PY = `df = pd.read_sql("SELECT * FROM vw_bi_atendimentos", conn)  # psycopg2
fig = px.bar(df.groupby("regiao").atendidos.sum().reset_index(),
             x="regiao", y="atendidos")  # Plotly -> Dash`
