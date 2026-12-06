import { useMemo } from 'react'
import { BarChart, Donut, ProgressBar } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { fmtInt } from '@/shared/lib/seed'
import { ATTRS, DAY_NAMES, RANKS, minutesByDay, rankIndex, streaks, sumAttrs, weekStats, type Attrs, type Workout } from './data'
import { Card, RankBadge, Stat } from './ui'

export function Dashboard({ attrs, workouts }: { attrs: Attrs; workouts: Workout[] }) {
  const { t } = useI18n()
  const xp = sumAttrs(attrs)
  const idx = rankIndex(xp)
  const rank = RANKS[idx]
  const next = RANKS[idx + 1]
  const st = streaks(workouts)
  const wk = weekStats(workouts)
  const todayDow = useMemo(() => new Date().getDay(), [])
  const bars = minutesByDay(workouts, todayDow).map((d) => ({
    label: t(DAY_NAMES[d.dow]),
    value: d.minutes,
    color: '#8B5CF6',
  }))

  return (
    <div className="grid gap-4">
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <RankBadge id={rank.id} size={72} />
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-[0.14em] text-violet-400">
            {t({ pt: 'Rank', en: 'Rank' })} {rank.id}
          </p>
          <p className="text-xl font-semibold text-white">{t(rank.title)}</p>
          <div className="mt-3">
            <ProgressBar value={next ? xp - rank.min : 1} max={next ? next.min - rank.min : 1} color="#8B5CF6" height={8} />
          </div>
          <p className="mt-2 text-xs text-slate2-400">
            {next
              ? t({
                  pt: `${fmtInt(xp)} XP · faltam ${fmtInt(next.min - xp)} XP para o rank ${next.id}`,
                  en: `${fmtInt(xp)} XP · ${fmtInt(next.min - xp)} XP to rank ${next.id}`,
                })
              : t({ pt: `${fmtInt(xp)} XP · rank máximo`, en: `${fmtInt(xp)} XP · max rank` })}
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Stat label={t({ pt: 'Streak atual', en: 'Current streak' })} value={`${st.current} ${t({ pt: 'dias', en: 'days' })}`} />
        <Stat label={t({ pt: 'Maior streak', en: 'Best streak' })} value={`${st.best} ${t({ pt: 'dias', en: 'days' })}`} />
        <Stat label={t({ pt: 'Treinos (7 dias)', en: 'Workouts (7 days)' })} value={wk.count} />
        <Stat label={t({ pt: 'Minutos', en: 'Minutes' })} value={fmtInt(wk.minutes)} />
        <Stat label="Kcal" value={fmtInt(wk.kcal)} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="mb-3 text-sm font-medium text-ice-200">{t({ pt: 'Minutos por dia', en: 'Minutes per day' })}</p>
          <BarChart data={bars} height={170} color="#8B5CF6" />
        </Card>
        <Card>
          <p className="mb-3 text-sm font-medium text-ice-200">{t({ pt: 'Atributos', en: 'Attributes' })}</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Donut
              size={150}
              thickness={18}
              slices={ATTRS.map((a) => ({ label: a.label.en, value: attrs[a.key], color: a.color }))}
              center={
                <>
                  <span className="text-xl font-semibold tabular-nums text-white">{fmtInt(xp)}</span>
                  <span className="text-[11px] text-slate2-400">XP</span>
                </>
              }
            />
            <ul className="grid gap-2 text-sm">
              {ATTRS.map((a) => (
                <li key={a.key} className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: a.color }} aria-hidden />
                  <span className="w-20 text-ice-200">{t(a.label)}</span>
                  <span className="tabular-nums text-slate2-400">{fmtInt(attrs[a.key])}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </div>
  )
}
