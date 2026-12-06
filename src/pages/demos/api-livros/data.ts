import { rand } from '@/shared/lib/seed'
import type { L10n } from '@/shared/i18n'

export interface Livro {
  id: number
  titulo: string
  autor: string
  isbn: string
  anoPublicacao: number
}

/** Corpo enviado pelo formulário (campos como digitados). */
export interface LivroForm {
  titulo: string
  autor: string
  isbn: string
  ano: string
}

export interface Db {
  seq: number
  items: Livro[]
}

export type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'
export type Field = 'titulo' | 'autor' | 'isbn' | 'anoPublicacao'
export type ErrCode = 'required' | 'isbn' | 'year' | 'dup'

export interface FieldError {
  campo: Field
  code: ErrCode
}

export interface ApiCall {
  method: Method
  path: string
  reqBody: unknown
  status: number
  resBody: unknown
  ms: number
}

export interface Result {
  db: Db
  call: ApiCall
  errors: FieldError[]
}

type T = (text: L10n) => string

export const STORAGE_KEY = 'gm-demo-livros'
export const MIN_YEAR = 1500
export const maxYear = () => new Date().getFullYear()

/* ---------- seed ---------- */

/** Gera um ISBN-13 fictício com dígito verificador (prefixo 978-999 inventado). */
function fakeIsbn(n: number): string {
  const base = `978999${String(10000 + n * 137).padStart(6, '0')}`
  let sum = 0
  for (let i = 0; i < 12; i++) sum += Number(base[i]) * (i % 2 === 0 ? 1 : 3)
  return base + String((10 - (sum % 10)) % 10)
}

const SEED: ReadonlyArray<readonly [string, string, number]> = [
  ['Dom Casmurro', 'Machado de Assis', 1899],
  ['Memórias Póstumas de Brás Cubas', 'Machado de Assis', 1881],
  ['Quincas Borba', 'Machado de Assis', 1891],
  ['A Hora da Estrela', 'Clarice Lispector', 1977],
  ['Perto do Coração Selvagem', 'Clarice Lispector', 1943],
  ['Grande Sertão: Veredas', 'Guimarães Rosa', 1956],
  ['Sagarana', 'Guimarães Rosa', 1946],
  ['Vidas Secas', 'Graciliano Ramos', 1938],
  ['O Cortiço', 'Aluísio Azevedo', 1890],
  ['Capitães da Areia', 'Jorge Amado', 1937],
  ['Macunaíma', 'Mário de Andrade', 1928],
  ['O Guarani', 'José de Alencar', 1857],
]

export function seedDb(): Db {
  return {
    seq: SEED.length + 1,
    items: SEED.map(([titulo, autor, anoPublicacao], i) => ({
      id: i + 1,
      titulo,
      autor,
      isbn: fakeIsbn(i + 1),
      anoPublicacao,
    })),
  }
}

/* ---------- persistência (localStorage pode estar indisponível) ---------- */

function isLivro(v: unknown): v is Livro {
  if (typeof v !== 'object' || v === null) return false
  const o = v as Record<string, unknown>
  return (
    typeof o.id === 'number' &&
    typeof o.titulo === 'string' &&
    typeof o.autor === 'string' &&
    typeof o.isbn === 'string' &&
    typeof o.anoPublicacao === 'number'
  )
}

function isDb(v: unknown): v is Db {
  if (typeof v !== 'object' || v === null) return false
  const o = v as Record<string, unknown>
  return typeof o.seq === 'number' && Array.isArray(o.items) && o.items.every(isLivro)
}

export function loadDb(): Db {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (isDb(parsed)) return parsed
    }
  } catch {
    /* localStorage indisponível ou JSON inválido: cai no seed */
  }
  return seedDb()
}

export function saveDb(db: Db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    /* sem persistência: a demo segue em memória */
  }
}

/* ---------- API mockada ---------- */

let counter = 0
const latency = () => rand(++counter * 7919).int(8, 63)

export function validate(f: LivroForm): FieldError[] {
  const errors: FieldError[] = []
  if (!f.titulo.trim()) errors.push({ campo: 'titulo', code: 'required' })
  if (!f.autor.trim()) errors.push({ campo: 'autor', code: 'required' })
  if (!/^\d{13}$/.test(f.isbn)) errors.push({ campo: 'isbn', code: 'isbn' })
  const ano = Number(f.ano)
  if (f.ano.trim() === '' || !Number.isInteger(ano) || ano < MIN_YEAR || ano > maxYear()) {
    errors.push({ campo: 'anoPublicacao', code: 'year' })
  }
  return errors
}

