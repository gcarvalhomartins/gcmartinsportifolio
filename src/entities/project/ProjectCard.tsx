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
      className="card card-hover group flex h-full flex-col overflow-hidden"
    >
      <div className="relative">
        <ProjectCover project={project} className="aspect-[16/9] w-full" />
        <div className="theme-dark absolute right-3 top-3 flex gap-1.5">
          {project.categories.slice(0, 2).map((c) => (
            <span key={c} className="rounded-md bg-white px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-navy-950">
              {ui.category[c]}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 text-ice-300">
          <StatusBadge status={project.status} label={ui.status[project.status]} />
        </div>
        <h3 className="text-xl font-extrabold leading-snug text-white">{t(project.name)}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-ice-300">{t(project.tagline)}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {visible.map((s) => (
            <Chip key={s} tone="dark">
              {s}
            </Chip>
          ))}
          {extra > 0 && <Chip tone="dark">+{extra}</Chip>}
        </div>
        <span className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-bold text-accent">
          {ui.projects.open}
          <Icon name="arrowRight" size={16} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
