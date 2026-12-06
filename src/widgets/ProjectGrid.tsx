import { useMemo, useState } from 'react'
import { useI18n } from '@/shared/i18n'
import { Section } from '@/shared/ui'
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
    `rounded-full border px-4 py-1.5 text-sm transition-colors ${
      active ? 'border-white bg-white text-navy-900' : 'border-white/15 text-ice-300 hover:border-white/40 hover:text-white'
    }`

  return (
    <Section id="projects" eyebrow={ui.projects.eyebrow} title={ui.projects.title} tone="dark" intro={ui.projects.intro}>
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
        {list.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </Section>
  )
}
