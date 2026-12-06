import { rand } from '@/shared/lib/seed'
import type { L10n } from '@/shared/i18n'

/* ---------- CPF / CNPJ: máscara, validação e geração (números inventados) ---------- */

export const onlyDigits = (s: string) => s.replace(/\D/g, '')

export function maskCpf(v: string): string {
  const d = onlyDigits(v).slice(0, 11)
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2')
}

export function maskCnpj(v: string): string {
  const d = onlyDigits(v).slice(0, 14)
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

/** Dígito verificador do CPF: soma ponderada (pesos decrescentes), (soma*10) mod 11, 10 vira 0. */
function cpfDv(digits: number[]): number {
  const len = digits.length
  let sum = 0
  for (let i = 0; i < len; i++) sum += digits[i] * (len + 1 - i)
  const r = (sum * 10) % 11
  return r === 10 ? 0 : r
}

export function isValidCpf(value: string): boolean {
  const d = onlyDigits(value)
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false
  const n = d.split('').map(Number)
  return cpfDv(n.slice(0, 9)) === n[9] && cpfDv(n.slice(0, 10)) === n[10]
}

/** Dígito verificador do CNPJ: pesos 5..2,9..2 (1º) e 6..2,9..2 (2º); mod 11 < 2 vira 0. */
function cnpjDv(digits: number[]): number {
  const w = digits.length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
  let sum = 0
  for (let i = 0; i < digits.length; i++) sum += digits[i] * w[i]
  const r = sum % 11
  return r < 2 ? 0 : 11 - r
}

export function isValidCnpj(value: string): boolean {
  const d = onlyDigits(value)
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false
  const n = d.split('').map(Number)
  return cnpjDv(n.slice(0, 12)) === n[12] && cnpjDv(n.slice(0, 13)) === n[13]
}

export function cpfFromBase(base9: string): string {
  const n = base9.split('').map(Number)
  const d1 = cpfDv(n)
  const d2 = cpfDv([...n, d1])
  return `${base9}${d1}${d2}`
}

export function cnpjFromBase(base8: string): string {
  const n = [...base8.split('').map(Number), 0, 0, 0, 1]
  const d1 = cnpjDv(n)
  const d2 = cnpjDv([...n, d1])
  return `${base8}0001${d1}${d2}`
}

export function generateCpf(seed: number): string {
  const r = rand(seed)
  for (;;) {
    let base = ''
    for (let i = 0; i < 9; i++) base += String(r.int(0, 9))
    const cpf = cpfFromBase(base)
    if (isValidCpf(cpf)) return cpf
  }
}

export function generateCnpj(seed: number): string {
  const r = rand(seed)
  for (;;) {
    let base = ''
    for (let i = 0; i < 8; i++) base += String(r.int(0, 9))
    const cnpj = cnpjFromBase(base)
    if (isValidCnpj(cnpj)) return cnpj
  }
}

/** Idade completa em anos para uma data 'yyyy-mm-dd' (NaN se inválida). */
export function ageFrom(iso: string, today = new Date()): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return NaN
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  let age = today.getFullYear() - y
  if (today.getMonth() + 1 < mo || (today.getMonth() + 1 === mo && today.getDate() < d)) age--
  return age
}

/* ---------- modelo ---------- */

export type TxType = 'deposito' | 'pagamento' | 'transferencia'
export type AccountKind = 'PF' | 'PJ'

export interface Tx {
  id: number
  date: string // yyyy-mm-dd
  tipo: TxType
  desc: L10n
  /** em centavos; positivo = entrada, negativo = saída */
  cents: number
}

export interface Conta {
  id: string
  tipo: AccountKind
  nome: string
  doc: string // só dígitos
  nascimento?: string
  agencia: string
  numero: string
}

export interface Ledger {
  opening: number // centavos
  txs: Tx[]
}

const L = (pt: string, en: string): L10n => ({ pt, en })

