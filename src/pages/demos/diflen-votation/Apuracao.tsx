import { useI18n } from '@/shared/i18n'
import { fmtInt } from '@/shared/lib/seed'
import type { Candidato, Categoria } from './data'
import { ACCENT } from './ui'
import { Avatar } from './Votar'

export function Apuracao({
  cats,
  cands,
  tally,
  ballots,
  mine,
}: {
  cats: Categoria[]
  cands: Candidato[]
  tally: Record<number, number>
  ballots: number
  mine: Record<number, number>
}) {
  const { t } = useI18n()
  const active = cats.filter((c) => cands.some((x) => x.categoriaId === c.id))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-sm font-semibold text-white">{t({ pt: 'Top 3 por categoria', en: 'Top 3 per category' })}</h4>
        <p className="text-xs text-slate2-400">
          <span className="tabular-nums text-ice-200">{fmtInt(ballots)}</span> {t({ pt: 'cédulas', en: 'ballots' })}
        </p>
      </div>
      {active.length === 0 && <p className="py-8 text-center text-sm text-slate2-400">{t({ pt: 'Sem categorias para apurar.', en: 'No categories to tally.' })}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {active.map((c) => {
          const list = cands.filter((x) => x.categoriaId === c.id)
          const total = list.reduce((a, x) => a + (tally[x.id] ?? 0), 0)
          const top = [...list].sort((a, b) => (tally[b.id] ?? 0) - (tally[a.id] ?? 0)).slice(0, 3)
          const max = Math.max(...top.map((x) => tally[x.id] ?? 0), 1)
          return (
            <section key={c.id} className="rounded-xl border border-white/10 bg-navy-800/50 p-4" aria-label={t(c)}>
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h5 className="text-sm font-semibold text-white">{t(c)}</h5>
                <span className="text-xs tabular-nums text-slate2-400">
                  {fmtInt(total)} {t({ pt: 'votos', en: 'votes' })}
                </span>
              </div>
              <ol className="flex list-none flex-col gap-3">
                {top.map((x, i) => {
                  const v = tally[x.id] ?? 0
                  return (
                    <li key={x.id} className="flex items-center gap-3">
                      <span className="w-4 text-xs tabular-nums text-slate2-400">{i + 1}</span>
                      <Avatar nome={x.nome} size={32} />
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="truncate text-ice-200">{x.nome}</span>
                            {mine[c.id] === x.id && (
                              <span className="shrink-0 rounded-full border border-white/20 px-1.5 py-px text-[10px] text-white">{t({ pt: 'seu voto', en: 'your vote' })}</span>
                            )}
                          </span>
                          <span className="shrink-0 tabular-nums text-slate2-400">
                            {fmtInt(v)} · {total ? Math.round((v / total) * 100) : 0}%
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="img" aria-label={`${x.nome}: ${v}`}>
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(v / max) * 100}%`, background: i === 0 ? ACCENT : 'rgba(255,255,255,0.4)' }} />
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </section>
          )
        })}
      </div>
    </div>
  )
}