export function errorMessage(code: ErrCode, t: T): string {
  switch (code) {
    case 'required':
      return t({ pt: 'Campo obrigatório', en: 'Required field' })
    case 'isbn':
      return t({ pt: 'ISBN deve ter 13 dígitos', en: 'ISBN must have 13 digits' })
    case 'year':
      return t({ pt: `Ano entre ${MIN_YEAR} e ${maxYear()}`, en: `Year between ${MIN_YEAR} and ${maxYear()}` })
    case 'dup':
      return t({ pt: 'ISBN já cadastrado', en: 'ISBN already registered' })
  }
}

function toBody(f: LivroForm) {
  return {
    titulo: f.titulo.trim(),
    autor: f.autor.trim(),
    isbn: f.isbn,
    anoPublicacao: f.ano.trim() === '' ? null : Number(f.ano),
  }
}

function badRequest(method: Method, path: string, f: LivroForm, errors: FieldError[], t: T): Result | null {
  if (errors.length === 0) return null
  return {
    db: { seq: 0, items: [] },
    errors,
    call: {
      method,
      path,
      reqBody: toBody(f),
      status: 400,
      ms: latency(),
      resBody: {
        status: 400,
        erro: 'Bad Request',
        erros: errors.map((e) => ({ campo: e.campo, mensagem: errorMessage(e.code, t) })),
      },
    },
  }
}

function conflict(method: Method, path: string, f: LivroForm, t: T): Result {
  return {
    db: { seq: 0, items: [] },
    errors: [{ campo: 'isbn', code: 'dup' }],
    call: {
      method,
      path,
      reqBody: toBody(f),
      status: 409,
      ms: latency(),
      resBody: { status: 409, erro: 'Conflict', mensagem: errorMessage('dup', t) },
    },
  }
}

export function filterLivros(items: Livro[], busca: string): Livro[] {
  const q = busca.trim().toLowerCase()
  if (!q) return items
  return items.filter((l) => l.titulo.toLowerCase().includes(q) || l.autor.toLowerCase().includes(q))
}

export function apiList(db: Db, busca: string): ApiCall {
  const q = busca.trim()
  return {
    method: 'GET',
    path: q ? `/livros?busca=${encodeURIComponent(q)}` : '/livros',
    reqBody: null,
    status: 200,
    ms: latency(),
    resBody: filterLivros(db.items, busca),
  }
}

export function apiCreate(db: Db, f: LivroForm, t: T): Result {
  const bad = badRequest('POST', '/livros', f, validate(f), t)
  if (bad) return bad
  if (db.items.some((l) => l.isbn === f.isbn)) return conflict('POST', '/livros', f, t)
  const created: Livro = { id: db.seq, ...toBody(f), anoPublicacao: Number(f.ano) }
  return {
    errors: [],
    db: { seq: db.seq + 1, items: [...db.items, created] },
    call: { method: 'POST', path: '/livros', reqBody: toBody(f), status: 201, ms: latency(), resBody: created },
  }
}

export function apiUpdate(db: Db, id: number, f: LivroForm, t: T): Result {
  const path = `/livros/${id}`
  const bad = badRequest('PUT', path, f, validate(f), t)
  if (bad) return bad
  if (db.items.some((l) => l.isbn === f.isbn && l.id !== id)) return conflict('PUT', path, f, t)
  const updated: Livro = { id, ...toBody(f), anoPublicacao: Number(f.ano) }
  return {
    errors: [],
    db: { seq: db.seq, items: db.items.map((l) => (l.id === id ? updated : l)) },
    call: { method: 'PUT', path, reqBody: toBody(f), status: 200, ms: latency(), resBody: updated },
  }
}

export function apiDelete(db: Db, id: number): Result {
  return {
    errors: [],
    db: { seq: db.seq, items: db.items.filter((l) => l.id !== id) },
    call: { method: 'DELETE', path: `/livros/${id}`, reqBody: null, status: 204, ms: latency(), resBody: null },
  }
}

export const SQL_V1 = `-- V1__Initial_Setup.sql (Flyway)
CREATE TABLE livros (
    id             SERIAL PRIMARY KEY,
    titulo         VARCHAR(255) NOT NULL,
    autor          VARCHAR(255) NOT NULL,
    isbn           VARCHAR(13)  NOT NULL,
    ano_publicacao INTEGER      NOT NULL
);`
