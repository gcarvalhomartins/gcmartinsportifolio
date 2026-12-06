import { useI18n } from '@/shared/i18n'
import { ACCENT } from './ui'

const STROKE = 'rgba(255,255,255,0.35)'

function Node({ x, w, title, sub }: { x: number; w: number; title: string; sub: string }) {
  return (
    <g>
      <rect x={x} y={44} width={w} height={52} rx={8} fill="#0F1B33" stroke={STROKE} />
      <text x={x + w / 2} y={65} textAnchor="middle" fontSize={12} fontWeight={600} fill="#fff" fontFamily="ui-monospace, Menlo, Consolas, monospace">
        {title}
      </text>
      <text x={x + w / 2} y={83} textAnchor="middle" fontSize={10} fill="#B9C8DD">
        {sub}
      </text>
    </g>
  )
}

export function Infra() {
  const { t } = useI18n()
  const legend = [
    { m: 'GET', p: '/categoria', d: t({ pt: 'lista as categorias', en: 'list categories' }) },
    { m: 'GET', p: '/candidatosandcategory', d: t({ pt: 'candidatos agrupados por categoria', en: 'candidates grouped by category' }) },
    { m: 'POST', p: '/voto', d: t({ pt: 'registra a cédula', en: 'record a ballot' }) },
    { m: 'POST', p: '/categoria · /candidato', d: t({ pt: 'CRUD do painel admin', en: 'admin panel CRUD' }) },
  ]
  return (
    <details className="group rounded-xl border border-white/10 bg-navy-800/40">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ice-200 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        <span>{t({ pt: 'Infra e rotas', en: 'Infra and routes' })}</span>
        <span className="text-xs text-slate2-400 group-open:hidden">{t({ pt: 'mostrar', en: 'show' })}</span>
        <span className="hidden text-xs text-slate2-400 group-open:inline">{t({ pt: 'ocultar', en: 'hide' })}</span>
      </summary>
      <div className="flex flex-col gap-4 border-t border-white/10 p-4">
        <svg viewBox="0 0 640 130" width="100%" role="img" aria-label={t({ pt: 'Navegador, nginx:80, back:3000 e db:5432 na rede bridge diflen', en: 'Browser, nginx:80, back:3000 and db:5432 on the diflen bridge network' })}>
          <defs>
            <marker id="dv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 10 5 0 10z" fill={ACCENT} />
            </marker>
          </defs>
          <rect x={150} y={8} width={488} height={114} rx={12} fill="none" stroke={STROKE} strokeDasharray="5 5" />
          <text x={164} y={26} fontSize={10} fill="#B9C8DD" fontFamily="ui-monospace, Menlo, Consolas, monospace">
            network · bridge diflen
          </text>
          <Node x={0} w={110} title={t({ pt: 'navegador', en: 'browser' })} sub={t({ pt: 'Wi-Fi do evento', en: 'event Wi-Fi' })} />
          <Node x={170} w={120} title="nginx:80" sub="reverse proxy" />
          <Node x={335} w={120} title="back:3000" sub="Express · Sequelize" />
          <Node x={500} w={124} title="db:5432" sub="PostgreSQL 14" />
          <g stroke={ACCENT} strokeWidth={1.5}>
            <line x1={110} x2={168} y1={70} y2={70} markerEnd="url(#dv-arrow)" />
            <line x1={290} x2={333} y1={70} y2={70} markerEnd="url(#dv-arrow)" />
            <line x1={455} x2={498} y1={70} y2={70} markerEnd="url(#dv-arrow)" />
          </g>
        </svg>
        <ul className="grid list-none gap-1.5 text-xs sm:grid-cols-2">
          {legend.map((r) => (
            <li key={r.p} className="flex min-w-0 items-baseline gap-2 rounded-lg border border-white/10 px-3 py-2">
              <span className={`shrink-0 font-mono font-semibold ${r.m === 'GET' ? 'text-sky-300' : 'text-emerald-300'}`}>{r.m}</span>
              <code className="min-w-0 break-all font-mono text-ice-200">{r.p}</code>
              <span className="ml-auto shrink-0 text-right text-slate2-400">{r.d}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs leading-relaxed text-slate2-400">
          {t({
            pt: 'Node 20 + Express 4 + Sequelize 6. Docker multi-stage e docker-compose com os serviços back, db, nginx e net (contêiner de diagnóstico de rede), todos na rede bridge diflen. Tudo roda na intranet do evento, sem internet.',
            en: 'Node 20 + Express 4 + Sequelize 6. Multi-stage Docker and docker-compose with the services back, db, nginx and net (a network-diagnostics container), all on the diflen bridge network. Everything runs on the event intranet, no internet.',
          })}
        </p>
      </div>
    </details>
  )
}
