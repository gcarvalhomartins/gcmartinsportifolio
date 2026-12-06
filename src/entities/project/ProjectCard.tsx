import { Link } from 'react-router-dom'
import { useI18n } from '@/shared/i18n'
import { Chip, Icon, StatusBadge } from '@/shared/ui'
import { ProjectCover } from './ProjectCover'
import type { Project } from './types'

export function ProjectCard({ project }: { project: Project }) {
  const { t, ui } = useI18n()
  const visible = project.stack.slice(0, 4)
  const extra = project.stack.length - visible.length

  return (
    <Link
      to={`/projetos/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy-800/60 transition duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-navy-800"
    >
      <ProjectCover project={project} className="aspect-[16/9] w-full border-b border-white/10" />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={project.status} label={ui.status[project.status]} />
          {project.categories.slice(0, 2).map((c) => (
            <span key={c} className="text-xs text-slate2-400">
              {ui.category[c]}
            </span>
          ))}
        </div>
        <h3 className="text-lg font-semibold leading-snug tracking-tight text-white">{t(project.name)}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-ice-300">{t(project.tagline)}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {visible.map((s) => (
            <Chip key={s} tone="dark">
              {s}
            </Chip>
          ))}
          {extra > 0 && <Chip tone="dark">+{extra}</Chip>}
        </div>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
          {ui.projects.open}
          <Icon name="arrowRight" size={16} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
