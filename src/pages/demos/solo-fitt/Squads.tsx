import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { fmtInt } from '@/shared/lib/seed'
import { INVITE_CODE, USER_SQUAD_ID, initials, memberRows, squadRows, type Criterion, type Period, type Workout } from './data'
import { Card } from './ui'

function Seg<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string }[]
  value: T
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-white/10 bg-navy-950 p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
            o.id === value ? 'bg-violet-600 text-white' : 'text-slate2-400 hover:text-ice-200'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Avatar({ name, you }: { name: string; you: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${
        you ? 'border-violet-400 bg-violet-600 text-white' : 'border-white/15 bg-white/5 text-ice-200'
      }`}
    >
      {initials(name)}
    </span>
  )
}

export function Squads({ workouts }: { workouts: Workout[] }) {
  const { t } = useI18n()
  const [criterion, setCriterion] = useState<Criterion>('consistency')
  const [period, setPeriod] = useState<Period>('week')
  const [copied, setCopied] = useState(false)
  const timer = useRef<number>()

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const value = (r: { consistency: number; hardwork?: number; minutes?: number }) =>
    criterion === 'consistency' ? r.consistency : (r.hardwork ?? r.minutes ?? 0)
  const fmt = (n: number) => (criterion === 'consistency' ? `${n}%` : `${fmtInt(Math.round(n / 60))} h`)

  const squads = [...squadRows(period)].sort((a, b) => value(b) - value(a))
  const members = memberRows(workouts, period, t({ pt: 'Você', en: 'You' })).sort((a, b) => value(b) - value(a))
  const maxSquad = Math.max(...squads.map(value), 1)
  const maxMember = Math.max(...members.map(value), 1)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(INVITE_CODE)
    } catch {
      /* clipboard indisponível: apenas mostra o feedback */
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Seg
          label={t({ pt: 'Critério', en: 'Criterion' })}
          value={criterion}
          onChange={setCriterion}
          options={[
            { id: 'consistency', label: t({ pt: 'Consistência', en: 'Consistency' }) },
            { id: 'hardwork', label: 'Hardwork' },
          ]}
        />
        <Seg
          label={t({ pt: 'Período', en: 'Period' })}
          value={period}
          onChange={setPeriod}
          options={[
            { id: 'week', label: t({ pt: 'Semana', en: 'Week' }) },
            { id: 'month', label: t({ pt: 'Mês', en: 'Month' }) },
            { id: 'year', label: t({ pt: 'Ano', en: 'Year' }) },
          ]}
        />
        <p className="text-xs text-slate2-400">
          {criterion === 'consistency'
            ? t({ pt: '% de dias com treino', en: '% of days with a workout' })
            : t({ pt: 'Horas treinadas no total', en: 'Total hours trained' })}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <p className="mb-3 text-sm font-medium text-ice-200">{t({ pt: 'Ranking de squads', en: 'Squad leaderboard' })}</p>
          <ol className="grid gap-1">
            {squads.map((s, i) => {
              const mine = s.id === USER_SQUAD_ID
              return (
                <li
                  key={s.id}
                  className={`rounded-lg px-2 py-2 transition-colors duration-150 ${mine ? 'bg-violet-500/10 ring-1 ring-violet-400/30' : 'hover:bg-white/[0.04]'}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-center text-sm font-semibold tabular-nums text-slate2-400">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-white">
                        {s.name}
                        {mine && <span className="ml-2 text-[11px] text-violet-400">{t({ pt: 'seu squad', en: 'your squad' })}</span>}
                      </p>
                      <p className="text-xs text-slate2-400">
                        {s.members} {t({ pt: 'membros', en: 'members' })}
                      </p>
                    </div>
                    <span className="text-sm font-medium tabular-nums text-ice-200">{fmt(value(s))}</span>
                  </div>
                  <div className="ml-8 mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-violet-500 transition-all duration-500"
                      style={{ width: `${(value(s) / maxSquad) * 100}%` }}
                    />
                  </div>
                </li>
              )
            })}
          </ol>
        </Card>

        <div className="grid content-start gap-4">
          <Card>
            <p className="mb-3 text-sm font-medium text-ice-200">Iron Legion · {t({ pt: 'membros', en: 'members' })}</p>
            <ol className="grid gap-1">
              {members.map((m, i) => (
                <li key={m.name} className={`flex items-center gap-3 rounded-lg px-2 py-1.5 ${m.you ? 'bg-violet-500/10' : ''}`}>
                  <span className="w-5 text-center text-sm font-semibold tabular-nums text-slate2-400">{i + 1}</span>
                  <Avatar name={m.name} you={m.you} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-white">{m.name}</span>
                    <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/10">
                      <span
                        className="block h-full rounded-full bg-violet-500 transition-all duration-500"
                        style={{ width: `${(value(m) / maxMember) * 100}%` }}
                      />
                    </span>
                  </span>
                  <span className="w-14 text-right text-sm tabular-nums text-ice-200">{fmt(value(m))}</span>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate2-400">{t({ pt: 'Código de convite', en: 'Invite code' })}</p>
              <p className="mt-1 font-mono text-2xl font-semibold tracking-[0.3em] text-white">{INVITE_CODE}</p>
            </div>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm text-ice-200 transition-colors duration-150 hover:border-violet-400/60 hover:bg-white/5"
            >
              <Icon name={copied ? 'check' : 'copy'} size={16} />
              <span role="status">{copied ? t({ pt: 'Copiado!', en: 'Copied!' }) : t({ pt: 'Copiar', en: 'Copy' })}</span>
            </button>
          </Card>
        </div>
      </div>
    </div>
  )
}
