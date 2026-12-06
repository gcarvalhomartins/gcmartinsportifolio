import { rand } from '@/shared/lib/seed'

export const TICK_MS = 250
/** Capacidade de cada worker: ~6 notas/s (≈160 ms por chamada à API fiscal). */
export const PER_WORKER_PER_TICK = 1.5
export const REJECT_RATE = 0.03
const BACKOFF_TICKS = 8 // 2 s
const HIST = 80
const WIN = 8 // janela de vazão: 2 s

export interface LogEntry {
  id: number
  time: string
  kind: 'NF-e' | 'NFS-e'
  key: string
  ok: boolean
}

export interface Sim {
  tick: number
  queue: number
  enqueued: number
  issued: number
  rejected: number
  retries: number[]
  accArr: number
  accWork: number
  hist: number[]
  win: number[]
  busy: number
  log: LogEntry[]
}

export const initialSim = (): Sim => ({
  tick: 0,
  queue: 0,
  enqueued: 0,
  issued: 0,
  rejected: 0,
  retries: [],
  accArr: 0,
  accWork: 0,
  hist: [0, 0],
  win: [],
  busy: 0,
  log: [],
})

const pad = (n: number) => String(n).padStart(2, '0')
function clock(tick: number) {
  const s = Math.floor(tick / 4)
  return `${pad(14 + Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`
}

/** Um passo da simulação (função pura: o PRNG é derivado do tick). */
export function step(s: Sim, rate: number, workers: number): Sim {
  const r = rand(s.tick * 9973 + 13)
  const tick = s.tick + 1

  const accArr = s.accArr + rate * (TICK_MS / 1000) * (0.85 + r.next() * 0.3)
  const arrivals = Math.floor(accArr)

  const back = s.retries.filter((d) => d <= tick).length
  const retries = s.retries.filter((d) => d > tick)

  let queue = s.queue + arrivals + back

  const cap = s.accWork + workers * PER_WORKER_PER_TICK
  const can = Math.floor(cap)
  const processed = Math.min(queue, can)
  const accWork = processed < can ? cap - can : cap - processed

  let ok = 0
  let rej = 0
  const entries: LogEntry[] = []
  for (let i = 0; i < processed; i++) {
    const bad = r.next() < REJECT_RATE
    if (bad) {
      rej++
      retries.push(tick + BACKOFF_TICKS)
    } else {
      ok++
    }
    if (entries.length < 2 || bad) {
      const id = tick * 100 + i
      const k = rand(id)
      entries.push({
        id,
        time: clock(tick),
        kind: k.next() < 0.7 ? 'NF-e' : 'NFS-e',
        key: `${k.int(1000, 9999)}${k.int(1000, 9999)}…${k.int(1000, 9999)}`,
        ok: !bad,
      })
    }
  }
  queue -= processed

  const win = [...s.win, ok].slice(-WIN)
  return {
    tick,
    queue,
    enqueued: s.enqueued + arrivals,
    issued: s.issued + ok,
    rejected: s.rejected + rej,
    retries,
    accArr: accArr - arrivals,
    accWork,
    hist: [...s.hist, queue].slice(-HIST),
    win,
    busy: processed > 0 ? Math.min(workers, Math.max(1, Math.round(processed / PER_WORKER_PER_TICK))) : 0,
    log: [...entries.reverse(), ...s.log].slice(0, 14),
  }
}

export const throughput = (s: Sim) => s.win.reduce((a, b) => a + b, 0) / ((s.win.length || 1) * (TICK_MS / 1000))
