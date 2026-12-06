import { useMemo, useState } from 'react'
import { useI18n } from '@/shared/i18n'
import { Reveal, Section } from '@/shared/ui'
import { ProjectCard, projects, type Category } from '@/entities/project'

const order: Category[] = ['backend', 'cloud', 'data', 'fullstack', 'mobile', 'iot']

export function ProjectGrid() {
  const { ui } = useI18n()
  const [filter, setFilter] = useState<Category | 'all'>('all')

  const counts = useMemo(() => {
    const m = new Map<Category, number>()
    for (const p of projects) for (const c of p.categories) m.set(c, (m.get(c) ?? 0) + 1)
    return m
  }, [])

  const list = filter === 'all' ? projects : projects.filter((p) => p.categories.includes(filter))

  const pill = (active: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
      active ? 'border-accent-strong bg-accent-strong text-white shadow-[0_0_20px_-4px_rgba(76,134,255,.8)]' : 'border-white/15 text-ice-300 hover:border-accent/50 hover:text-white'
    }`

  return (
    <Section id="projects" index="04" glow="blue" title={ui.projects.title} intro={ui.projects.intro}>
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="filtro">
        <button type="button" className={pill(filter === 'all')} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          {ui.projects.all} · {projects.length}
        </button>
        {order
          .filter((c) => counts.has(c))
          .map((c) => (
            <button key={c} type="button" className={pill(filter === c)} aria-pressed={filter === c} onClick={() => setFilter(c)}>
              {ui.category[c]} · {counts.get(c)}
            </button>
          ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p, i) => (
          <Reveal key={p.slug} className="h-full" delay={(i % 3) * 90}>
            <ProjectCard project={p} />
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
