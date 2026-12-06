import { rand } from '@/shared/lib/seed'
import type { L10n } from '@/shared/i18n'

/* ---------- Atributos ---------- */
export type AttrKey = 'stamina' | 'strength' | 'agility' | 'dexterity'
export type Attrs = Record<AttrKey, number>

export const ATTRS: { key: AttrKey; label: L10n; color: string }[] = [
  { key: 'stamina', label: { pt: 'Stamina', en: 'Stamina' }, color: '#8B5CF6' },
  { key: 'strength', label: { pt: 'Força', en: 'Strength' }, color: '#C4B5FD' },
  { key: 'agility', label: { pt: 'Agilidade', en: 'Agility' }, color: '#F0ABFC' },
  { key: 'dexterity', label: { pt: 'Destreza', en: 'Dexterity' }, color: '#6D8DFF' },
]

/** XP inicial (85, ainda no rank E): 1 ou 2 treinos já provocam um rank-up. */
export const INITIAL_ATTRS: Attrs = { stamina: 30, strength: 22, agility: 19, dexterity: 14 }

export const sumAttrs = (a: Attrs) => a.stamina + a.strength + a.agility + a.dexterity

/* ---------- Ranks ---------- */
export interface RankDef {
  id: string
  min: number
  title: L10n
}

export const RANKS: RankDef[] = [
  { id: 'E', min: 0, title: { pt: 'Aspirante', en: 'Aspirant' } },
  { id: 'D', min: 100, title: { pt: 'Praticante', en: 'Practitioner' } },
  { id: 'C', min: 300, title: { pt: 'Atleta de Ferro', en: 'Iron Athlete' } },
  { id: 'B', min: 600, title: { pt: 'Veterano da Arena', en: 'Arena Veteran' } },
  { id: 'A', min: 1200, title: { pt: 'Mestre da Disciplina', en: 'Discipline Master' } },
  { id: 'S', min: 2500, title: { pt: 'Ícone do Esporte', en: 'Sports Icon' } },
  { id: 'SS', min: 5000, title: { pt: 'Soberano Solo', en: 'Solo Sovereign' } },
]

export function rankIndex(xp: number): number {
  let idx = 0
  RANKS.forEach((r, i) => {
    if (xp >= r.min) idx = i
  })
  return idx
}

/* ---------- Esportes ---------- */
export type SportId = 'run' | 'swim' | 'gym' | 'bike' | 'basket' | 'soccer' | 'yoga' | 'box' | 'crossfit' | 'other'

export interface SportDef {
  id: SportId
  label: L10n
  /** Multiplicadores em décimos (15 = x1.5), para o floor ser exato. */
  mult: Attrs
}

export const SPORTS: SportDef[] = [
  { id: 'run', label: { pt: 'Corrida', en: 'Running' }, mult: { stamina: 15, strength: 4, agility: 8, dexterity: 2 } },
  { id: 'swim', label: { pt: 'Natação', en: 'Swimming' }, mult: { stamina: 13, strength: 8, agility: 5, dexterity: 6 } },
  { id: 'gym', label: { pt: 'Musculação', en: 'Weight training' }, mult: { stamina: 4, strength: 16, agility: 2, dexterity: 5 } },
  { id: 'bike', label: { pt: 'Ciclismo', en: 'Cycling' }, mult: { stamina: 14, strength: 7, agility: 5, dexterity: 2 } },
  { id: 'basket', label: { pt: 'Basquete', en: 'Basketball' }, mult: { stamina: 8, strength: 4, agility: 10, dexterity: 9 } },
  { id: 'soccer', label: { pt: 'Futebol', en: 'Football' }, mult: { stamina: 10, strength: 5, agility: 10, dexterity: 8 } },
  { id: 'yoga', label: { pt: 'Yoga', en: 'Yoga' }, mult: { stamina: 4, strength: 4, agility: 6, dexterity: 12 } },
  { id: 'box', label: { pt: 'Boxe', en: 'Boxing' }, mult: { stamina: 9, strength: 9, agility: 10, dexterity: 10 } },
  { id: 'crossfit', label: { pt: 'Crossfit', en: 'CrossFit' }, mult: { stamina: 11, strength: 13, agility: 8, dexterity: 6 } },
  { id: 'other', label: { pt: 'Outro', en: 'Other' }, mult: { stamina: 5, strength: 5, agility: 5, dexterity: 5 } },
]

export const sportOf = (id: SportId): SportDef => SPORTS.find((s) => s.id === id) ?? SPORTS[SPORTS.length - 1]

/** baseXP = floor(min / 10); cada atributo = floor(baseXP x multiplicador). */
export function gains(sport: SportId, minutes: number): Attrs {
  const base = Math.floor(minutes / 10)
  const m = sportOf(sport).mult
  const g = (k: AttrKey) => Math.floor((base * m[k]) / 10)
  return { stamina: g('stamina'), strength: g('strength'), agility: g('agility'), dexterity: g('dexterity') }
}

export const kcalOf = (minutes: number) => minutes * 7

/* ---------- Treinos ---------- */
export interface Workout {
  id: number
  sport: SportId
  minutes: number
  km?: number
  notes: string
  /** 0 = hoje */
  daysAgo: number
}

export const xpOfWorkout = (w: Workout) => sumAttrs(gains(w.sport, w.minutes))

