import { Component, Suspense, useEffect, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useI18n } from '@/shared/i18n'
import { Chip, Icon, Reveal, StatusBadge } from '@/shared/ui'
import { FlowDiagram, ProjectLogo, hasLogo, projectBySlug, projects } from '@/entities/project'
import { demos } from './demos/registry'

/** Evita que um erro dentro de uma demo derrube a página inteira. */
class DemoBoundary extends Component<{ children: ReactNode; label: string }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed) {
      return <p className="rounded-2xl border border-white/10 p-6 text-sm text-ice-300">{this.props.label}</p>
    }
    return this.props.children
  }
}

function DemoFallback() {
  return (
    <div className="flex h-72 items-center justify-center rounded-2xl border border-white/10 bg-navy-800/40" role="status">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-accent" />
    </div>
  )
}

export function ProjectPage() {
  const { slug } = useParams()
  const { t, ui } = useI18n()
  const project = projectBySlug(slug)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  useEffect(() => {
    if (project) document.title = `${t(project.name)} | Gabriel Martins`
  }, [project, t])

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-navy-900 px-5 text-center text-white">
        <p>{ui.projects.notFound}</p>
        <Link to="/" className="btn btn-primary">
          {ui.projects.back}
        </Link>
      </div>
    )
  }

  const Demo = demos[project.slug]
  const idx = projects.findIndex((p) => p.slug === project.slug)
  const next = projects[(idx + 1) % projects.length]

  return (
    <>
      {/* topo */}
      <section className="relative isolate overflow-hidden pb-10 pt-28">
        <div aria-hidden className="absolute -right-32 -top-10 -z-10 h-[26rem] w-[26rem] rounded-full bg-accent-strong/25 blur-[100px]" />
        <div className="mx-auto max-w-page px-6 lg:px-8">
          <Link to="/" state={{ scrollTo: 'projects' }} className="inline-flex items-center gap-2 text-sm font-semibold text-ice-300 hover:text-accent">
            <Icon name="arrowLeft" size={16} />
            {ui.projects.back}
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-ice-300">
            <StatusBadge status={project.status} label={ui.status[project.status]} />
            {project.categories.map((c) => (
              <Chip key={c} tone="dark">
                {ui.category[c]}
              </Chip>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-5">
            {hasLogo(project.slug) && (
              <span
                className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-navy-950/70 sm:flex"
                style={{ color: project.hue }}
              >
                <ProjectLogo slug={project.slug} size={38} />
              </span>
            )}
            <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">{t(project.name)}</h1>
          </div>
          <p className="mt-5 max-w-2xl text-lg text-ice-300">{t(project.tagline)}</p>
        </div>
      </section>

      {/* demo */}
      <section className="pb-20 pt-4" aria-labelledby="demo-title">
        <div className="mx-auto max-w-page px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="demo-title" className="eyebrow !text-xs">
              {ui.projects.demoTitle}
            </h2>
            <p className="text-xs text-slate2-400">{ui.projects.demoNote}</p>
          </div>
          {Demo ? (
            <div className="theme-dark">
              <DemoBoundary label={ui.projects.notFound}>
                <Suspense fallback={<DemoFallback />}>
                  <Demo />
                </Suspense>
              </DemoBoundary>
            </div>
          ) : null}
        </div>
      </section>

      {/* visão geral */}
      <section className="relative isolate overflow-hidden border-t border-white/10 py-12 sm:py-16 glow-cyan">
        <div className="relative z-10 mx-auto grid max-w-page gap-12 px-6 lg:grid-cols-[1.5fr_1fr] lg:px-8">
          <Reveal>
            <h2 className="text-3xl sm:text-4xl">{ui.projects.overview}</h2>
            <p className="mt-4 text-lg leading-relaxed text-ice-300">{t(project.summary)}</p>

            <h3 className="mt-10 text-2xl sm:text-3xl">{ui.projects.highlights}</h3>
            <ul className="mt-5 space-y-3">
              {project.highlights.map((h, i) => (
                <li key={i} className="flex gap-3 leading-relaxed text-ice-300">
                  <Icon name="check" size={18} className="mt-1 shrink-0 text-accent" />
                  <span>{t(h)}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal>
            <aside className="card p-6">
              <dl className="space-y-5 text-sm">
                <div>
                  <dt className="label !font-semibold text-accent">{ui.projects.role}</dt>
                  <dd className="mt-1.5 text-base text-white">{t(project.role)}</dd>
                </div>
                <div>
                  <dt className="label !font-semibold text-accent">{ui.projects.status}</dt>
                  <dd className="mt-1.5 text-ice-200">
                    <StatusBadge status={project.status} label={ui.status[project.status]} />
                  </dd>
                </div>
                <div>
                  <dt className="label !font-semibold text-accent">{ui.projects.stack}</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {project.stack.map((s) => (
                      <Chip key={s}>{s}</Chip>
                    ))}
                  </dd>
                </div>
                {project.repos && (
                  <div>
                    <dt className="label !font-semibold text-accent">{ui.projects.repo}</dt>
                    <dd className="mt-2 flex flex-col gap-2">
                      {project.repos.map((r) => (
                        <a
                          key={r.url}
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 break-all font-semibold text-ice-200 hover:text-accent"
                        >
                          <Icon name="github" size={16} />
                          {r.label}
                          <Icon name="external" size={14} />
                        </a>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </aside>
          </Reveal>
        </div>
      </section>

      {/* arquitetura */}
      <section className="border-t border-white/10 py-12 sm:py-16">
        <div className="mx-auto max-w-page px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-baseline gap-3">
            <h2 className="text-3xl sm:text-4xl">{ui.projects.architecture}</h2>
            {project.illustrative && <span className="text-xs font-medium text-slate2-400">· {ui.projects.illustrative}</span>}
          </div>
          <FlowDiagram steps={project.flow} />
        </div>
      </section>

      {/* próximo */}
      <section className="border-t border-white/10 py-12">
        <div className="mx-auto flex max-w-page items-center justify-between gap-4 px-6 lg:px-8">
          <Link to="/" state={{ scrollTo: 'projects' }} className="btn btn-outline">
            <Icon name="arrowLeft" size={16} />
            {ui.projects.title}
          </Link>
          <Link to={`/projetos/${next.slug}`} className="group flex items-center gap-3 text-right">
            <span>
              <span className="label block text-slate2-400">{ui.projects.next}</span>
              <span className="block text-lg font-extrabold text-white">{t(next.name)}</span>
            </span>
            <Icon name="arrowRight" className="text-accent transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </>
  )
}
