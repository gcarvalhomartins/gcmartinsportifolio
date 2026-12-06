import { useI18n } from '@/shared/i18n'
import { VOTER_TITLES } from './data'

export function Voters({ voted, current }: { voted: number[]; current: number | null }) {
  const { t } = useI18n()
  const done = new Set(voted)

  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate2-400">
        {t({
          pt: 'Cada eleitor vota uma única vez. O próximo é sorteado entre os que faltam.',
          en: 'Each voter votes only once. The next one is drawn from those who are left.',
        })}
      </p>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {VOTER_TITLES.map((title, i) => {
          const has = done.has(i)
          const now = i === current
          return (
            <li
              key={title}
              className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 transition-colors duration-150 ${
                now ? 'border-accent/60 bg-accent/10' : 'border-white/10 bg-white/[0.03]'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] text-slate2-400">
                  {t({ pt: 'Eleitor', en: 'Voter' })} {String(i + 1).padStart(2, '0')}
                </p>
                <p className="font-mono text-sm tabular-nums text-ice-200">{title}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                  has ? 'bg-emerald-400/15 text-emerald-300' : now ? 'bg-accent/20 text-accent' : 'bg-white/5 text-slate2-400'
                }`}
              >
                {has ? t({ pt: 'já votou', en: 'voted' }) : now ? t({ pt: 'votando', en: 'voting' }) : t({ pt: 'aguardando', en: 'waiting' })}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
