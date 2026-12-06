import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { fmtInt } from '@/shared/lib/seed'
import { RANKS, rankIndex, streaks, sumAttrs, weekStats, type Attrs, type Workout } from './data'
import { RankBadge } from './ui'

export function Share({ attrs, workouts }: { attrs: Attrs; workouts: Workout[] }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const timer = useRef<number>()
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const xp = sumAttrs(attrs)
  const idx = rankIndex(xp)
  const rank = RANKS[idx]
  const wk = weekStats(workouts)
  const st = streaks(workouts)

  const stats = [
    { label: t({ pt: 'Treinos', en: 'Workouts' }), value: String(wk.count) },
    { label: t({ pt: 'Minutos', en: 'Minutes' }), value: fmtInt(wk.minutes) },
    { label: 'XP', value: fmtInt(xp) },
    { label: 'Streak', value: String(st.current) },
  ]

  const summary = t({
    pt: `Solo Fitt · Rank ${rank.id} (${t(rank.title)}) · ${wk.count} treinos, ${fmtInt(wk.minutes)} min e ${fmtInt(xp)} XP · streak de ${st.current} dias`,
    en: `Solo Fitt · Rank ${rank.id} (${t(rank.title)}) · ${wk.count} workouts, ${fmtInt(wk.minutes)} min and ${fmtInt(xp)} XP · ${st.current}-day streak`,
  })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary)
    } catch {
      /* clipboard indisponível */
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="mx-auto grid max-w-sm gap-4">
      <div className="relative overflow-hidden rounded-2xl border border-violet-400/30 bg-gradient-to-br from-[#2a1458] via-navy-800 to-navy-950 p-6 shadow-xl shadow-black/30">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/20 blur-3xl" aria-hidden />
        <div className="relative flex items-center gap-3">
          <img
            src={`${import.meta.env.BASE_URL}img/solo-fitt.webp`}
            width={56}
            height={56}
            loading="lazy"
            alt="Solo Fitt"
            className="h-14 w-14 rounded-full"
          />
          <div>
            <p className="text-base font-semibold text-white">Solo Fitt</p>
            <p className="text-xs text-violet-300">{t({ pt: 'Disciplina vira rank', en: 'Discipline becomes rank' })}</p>
          </div>
        </div>

        <div className="relative mt-6 flex items-center gap-4">
          <RankBadge id={rank.id} size={88} />
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-violet-300">Rank {rank.id}</p>
            <p className="text-xl font-semibold leading-tight text-white">{t(rank.title)}</p>
          </div>
        </div>

        <dl className="relative mt-6 grid grid-cols-4 gap-2 border-t border-white/10 pt-4 text-center">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className="text-lg font-semibold tabular-nums text-white">{s.value}</dd>
              <dt className="text-[11px] text-ice-300">{s.label}</dt>
            </div>
          ))}
        </dl>
        <p className="relative mt-4 text-center text-[11px] text-ice-300">
          {t({ pt: 'Treinos e minutos nos últimos 7 dias', en: 'Workouts and minutes in the last 7 days' })}
        </p>
      </div>

      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm text-ice-200 transition-colors duration-150 hover:border-violet-400/60 hover:bg-white/5"
      >
        <Icon name={copied ? 'check' : 'copy'} size={16} />
        <span role="status">{copied ? t({ pt: 'Copiado!', en: 'Copied!' }) : t({ pt: 'Copiar resumo', en: 'Copy summary' })}</span>
      </button>
    </div>
  )
}
