import { Icon } from '@/shared/ui'
import { ProjectLogo, hasLogo } from './ProjectLogo'
import type { Project } from './types'

/** Capa do projeto: imagem leve ou ícone sobre gradiente (sem arquivo de imagem). */
export function ProjectCover({ project, className = '' }: { project: Project; className?: string }) {
  const { cover, hue } = project
  if (cover.kind === 'image') {
    return (
      <div className={`theme-dark flex items-center justify-center overflow-hidden bg-black ${className}`}>
        <img
          src={`${import.meta.env.BASE_URL}${cover.src}`}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain"
        />
      </div>
    )
  }
  return (
    <div
      aria-hidden
      className={`theme-dark relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${hue}33 0%, #0F1B33 70%)` }}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <span
        className="relative flex h-24 w-24 items-center justify-center rounded-[26px] border border-white/15 bg-navy-950/70 shadow-[0_0_36px_-8px_currentColor]"
        style={{ color: hue }}
      >
        {hasLogo(project.slug) ? <ProjectLogo slug={project.slug} size={58} /> : <Icon name={cover.icon} size={32} />}
      </span>
    </div>
  )
}
