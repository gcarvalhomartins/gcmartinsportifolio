import { Icon } from '@/shared/ui'
import type { Project } from './types'

/** Capa do projeto: imagem leve ou ícone sobre gradiente (sem arquivo de imagem). */
export function ProjectCover({ project, className = '' }: { project: Project; className?: string }) {
  const { cover, hue } = project
  if (cover.kind === 'image') {
    return (
      <div className={`flex items-center justify-center overflow-hidden bg-black ${className}`}>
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
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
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
        className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-navy-900/60"
        style={{ color: hue }}
      >
        <Icon name={cover.icon} size={30} />
      </span>
    </div>
  )
}
