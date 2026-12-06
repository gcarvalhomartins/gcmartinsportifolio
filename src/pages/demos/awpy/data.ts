import { rand } from '@/shared/lib/seed'

export const GREEN = '#34D399'

export type MaterialId = 'pet' | 'papelao' | 'aluminio' | 'vidro' | 'oleo'

export interface Material {
  id: MaterialId
  name: { pt: string; en: string }
  /** preço fictício em centavos por kg */
  cents: number
  dot: string
}

export const MATERIALS: Material[] = [
  { id: 'pet', name: { pt: 'PET', en: 'PET' }, cents: 120, dot: '#60A5FA' },
  { id: 'papelao', name: { pt: 'Papelão', en: 'Cardboard' }, cents: 40, dot: '#FBBF24' },
  { id: 'aluminio', name: { pt: 'Alumínio', en: 'Aluminum' }, cents: 450, dot: '#CBD5E1' },
  { id: 'vidro', name: { pt: 'Vidro', en: 'Glass' }, cents: 30, dot: '#2DD4BF' },
  { id: 'oleo', name: { pt: 'Óleo de cozinha', en: 'Cooking oil' }, cents: 80, dot: '#FB923C' },
]

export interface Collection {
  id: number
  material: MaterialId
  grams: number
  cents: number
  /** dias atrás; 0 = agora */
  daysAgo: number
}

export interface Coupon {
  id: number
  partner: string
  title: { pt: string; en: string }
  cents: number
  hue: string
}

export const COUPONS: Coupon[] = [
  { id: 1, partner: 'Mercado Verde', title: { pt: 'R$ 10 de desconto nas compras', en: 'R$ 10 off your groceries' }, cents: 1000, hue: '#34D399' },
  { id: 2, partner: 'Café Local', title: { pt: 'Um café grátis', en: 'One free coffee' }, cents: 600, hue: '#FBBF24' },
  { id: 3, partner: 'Padaria Bom Dia', title: { pt: 'Pão + café da manhã', en: 'Bread + breakfast coffee' }, cents: 800, hue: '#FB923C' },
  { id: 4, partner: 'Bike Club', title: { pt: '1 h de aluguel de bicicleta', en: '1 h bike rental' }, cents: 1500, hue: '#60A5FA' },
  { id: 5, partner: 'Feira Orgânica', title: { pt: 'Cesta de orgânicos', en: 'Organic produce basket' }, cents: 4500, hue: '#A78BFA' },
]

export const priceOf = (id: MaterialId) => MATERIALS.find((m) => m.id === id)?.cents ?? 0
export const centsFor = (id: MaterialId, grams: number) => Math.round((grams * priceOf(id)) / 1000)

const seedItem = (id: number, material: MaterialId, grams: number, daysAgo: number): Collection => ({
  id,
  material,
  grams,
  cents: centsFor(material, grams),
  daysAgo,
})

export const INITIAL_COLLECTIONS: Collection[] = [
  seedItem(4, 'oleo', 4000, 1),
  seedItem(3, 'papelao', 12000, 3),
  seedItem(2, 'aluminio', 3000, 5),
  seedItem(1, 'pet', 6500, 8),
]

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
/** Código de cupom fictício, determinístico por número de resgate. */
export function couponCode(n: number) {
  const r = rand(7000 + n)
  return 'AWPY-' + Array.from({ length: 4 }, () => ALPHABET[Math.floor(r.next() * ALPHABET.length)]).join('')
}

export const fmtKg = (grams: number) =>
  (grams / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + ' kg'
export const brl = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
