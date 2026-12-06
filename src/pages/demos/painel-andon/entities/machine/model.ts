import { rand } from '@/shared/lib/seed'
import type { L10n } from '@/shared/i18n'

/** Camada entities (FSD): modelo puro e determinístico (seed + turno + tick). */
export type Shift = 1 | 2 | 3
export type Status = 'running' | 'stopped' | 'setup' | 'maintenance'

export const MACHINE_COUNT = 14
/** Um tick = ~2 s reais = 1 min simulado. Um "epoch" de status dura 20 ticks. */
export const EPOCH = 20
const WINDOW = 40
export const OEE_TARGET = 88
export const ABS_TARGET = 2

export const STATUS_LABEL: Record<Status, L10n> = {
  running: { pt: 'Produzindo', en: 'Running' },
  stopped: { pt: 'Parada', en: 'Stopped' },
  setup: { pt: 'Setup', en: 'Setup' },
  maintenance: { pt: 'Manutenção', en: 'Maintenance' },
}

export const STATUS_COLOR: Record<Status, string> = {
  running: '#34D399',
  stopped: '#F87171',
  setup: '#22D3EE',
  maintenance: '#A78BFA',
}

const REASONS: Record<Exclude<Status, 'running'>, L10n[]> = {
  stopped: [
    { pt: 'Falta de matéria-prima', en: 'Raw material shortage' },
    { pt: 'Defeito de qualidade', en: 'Quality defect' },
    { pt: 'Aguardando operador', en: 'Waiting for operator' },
    { pt: 'Falha de sensor', en: 'Sensor fault' },
  ],
  setup: [
    { pt: 'Troca de molde', en: 'Mold change' },
    { pt: 'Ajuste de parâmetros', en: 'Parameter tuning' },
  ],
  maintenance: [
    { pt: 'Preventiva programada', en: 'Scheduled preventive' },
    { pt: 'Corretiva: bomba hidráulica', en: 'Corrective: hydraulic pump' },
    { pt: 'Corretiva: resistência', en: 'Corrective: heater band' },
  ],
}

export interface Machine {
  index: number
  id: string
  status: Status
  oee: number
  pieces: number
  cycle: number
  mold: string
  reason: L10n | null
  /** Minutos simulados desde o início da parada atual. */
  stopMinutes: number
}

function params(shift: Shift, i: number) {
  const r = rand(shift * 500 + i * 13 + 3)
  const cycle = r.float(18, 46)
  const cavities = r.int(1, 4)
  return {
    base: r.float(84, 97),
    cycle,
    perTick: (60 / cycle) * cavities,
    phase: r.float(0, 6.28),
    mold: `M-${r.int(10, 99)}`,
  }
}

function statusAt(shift: Shift, i: number, epoch: number): Status {
  const x = rand(shift * 10007 + i * 131 + epoch * 7919 + 17).next()
  if (x < 0.74) return 'running'
  if (x < 0.84) return 'stopped'
  if (x < 0.92) return 'setup'
  return 'maintenance'
}

const WEIGHT: Record<Status, number> = { running: 0, stopped: 1, setup: 0.6, maintenance: 1 }

function lossShare(shift: Shift, i: number, tick: number): number {
  let s = 0
  for (let k = 0; k < WINDOW; k++) {
    const t = tick - k
    if (t < 0) break
    s += WEIGHT[statusAt(shift, i, Math.floor(t / EPOCH))]
  }
  return s / WINDOW
}

function oeeAt(shift: Shift, i: number, tick: number): number {
  const p = params(shift, i)
  const wave = 2.2 * Math.sin(tick * 0.35 + p.phase) + 1.2 * Math.sin(tick * 0.9 + p.phase * 2)
  const v = p.base + wave - 22 * lossShare(shift, i, tick)
  return Math.min(99, Math.max(35, v))
}

export function machineAt(shift: Shift, i: number, tick: number): Machine {
  const p = params(shift, i)
  const epoch = Math.floor(tick / EPOCH)
  const status = statusAt(shift, i, epoch)
  let pieces = p.perTick * 180 * 0.88
  for (let e = 0; e < epoch; e++) if (statusAt(shift, i, e) === 'running') pieces += p.perTick * EPOCH
  if (status === 'running') pieces += p.perTick * (tick % EPOCH)

  let reason: L10n | null = null
  let stopMinutes = 0
  if (status !== 'running') {
    const r = rand(shift * 977 + i * 31 + epoch * 53 + 5)
    reason = r.pick(REASONS[status])
    stopMinutes = r.int(2, 18) + (tick % EPOCH)
  }
  return {
    index: i,
    id: `INJ-${String(i + 1).padStart(2, '0')}`,
    status,
    oee: oeeAt(shift, i, tick),
    pieces: Math.floor(pieces),
    cycle: p.cycle + 0.4 * Math.sin(tick * 0.5 + p.phase),
    mold: p.mold,
    reason,
    stopMinutes,
  }
}

export function fleetAt(shift: Shift, tick: number): Machine[] {
  return Array.from({ length: MACHINE_COUNT }, (_, i) => machineAt(shift, i, tick))
}

export function oeeHistory(shift: Shift, i: number, tick: number, n = 30): number[] {
  return Array.from({ length: n }, (_, k) => oeeAt(shift, i, Math.max(tick - (n - 1 - k), 0)))
}

const ABS_BASE: Record<Shift, number> = { 1: 1.4, 2: 2.3, 3: 1.7 }

export interface Kpis {
  oee: number
  oer: number
  absenteeism: number
  activeStops: number
}

export function kpisAt(fleet: Machine[], shift: Shift, tick: number): Kpis {
  const oee = fleet.reduce((a, m) => a + m.oee, 0) / fleet.length
  const absenteeism = ABS_BASE[shift] + 0.15 * Math.sin(tick * 0.07)
  return {
    oee,
    oer: oee * (1 - absenteeism / 100),
    absenteeism,
    activeStops: fleet.filter((m) => m.status === 'stopped' || m.status === 'maintenance').length,
  }
}
