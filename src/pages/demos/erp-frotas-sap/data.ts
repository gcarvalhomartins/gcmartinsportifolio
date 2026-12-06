import { rand } from '@/shared/lib/seed'

export type L = { pt: string; en: string }
export type Status = 'rented' | 'available' | 'maintenance'

export interface Vehicle {
  plate: string
  model: L
  client: string
  status: Status
  km: number
}

export const STATUS_META: Record<Status, { label: L; color: string }> = {
  rented: { label: { pt: 'Locado', en: 'Rented' }, color: '#7CB4FF' },
  available: { label: { pt: 'Disponível', en: 'Available' }, color: '#34D399' },
  maintenance: { label: { pt: 'Em manutenção', en: 'In maintenance' }, color: '#FBBF24' },
}

const MODELS: L[] = [
  { pt: 'Hatch compacto', en: 'Compact hatch' },
  { pt: 'Sedã executivo', en: 'Executive sedan' },
  { pt: 'Pickup média', en: 'Mid-size pickup' },
  { pt: 'Van de carga', en: 'Cargo van' },
  { pt: 'Caminhão leve', en: 'Light truck' },
  { pt: 'Utilitário', en: 'Utility vehicle' },
]
const CLIENTS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((c) => `Cliente ${c}`)
const LETTERS = [...'ABCDEFGHJKLMNPRSTUVWXYZ']

function makeVehicles(): Vehicle[] {
  const r = rand(2026)
  return Array.from({ length: 42 }, () => {
    const plate =
      r.pick(LETTERS) + r.pick(LETTERS) + r.pick(LETTERS) + r.int(0, 9) + r.pick(LETTERS) + r.int(0, 9) + r.int(0, 9)
    const p = r.next()
    const status: Status = p < 0.62 ? 'rented' : p < 0.86 ? 'available' : 'maintenance'
    return {
      plate,
      model: r.pick(MODELS),
      client: status === 'rented' ? r.pick(CLIENTS) : '—',
      status,
      km: r.int(4, 118) * 1000 + r.int(0, 9) * 100,
    }
  })
}

export const VEHICLES = makeVehicles()

export const MONTHS: L[] = [
  { pt: 'Jul', en: 'Jul' },
  { pt: 'Ago', en: 'Aug' },
  { pt: 'Set', en: 'Sep' },
  { pt: 'Out', en: 'Oct' },
  { pt: 'Nov', en: 'Nov' },
  { pt: 'Dez', en: 'Dec' },
]

function makeRevenue(): number[] {
  const r = rand(77)
  let v = 372_000
  return MONTHS.map(() => {
    v += r.int(-12, 38) * 1000
    return v
  })
}
export const REVENUE = makeRevenue()

export const SHEET_ITEMS: { code: string; desc: L; qty: number; unit: number }[] = [
  { code: 'LOC-UTL', desc: { pt: 'Locação mensal — Utilitário', en: 'Monthly rental — Utility vehicle' }, qty: 4, unit: 3150 },
  { code: 'LOC-CLG', desc: { pt: 'Locação mensal — Caminhão leve', en: 'Monthly rental — Light truck' }, qty: 2, unit: 5480 },
  { code: 'KM-EXC', desc: { pt: 'Km excedente', en: 'Excess km' }, qty: 1240, unit: 0.89 },
  { code: 'MNT-PRV', desc: { pt: 'Taxa de manutenção preventiva', en: 'Preventive maintenance fee' }, qty: 6, unit: 210 },
]
export const SHEET_TOTAL = SHEET_ITEMS.reduce((a, i) => a + i.qty * i.unit, 0)