const POOLS: Record<AccountKind, Record<TxType, L10n[]>> = {
  PF: {
    deposito: [L('Depósito em dinheiro', 'Cash deposit'), L('Crédito de salário', 'Salary credit'), L('Rendimento mensal', 'Monthly yield')],
    pagamento: [
      L('Conta de energia', 'Electricity bill'),
      L('Internet residencial', 'Home internet'),
      L('Mercado do bairro', 'Local grocery'),
      L('Assinatura de streaming', 'Streaming subscription'),
      L('Farmácia', 'Pharmacy'),
      L('Aluguel', 'Rent'),
    ],
    transferencia: [L('Transferência enviada', 'Transfer sent'), L('Transferência recebida', 'Transfer received')],
  },
  PJ: {
    deposito: [L('Crédito de recebível', 'Receivable credit'), L('Depósito em dinheiro', 'Cash deposit'), L('Venda no balcão', 'Counter sale')],
    pagamento: [
      L('Fornecedor de embalagens', 'Packaging supplier'),
      L('Guia de impostos', 'Tax payment'),
      L('Folha de pagamento', 'Payroll'),
      L('Conta de energia', 'Electricity bill'),
      L('Serviço de contabilidade', 'Accounting service'),
    ],
    transferencia: [L('Transferência enviada', 'Transfer sent'), L('Transferência recebida', 'Transfer received')],
  },
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** ~40 transações determinísticas nos últimos ~6 meses (âncora fixa). */
export function buildLedger(kind: AccountKind, seed: number, idStart: number): Ledger {
  const r = rand(seed)
  const anchor = new Date(2026, 11, 3)
  const scale = kind === 'PF' ? 1 : 4
  const raw: Omit<Tx, 'id'>[] = []
  for (let i = 0; i < 40; i++) {
    const day = Math.floor((i / 40) * 182) + r.int(0, 3)
    const d = new Date(anchor)
    d.setDate(anchor.getDate() - (182 - day))
    const roll = r.next()
    const tipo: TxType = roll < 0.28 ? 'deposito' : roll < 0.78 ? 'pagamento' : 'transferencia'
    const desc = r.pick(POOLS[kind][tipo])
    const incoming = tipo === 'deposito' || (tipo === 'transferencia' && desc.pt.includes('recebida'))
    const value = (tipo === 'deposito' ? r.int(300, 2400) : tipo === 'pagamento' ? r.int(35, 900) : r.int(80, 1200)) * scale
    raw.push({ date: iso(d), tipo, desc, cents: (incoming ? 1 : -1) * (value * 100 + r.int(0, 99)) })
  }
  raw.sort((a, b) => a.date.localeCompare(b.date))
  let run = 0
  let min = 0
  for (const x of raw) {
    run += x.cents
    min = Math.min(min, run)
  }
  const opening = -min + (kind === 'PF' ? 120000 : 480000)
  return { opening, txs: raw.map((x, i) => ({ ...x, id: idStart + i })) }
}

export const balanceOf = (l: Ledger) => l.txs.reduce((a, x) => a + x.cents, l.opening)

export const seedContas = (): Conta[] => [
  { id: 'c-pf', tipo: 'PF', nome: 'Helena Duarte Matos', doc: cpfFromBase('391840276'), nascimento: '1991-04-17', agencia: '0001', numero: '48213-7' },
  { id: 'c-pj', tipo: 'PJ', nome: 'Ateliê Maré Alta Ltda', doc: cnpjFromBase('41760285'), agencia: '0001', numero: '77095-2' },
]

export const seedLedgers = (): Record<string, Ledger> => ({
  'c-pf': buildLedger('PF', 20261, 1),
  'c-pj': buildLedger('PJ', 20262, 101),
})

/* ---------- dinheiro ---------- */

/** "1.234,56" ou "1234.56" -> centavos (NaN se inválido). */
export function parseMoney(s: string): number {
  const t = s.trim().replace(/\s|R\$/g, '')
  if (!t) return NaN
  const norm = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t
  if (!/^\d+(\.\d{1,2})?$/.test(norm)) return NaN
  return Math.round(Number(norm) * 100)
}

export const fmtCents = (c: number) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const monthKey = (date: string) => date.slice(0, 7)
