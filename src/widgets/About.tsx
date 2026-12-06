import { useI18n } from '@/shared/i18n'
import { Reveal, Section } from '@/shared/ui'
import { experience, profile, stats, summary } from '@/shared/content/profile'

export function About() {
  const { t, ui } = useI18n()
  return (
    <Section id="about" index="01" title={ui.about.title} glow="cyan">
      <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <Reveal>
          <p className="text-xl font-bold leading-snug text-white sm:text-2xl">{t(summary)}</p>
          <a className="btn btn-primary mt-8" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            {ui.hero.ctaContact}
          </a>
        </Reveal>

        {/* tabela de trajetória, como na referência */}
        <Reveal delay={100}>
          <p className="label text-slate2-400">{ui.experience.eyebrow}</p>
          <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
            {experience.map((job) => (
              <li key={job.company} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 py-4 sm:grid-cols-[7rem_1fr_auto]">
                <span className="font-extrabold text-white">{job.company}</span>
                <span className="order-3 col-span-2 text-sm text-slate2-400 sm:order-none sm:col-span-1">{t(job.role)}</span>
                <span className="text-right font-mono text-xs text-slate2-400">{t(job.period)}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <Reveal>
        <dl className="mt-12 grid grid-cols-2 gap-y-8 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.value} className={`pr-4 ${i > 0 ? 'lg:border-l lg:border-white/10 lg:pl-8' : ''}`}>
              <dt className="text-neon block pb-1 text-3xl font-extrabold leading-none sm:text-4xl">{s.value}</dt>
              <dd className="mt-3 text-sm leading-snug text-slate2-400">{t(s.label)}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Section>
  )
}
