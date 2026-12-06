import { useState, type FormEvent } from 'react'
import { useI18n } from '@/shared/i18n'
import { fmtInt } from '@/shared/lib/seed'
import { ATTRS, SPORTS, gains, kcalOf, sportOf, sumAttrs, xpOfWorkout, type SportId, type Workout } from './data'
import { Card } from './ui'

export interface WorkoutInput {
  sport: SportId
  minutes: number
  km?: number
  notes: string
}

const field =
  'w-full rounded-lg border border-white/15 bg-navy-950 px-3 py-2 text-sm text-white placeholder:text-slate2-500 transition-colors duration-150 hover:border-white/30 focus:border-violet-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50'

export function Train({ workouts, onSave }: { workouts: Workout[]; onSave: (w: WorkoutInput) => void }) {
  const { t } = useI18n()
  const [sport, setSport] = useState<SportId>('run')
  const [minutes, setMinutes] = useState('45')
  const [km, setKm] = useState('')
  const [notes, setNotes] = useState('')

  const min = Math.floor(Number(minutes))
  const valid = Number.isFinite(min) && min >= 1 && min <= 600
  const g = gains(sport, valid ? min : 0)
  const mult = sportOf(sport).mult

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    const kmNum = Number(km.replace(',', '.'))
    onSave({ sport, minutes: min, km: km && kmNum > 0 ? kmNum : undefined, notes: notes.trim() })
    setKm('')
    setNotes('')
  }

  const dayLabel = (d: number) =>
    d === 0
      ? t({ pt: 'Hoje', en: 'Today' })
      : d === 1
        ? t({ pt: 'Ontem', en: 'Yesterday' })
        : t({ pt: `há ${d} dias`, en: `${d} days ago` })

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <form onSubmit={submit} className="grid content-start gap-4 lg:col-span-3" noValidate>
        <Card className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sf-sport" className="mb-1.5 block text-xs text-slate2-400">
                {t({ pt: 'Esporte', en: 'Sport' })}
              </label>
              <select id="sf-sport" value={sport} onChange={(e) => setSport(e.target.value as SportId)} className={field}>
                {SPORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {t(s.label)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sf-min" className="mb-1.5 block text-xs text-slate2-400">
                {t({ pt: 'Duração (min)', en: 'Duration (min)' })}
              </label>
              <input
                id="sf-min"
                type="number"
                inputMode="numeric"
                min={1}
                max={600}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                aria-invalid={!valid}
                className={field}
              />
            </div>
            <div>
              <label htmlFor="sf-km" className="mb-1.5 block text-xs text-slate2-400">
                {t({ pt: 'Distância (km, opcional)', en: 'Distance (km, optional)' })}
              </label>
              <input
                id="sf-km"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.1"
                value={km}
                onChange={(e) => setKm(e.target.value)}
                className={field}
              />
            </div>
            <div>
              <label htmlFor="sf-notes" className="mb-1.5 block text-xs text-slate2-400">
                {t({ pt: 'Notas', en: 'Notes' })}
              </label>
              <input
                id="sf-notes"
                type="text"
                maxLength={80}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t({ pt: 'Como foi o treino?', en: 'How did it go?' })}
                className={field}
              />
            </div>
          </div>
          {!valid && (
            <p role="alert" className="text-xs text-amber-300">
              {t({ pt: 'Informe uma duração entre 1 e 600 minutos.', en: 'Enter a duration between 1 and 600 minutes.' })}
            </p>
          )}

          <div className="rounded-lg border border-violet-400/20 bg-violet-500/[0.07] p-3">
            <p className="text-xs text-slate2-400">{t({ pt: 'Ganho previsto', en: 'Expected gain' })}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-white">
              +{sumAttrs(g)} XP <span className="text-sm font-normal text-slate2-400">· {fmtInt(kcalOf(valid ? min : 0))} kcal</span>
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ice-300">
              {ATTRS.map((a) => (
                <li key={a.key} className="tabular-nums">
                  {t(a.label)} <span className="text-white">+{g[a.key]}</span>{' '}
                  <span className="text-slate2-400">(x{(mult[a.key] / 10).toFixed(1)})</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="submit"
            disabled={!valid}
            className="inline-flex items-center justify-center rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t({ pt: 'Salvar treino', en: 'Save workout' })}
          </button>
        </Card>

        <p className="font-mono text-[11px] leading-relaxed text-slate2-400">
          POST /api/workouts · JWT · better-sqlite3
          <br />
          baseXP = floor(min / 10) · attr = floor(baseXP x mult) · kcal = min x 7
        </p>
      </form>

      <Card className="lg:col-span-2">
        <p className="mb-3 text-sm font-medium text-ice-200">{t({ pt: 'Últimos treinos', en: 'Recent workouts' })}</p>
        {workouts.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate2-400">{t({ pt: 'Nenhum treino ainda.', en: 'No workouts yet.' })}</p>
        ) : (
          <ul className="grid gap-1">
            {workouts.slice(0, 7).map((w) => (
              <li key={w.id} className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors duration-150 hover:bg-white/[0.04]">
                <div className="min-w-0">
                  <p className="truncate text-sm text-white">
                    {t(sportOf(w.sport).label)}
                    <span className="text-slate2-400">
                      {' '}
                      · {w.minutes} min{w.km ? ` · ${w.km.toLocaleString('pt-BR')} km` : ''}
                    </span>
                  </p>
                  <p className="truncate text-xs text-slate2-400">
                    {dayLabel(w.daysAgo)}
                    {w.notes ? ` · ${w.notes}` : ''}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-medium tabular-nums text-violet-400">+{xpOfWorkout(w)} XP</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
