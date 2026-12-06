import { useI18n } from '@/shared/i18n'
import { Icon } from '@/shared/ui'
import { heroTech, pitch, profile } from '@/shared/content/profile'
import { useGoToSection } from '@/app/nav'

export function Hero() {
  const { t, ui } = useI18n()
  const goTo = useGoToSection()

  return (
    <section className="relative isolate overflow-hidden bg-navy-900 text-white">
      {/* fundo: grade sutil + brilho radial, só CSS */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(rgba(124,180,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(124,180,255,.06) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, #000 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, #000 30%, transparent 75%)',
        }}
      />
      <div
        aria-hidden
        className="absolute -right-40 -top-40 -z-10 h-[34rem] w-[34rem] rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(circle, #2A4380 0%, transparent 70%)' }}
      />

      <div className="mx-auto grid min-h-[100svh] max-w-page items-center gap-12 px-5 pb-20 pt-28 sm:px-8 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="animate-fade-up">
          <p className="mb-5 text-sm font-medium tracking-wide text-accent">{ui.hero.hello}</p>
          <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            {profile.name}
          </h1>
          <p className="mt-5 text-xl font-medium text-ice-200 sm:text-2xl">{ui.hero.role}</p>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-ice-300 sm:text-lg">{t(pitch)}</p>

          <ul className="mt-6 flex flex-wrap gap-2" aria-label="tech">
            {heroTech.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-white/15 px-3 py-1 font-mono text-xs text-ice-200"
              >
                {tech}
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-primary" onClick={() => goTo('projects')}>
              {ui.hero.ctaProjects}
              <Icon name="arrowRight" size={16} />
            </button>
            <button type="button" className="btn btn-outline" onClick={() => goTo('contact')}>
              {ui.hero.ctaContact}
            </button>
          </div>

          <p className="mt-10 flex items-center gap-2 text-sm text-slate2-400">
            <Icon name="pin" size={16} />
            {ui.hero.location}
          </p>
        </div>

        <div className="mx-auto w-full max-w-xs animate-fade-up [animation-delay:120ms] lg:max-w-sm">
          <div className="relative">
            <div aria-hidden className="absolute -inset-3 rounded-[2rem] border border-white/10" />
            <img
              src={`${import.meta.env.BASE_URL}${profile.photo}`}
              width={460}
              height={460}
              alt={profile.name}
              // React 18 ainda não conhece `fetchPriority`; o atributo em minúsculas funciona.
              {...({ fetchpriority: 'high' } as Record<string, string>)}
              decoding="async"
              className="relative aspect-square w-full rounded-[1.6rem] object-cover shadow-2xl shadow-black/40"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
