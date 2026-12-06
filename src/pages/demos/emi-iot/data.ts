import { rand } from '@/shared/lib/seed'

export interface Reading {
  id: number
  ts: number
  temp: number
  hum: number
}

/** Valores da coluna `comands.status` (mais "idle" = nenhum comando ativo). */
export type IrrStatus = 'idle' | 'pendente' | 'executando' | 'concluído'

export const ALERT_TEMP = 30
export const BLUE = '#4285F4'
export const TEMP_COLOR = '#FB923C'
export const ALERT_COLOR = '#F87171'

const STEP = 30 * 60 * 1000

/** 7 dias de leituras a cada 30 min: senoide diária + ruído (determinístico). */
export function buildReadings(now: number): Reading[] {
  const end = Math.floor(now / STEP) * STEP
  const d = new Date(end)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - 6)
  const start = d.getTime()
  const noise = rand(42)
  const shifts = Array.from({ length: 8 }, (_, i) => rand(100 + i).float(-1.8, 1.8))
  const out: Reading[] = []
  let id = 1
  for (let ts = start; ts <= end; ts += STEP) {
    const dt = new Date(ts)
    const h = dt.getHours() + dt.getMinutes() / 60
    const wave = Math.sin((2 * Math.PI * (h - 9)) / 24)
    const shift = shifts[Math.min(Math.floor((ts - start) / 86400000), 7)]
    const temp = 24 + shift + 6.8 * wave + noise.float(-0.8, 0.8)
    const hum = 62 - 17 * wave - shift * 2 + noise.float(-2, 2)
    out.push({
      id: id++,
      ts,
      temp: Math.round(temp * 10) / 10,
      hum: Math.round(Math.min(95, Math.max(25, hum)) * 10) / 10,
    })
  }
  return out
}

export const dayKey = (ts: number) => new Date(ts).toLocaleDateString('pt-BR')
export const fmtDay = (ts: number) => new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
export const fmtHM = (ts: number) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
export const fmt1 = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
