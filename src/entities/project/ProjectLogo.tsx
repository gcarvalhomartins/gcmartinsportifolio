import type { ReactNode } from 'react'

/**
 * Logos originais dos projetos (SVG 64x64, desenhados em código).
 * Cada marca usa `currentColor` (cor de identidade do projeto) e um tom branco de apoio.
 * Os projetos de cliente têm marcas genéricas, sem nada da identidade real.
 */
const soft = 'rgba(255,255,255,.85)'

const marks: Record<string, ReactNode> = {
  // Frota: hexágono com uma estrada em perspectiva
  'erp-frotas-sap': (
    <>
      <path d="M32 5 56 18.500v27L32 59 8 45.500v-27L32 5Z" />
      <path d="M24 46 29 20M40 46 35 20" />
      <path d="M32 44v-5M32 34v-5M32 25v-3" stroke={soft} />
    </>
  ),
  // Nota fiscal: documento com selo e check
  'emissor-nfe': (
    <>
      <path d="M17 6h22l10 10v42H17V6Z" />
      <path d="M39 6v10h10" />
      <path d="M23 24h14M23 31h9" stroke={soft} />
      <circle cx="37" cy="45" r="8" />
      <path d="m33.500 45 2.500 2.500 4.500-5" stroke={soft} />
    </>
  ),
  // BI: medidor em arco com ponteiro e barras
  'bi-campanha-publica': (
    <>
      <path d="M10 44a22 22 0 1 1 44 0" />
      <path d="M32 44 42 29" stroke={soft} />
      <circle cx="32" cy="44" r="3" />
      <path d="M16 56v-5M26 56v-8M38 56v-8M48 56v-5" stroke={soft} />
    </>
  ),
  // Serverless: documento com λ
  'documentos-serverless': (
    <>
      <path d="M17 6h22l10 10v42H17V6Z" />
      <path d="M39 6v10h10" />
      <path d="M26 24 38 52M26 52l7-17" stroke={soft} />
    </>
  ),
  // ETL: extrair → transformar → carregar
  'etl-manager': (
    <>
      <circle cx="12" cy="32" r="6" />
      <path d="m32 24 8 8-8 8-8-8 8-8Z" />
      <rect x="46" y="26" width="12" height="12" rx="2" />
      <path d="M18 32h6M40 32h6" stroke={soft} />
      <path d="m43 29 3 3-3 3" stroke={soft} />
    </>
  ),
  // Awpy: folha dentro de seta de reciclagem
  awpy: (
    <>
      <path d="M32 9a23 23 0 1 1-22 16" />
      <path d="m6 18 4 8 8-3" />
      <path d="M24 42c0-10 6-16 17-16 0 11-6 17-16 17M24 42c2-5 6-8 10-11" stroke={soft} />
    </>
  ),
  // Andon: torre de sinalização
  'painel-andon': (
    <>
      <rect x="22" y="6" width="20" height="12" rx="3" />
      <rect x="22" y="22" width="20" height="12" rx="3" stroke={soft} />
      <rect x="22" y="38" width="20" height="12" rx="3" />
      <path d="M32 50v6M20 58h24" />
    </>
  ),
  // API de livros: livro aberto com chaves
  'api-livros': (
    <>
      <path d="M8 16c8-3 17-2 24 3v37c-7-5-16-6-24-3V16ZM56 16c-8-3-17-2-24 3v37c7-5 16-6 24-3V16Z" />
      <path d="M22 28c-3 0-3 2-3 4s0 3-2 4c2 1 2 2 2 4s0 4 3 4M42 28c3 0 3 2 3 4s0 3 2 4c-2 1-2 2-2 4s0 4-3 4" stroke={soft} />
    </>
  ),
  // Banco: colunas sobre o pórtico, com selo digital
  'banco-digital': (
    <>
      <path d="M6 24 32 8l26 16H6Z" />
      <path d="M14 30v18M26 30v18M38 30v18M50 30v18M8 54h48" />
      <circle cx="32" cy="18" r="2.500" stroke={soft} />
    </>
  ),
  // Urna: caixa com fenda e cédula entrando
  'urna-eletronica': (
    <>
      <rect x="8" y="30" width="48" height="26" rx="4" />
      <path d="M22 36h20" stroke={soft} />
      <path d="M22 8h20v16H22z" stroke={soft} />
      <path d="m27 16 3 3 6-6" stroke={soft} />
      <path d="M32 24v8" />
    </>
  ),
  // Votação: pódio com estrela
  'diflen-votation': (
    <>
      <path d="M8 56V40h14v16M22 56V30h20v26M42 56V44h14v12M4 56h56" />
      <path d="m32 8 3 6.500 7 .8-5.200 4.700 1.500 7L32 23.500 25.700 27l1.500-7L22 15.300l7-.8L32 8Z" stroke={soft} />
    </>
  ),
}

export function hasLogo(slug: string) {
  return slug in marks
}

export function ProjectLogo({ slug, size = 56, className = '' }: { slug: string; size?: number; className?: string }) {
  const mark = marks[slug]
  if (!mark) return null
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {mark}
    </svg>
  )
}
