import { useI18n } from '@/shared/i18n'
import { ACCENT } from './ui'

const STROKE = 'rgba(255,255,255,0.35)'

function Box({ x, y, w, title, lines, abstract }: { x: number; y: number; w: number; title: string; lines: string[]; abstract?: boolean }) {
  const h = 26 + lines.length * 16
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill="#0F1B33" stroke={STROKE} />
      <line x1={x} x2={x + w} y1={y + 24} y2={y + 24} stroke="rgba(255,255,255,0.15)" />
      <text x={x + w / 2} y={y + 16} textAnchor="middle" fontSize={12} fontWeight={600} fill="#fff" fontStyle={abstract ? 'italic' : undefined}>
        {title}
      </text>
      {lines.map((l, i) => (
        <text key={l} x={x + 10} y={y + 41 + i * 16} fontSize={11} fill="#B9C8DD" fontFamily="ui-monospace, Menlo, Consolas, monospace">
          {l}
        </text>
      ))}
    </g>
  )
}

export function Diagram() {
  const { t } = useI18n()
  return (
    <details className="group rounded-xl border border-white/10 bg-navy-800/40">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ice-200 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        <span>{t({ pt: 'Modelo de domínio', en: 'Domain model' })}</span>
        <span className="text-xs text-slate2-400 group-open:hidden">{t({ pt: 'mostrar', en: 'show' })}</span>
        <span className="hidden text-xs text-slate2-400 group-open:inline">{t({ pt: 'ocultar', en: 'hide' })}</span>
      </summary>
      <div className="border-t border-white/10 p-4">
        <svg viewBox="0 0 640 220" width="100%" role="img" aria-label={t({ pt: 'Diagrama: Usuario, UsuarioPF, UsuarioPJ, Conta e Transacao', en: 'Diagram: Usuario, UsuarioPF, UsuarioPJ, Conta and Transacao' })}>
          {/* herança */}
          <path d="M75 140V104H160V82M245 140V104H160" fill="none" stroke={STROKE} />
          <polygon points="160,68 153,82 167,82" fill="#0B1220" stroke={STROKE} />
          {/* associações */}
          <line x1="260" x2="330" y1="40" y2="40" stroke={ACCENT} />
          <text x="295" y="32" textAnchor="middle" fontSize={10} fill={ACCENT}>
            1 — N
          </text>
          <line x1="460" x2="500" y1="40" y2="40" stroke={ACCENT} />
          <text x="480" y="32" textAnchor="middle" fontSize={10} fill={ACCENT}>
            1 — N
          </text>
          <Box x={60} y={10} w={200} title="Usuario" abstract lines={['Id · Nome', 'Documento']} />
          <Box x={0} y={140} w={150} title="UsuarioPF" lines={['Cpf', 'DataNascimento']} />
          <Box x={170} y={140} w={150} title="UsuarioPJ" lines={['Cnpj', 'RazaoSocial']} />
          <Box x={330} y={10} w={130} title="Conta" lines={['Agencia · Numero', 'Saldo']} />
          <Box x={500} y={10} w={140} title="Transacao" lines={['Tipo · Valor', 'Data · Descricao']} />
        </svg>
        <p className="mt-3 text-xs leading-relaxed text-slate2-400">
          {t({
            pt: 'Projetos API (controllers, Swagger) e Domain (entidades, validação de CPF/CNPJ). Persistência com EF Core 6 em SQL Server.',
            en: 'API project (controllers, Swagger) and Domain project (entities, CPF/CNPJ validation). Persistence with EF Core 6 on SQL Server.',
          })}
        </p>
      </div>
    </details>
  )
}