export const SEED_WORKOUTS: Workout[] = [
  { id: 1, sport: 'run', minutes: 40, km: 6.2, notes: '', daysAgo: 1 },
  { id: 2, sport: 'gym', minutes: 50, notes: '', daysAgo: 2 },
  { id: 3, sport: 'yoga', minutes: 30, notes: '', daysAgo: 3 },
  { id: 4, sport: 'box', minutes: 45, notes: '', daysAgo: 5 },
  { id: 5, sport: 'swim', minutes: 40, km: 1.5, notes: '', daysAgo: 6 },
  { id: 6, sport: 'run', minutes: 35, km: 5.1, notes: '', daysAgo: 8 },
  { id: 7, sport: 'bike', minutes: 60, km: 22, notes: '', daysAgo: 9 },
  { id: 8, sport: 'gym', minutes: 45, notes: '', daysAgo: 11 },
]

const BEST_STREAK_BASELINE = 6

export function streaks(ws: Workout[]): { current: number; best: number } {
  const days = new Set(ws.map((w) => w.daysAgo))
  let start = days.has(0) ? 0 : days.has(1) ? 1 : -1
  let current = 0
  if (start >= 0) {
    while (days.has(start)) {
      current++
      start++
    }
  }
  const sorted = [...days].sort((a, b) => a - b)
  let best = 0
  let run = 0
  let prev = -2
  for (const d of sorted) {
    run = d === prev + 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return { current, best: Math.max(best, BEST_STREAK_BASELINE) }
}

export function weekStats(ws: Workout[]) {
  const wk = ws.filter((w) => w.daysAgo < 7)
  const minutes = wk.reduce((a, w) => a + w.minutes, 0)
  return { count: wk.length, minutes, kcal: kcalOf(minutes) }
}

export const DAY_NAMES: L10n[] = [
  { pt: 'Dom', en: 'Sun' },
  { pt: 'Seg', en: 'Mon' },
  { pt: 'Ter', en: 'Tue' },
  { pt: 'Qua', en: 'Wed' },
  { pt: 'Qui', en: 'Thu' },
  { pt: 'Sex', en: 'Fri' },
  { pt: 'Sáb', en: 'Sat' },
]

/** Minutos por dia nos últimos 7 dias (do mais antigo para hoje). */
export function minutesByDay(ws: Workout[], todayDow: number) {
  return [6, 5, 4, 3, 2, 1, 0].map((d) => ({
    dow: (todayDow - d + 7) % 7,
    minutes: ws.filter((w) => w.daysAgo === d).reduce((a, w) => a + w.minutes, 0),
  }))
}

/* ---------- Squads ---------- */
export type Period = 'week' | 'month' | 'year'
export type Criterion = 'consistency' | 'hardwork'
export const PERIOD_DAYS: Record<Period, number> = { week: 7, month: 30, year: 365 }

const SQUAD_DEFS = [
  { id: 'iron', name: 'Iron Legion', members: 7 },
  { id: 'night', name: 'Night Runners', members: 12 },
  { id: 'pulse', name: 'Pulse Club', members: 9 },
  { id: 'alpha', name: 'Alpha Pack', members: 14 },
  { id: 'zen', name: 'Zen Warriors', members: 8 },
]

export const USER_SQUAD_ID = 'iron'

export interface SquadRow {
  id: string
  name: string
  members: number
  consistency: number
  /** minutos totais do squad no período */
  hardwork: number
}

export function squadRows(period: Period): SquadRow[] {
  const days = PERIOD_DAYS[period]
  return SQUAD_DEFS.map((s, i) => {
    const r = rand(300 + i * 17 + days)
    const rate = r.float(0.42, 0.9)
    const avg = r.int(30, 55)
    return {
      id: s.id,
      name: s.name,
      members: s.members,
      consistency: Math.round(rate * 100),
      hardwork: Math.round(s.members * rate * days * avg),
    }
  })
}

export const USER_SQUAD_MEMBERS = ['Lia M.', 'Caio R.', 'Duda S.', 'Nando P.', 'Bia T.', 'Theo K.']

export interface MemberRow {
  name: string
  you: boolean
  consistency: number
  minutes: number
}

export function userPeriodStats(ws: Workout[], period: Period) {
  const days = PERIOD_DAYS[period]
  const inWin = ws.filter((w) => w.daysAgo < days)
  const active = new Set(inWin.map((w) => w.daysAgo)).size
  // Histórico fictício anterior à janela dos treinos de exemplo.
  const base = { week: { d: 0, m: 0 }, month: { d: 9, m: 380 }, year: { d: 96, m: 4300 } }[period]
  return {
    consistency: Math.round(((active + base.d) / days) * 100),
    minutes: inWin.reduce((a, w) => a + w.minutes, 0) + base.m,
  }
}

export function memberRows(ws: Workout[], period: Period, youLabel: string): MemberRow[] {
  const days = PERIOD_DAYS[period]
  const others = USER_SQUAD_MEMBERS.map((name, i) => {
    const r = rand(900 + i * 31 + days)
    const rate = r.float(0.35, 0.92)
    return { name, you: false, consistency: Math.round(rate * 100), minutes: Math.round(rate * days * r.int(28, 60)) }
  })
  return [...others, { name: youLabel, you: true, ...userPeriodStats(ws, period) }]
}

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
export const INVITE_CODE = (() => {
  const r = rand(2026)
  return Array.from({ length: 6 }, () => LETTERS[r.int(0, LETTERS.length - 1)]).join('')
})()

export const initials = (name: string) =>
  name
    .replace('.', '')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
