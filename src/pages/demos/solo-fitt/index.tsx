import { useEffect, useRef, useState } from 'react'
import { DemoPanel, Chip } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { Dashboard } from './Dashboard'
import { Share } from './Share'
import { Squads } from './Squads'
import { Tabs } from './Tabs'
import { Train, type WorkoutInput } from './Train'
import { RankBadge } from './ui'
import { INITIAL_ATTRS, RANKS, SEED_WORKOUTS, gains, rankIndex, sumAttrs, type Attrs, type RankDef, type Workout } from './data'

type TabId = 'dashboard' | 'train' | 'squads' | 'share'

const CSS = `
@keyframes sf-pop{0%{opacity:0;transform:translateY(-18px) scale(.92)}60%{opacity:1;transform:translateY(0) scale(1.04)}100%{opacity:1;transform:none}}
@keyframes sf-ring{0%{box-shadow:0 0 0 0 rgba(139,92,246,.55)}100%{box-shadow:0 0 0 18px rgba(139,92,246,0)}}
.sf-toast{animation:sf-pop .45s ease-out both,sf-ring 1.2s ease-out .2s 2}
`

export default function Demo() {
  const { t } = useI18n()
  const [tab, setTab] = useState<TabId>('dashboard')
  const [attrs, setAttrs] = useState<Attrs>(INITIAL_ATTRS)
  const [workouts, setWorkouts] = useState<Workout[]>(SEED_WORKOUTS)
  const [toast, setToast] = useState<{ key: number; rank: RankDef } | null>(null)
  const nextId = useRef(SEED_WORKOUTS.length + 1)

  const xp = sumAttrs(attrs)
  const rank = RANKS[rankIndex(xp)]

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), 4500)
    return () => window.clearTimeout(id)
  }, [toast])

  const save = (input: WorkoutInput) => {
    const g = gains(input.sport, input.minutes)
    const next: Attrs = {
      stamina: attrs.stamina + g.stamina,
      strength: attrs.strength + g.strength,
      agility: attrs.agility + g.agility,
      dexterity: attrs.dexterity + g.dexterity,
    }
    const before = rankIndex(xp)
    const after = rankIndex(sumAttrs(next))
    setAttrs(next)
    const id = nextId.current++
    setWorkouts((ws) => [{ id, daysAgo: 0, ...input }, ...ws])
    if (after > before) setToast({ key: id, rank: RANKS[after] })
  }

  return (
    <DemoPanel>
      <style>{CSS}</style>

      {toast && (
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4">
          <div className="sf-toast pointer-events-auto flex items-center gap-4 rounded-2xl border border-violet-400/50 bg-navy-950/95 px-5 py-3 shadow-2xl shadow-violet-900/40">
            <RankBadge id={toast.rank.id} size={52} />
            <div>
              <p className="text-lg font-bold tracking-[0.2em] text-violet-300">RANK UP!</p>
              <p className="text-sm text-white">
                {t({ pt: 'Novo rank', en: 'New rank' })} {toast.rank.id} · {t(toast.rank.title)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label={t({ pt: 'Fechar', en: 'Close' })}
              className="ml-1 rounded-md px-2 py-1 text-slate2-400 hover:text-white"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <header className="mb-5 flex flex-wrap items-center gap-4">
        <img
          src={`${import.meta.env.BASE_URL}img/solo-fitt.webp`}
          width={56}
          height={56}
          loading="lazy"
          alt="Solo Fitt"
          className="h-14 w-14 rounded-full"
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold text-white">Solo Fitt</h3>
          <p className="text-xs text-slate2-400">
            {t({ pt: 'RPG fitness focado em disciplina', en: 'Fitness RPG built on discipline' })}
          </p>
        </div>
        <div className="hidden flex-wrap gap-1.5 sm:flex">
          {['React', 'Express', 'SQLite'].map((s) => (
            <Chip key={s} tone="dark">
              {s}
            </Chip>
          ))}
        </div>
        <span className="rounded-full border border-violet-400/40 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
          Rank {rank.id}
        </span>
      </header>

      <Tabs<TabId>
        label={t({ pt: 'Seções da demo', en: 'Demo sections' })}
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'dashboard', label: 'Dashboard' },
          { id: 'train', label: t({ pt: 'Treinar', en: 'Train' }) },
          { id: 'squads', label: 'Squads' },
          { id: 'share', label: t({ pt: 'Compartilhar', en: 'Share' }) },
        ]}
      />

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-5">
        {tab === 'dashboard' && <Dashboard attrs={attrs} workouts={workouts} />}
        {tab === 'train' && <Train workouts={workouts} onSave={save} />}
        {tab === 'squads' && <Squads workouts={workouts} />}
        {tab === 'share' && <Share attrs={attrs} workouts={workouts} />}
      </div>

      <p className="mt-6 font-mono text-[11px] text-slate2-400">
        React 18 · Vite · Chart.js · Express · SQLite · JWT · bcrypt · multer
      </p>
    </DemoPanel>
  )
}
