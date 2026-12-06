import { useI18n } from '@/shared/i18n'
import { Chip } from '@/shared/ui'
import { GREEN } from './data'

const BOX_W = 90
const BOX_H = 32
const COLS = [2, 125, 248]
const ROWS = [14, 112]

const boxes = [
  { name: 'usuarios', c: 0, r: 0 },
  { name: 'coletas', c: 1, r: 0 },
  { name: 'tabela_precos', c: 2, r: 0 },
  { name: 'cupons', c: 0, r: 1 },
  { name: 'parceiros', c: 1, r: 1 },
  { name: 'pontos_coleta', c: 2, r: 1 },
]

/** [x1, y1, x2, y2, rótulo, lx, ly, âncora] */
const arrows: [number, number, number, number, string, number, number, 'start' | 'middle'][] = [
  [92, 30, 123, 30, '1:N', 107, 24, 'middle'],
  [215, 30, 246, 30, 'N:1', 230, 24, 'middle'],
  [47, 46, 47, 110, 'resgata', 52, 82, 'start'],
  [123, 128, 94, 128, '1:N', 108, 122, 'middle'],
  [215, 128, 246, 128, '1:N', 230, 122, 'middle'],
  [200, 46, 270, 110, 'N:1', 242, 74, 'start'],
]

function DataModel() {
  const { t } = useI18n()
  return (
    <svg
      viewBox="0 0 340 160"
      width="100%"
      role="img"
      aria-label={t({
        pt: 'Modelo de dados: usuarios, coletas, cupons, parceiros, pontos_coleta, tabela_precos',
        en: 'Data model: usuarios, coletas, cupons, parceiros, pontos_coleta, tabela_precos',
      })}
    >
      <defs>
        <marker id="awpy-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 8 4 0 8z" fill={GREEN} />
        </marker>
      </defs>
      {arrows.map(([x1, y1, x2, y2, label, lx, ly, anchor]) => (
        <g key={`${x1}-${y1}-${x2}-${y2}`}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREEN} strokeWidth={1.2} strokeOpacity={0.7} markerEnd="url(#awpy-arrow)" />
          <text x={lx} y={ly} textAnchor={anchor} fontSize={9} fill="#8A99B3">
            {label}
          </text>
        </g>
      ))}
      {boxes.map((b) => (
        <g key={b.name}>
          <rect x={COLS[b.c]} y={ROWS[b.r]} width={BOX_W} height={BOX_H} rx={7} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" />
          <text x={COLS[b.c] + BOX_W / 2} y={ROWS[b.r] + 20} textAnchor="middle" fontSize={10.5} fontFamily="ui-monospace, Menlo, Consolas, monospace" fill="#D8E2F0">
            {b.name}
          </text>
        </g>
      ))}
    </svg>
  )
}

/** Painel "Case": métricas, stack e modelo de dados. */
export function CasePanel() {
  const { t } = useI18n()
  const metrics = [
    { v: 'Google Play', l: t({ pt: 'app publicado na loja', en: 'app published on the store' }) },
    { v: '300+', l: t({ pt: 'usuários ativos', en: 'active users' }) },
    {
      v: t({ pt: 'Encerrado', en: 'Ended' }),
      l: t({ pt: 'app retirado da Play Store após o fim da sociedade', en: 'app removed from the Play Store after the partnership ended' }),
    },
  ]
  const stack = ['React Native', 'Expo', 'Supabase', 'PostgreSQL', 'Google Sign-In']
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: GREEN }}>
          Case
        </p>
        <p className="mt-1 text-sm text-slate2-400">
          {t({ pt: 'Startup de reciclagem com cashback, co-fundada por mim.', en: 'Recycling startup with cashback, co-founded by me.' })}
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        {metrics.map((m) => (
          <div key={m.l} className="rounded-xl border border-white/10 bg-white/5 p-3.5">
            <p className="text-lg font-semibold leading-tight text-white">{m.v}</p>
            <p className="mt-1 text-xs text-slate2-400">{m.l}</p>
          </div>
        ))}
      </div>

      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ice-300">{t({ pt: 'Stack', en: 'Stack' })}</h4>
        <div className="flex flex-wrap gap-1.5">
          {stack.map((s) => (
            <Chip key={s} tone="dark">
              {s}
            </Chip>
          ))}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate2-400">
          {t({
            pt: 'Supabase Auth (Google/Apple) · React Native com Expo. Rascunho de backend em Node/Express + Sequelize.',
            en: 'Supabase Auth (Google/Apple) · React Native with Expo. Draft backend in Node/Express + Sequelize.',
          })}
        </p>
      </div>

      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ice-300">{t({ pt: 'Modelo de dados', en: 'Data model' })}</h4>
        <div className="rounded-xl border border-white/10 bg-navy-950 p-3">
          <DataModel />
        </div>
      </div>
    </div>
  )
}
