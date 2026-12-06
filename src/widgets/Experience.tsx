import { useI18n } from '@/shared/i18n'
import { Chip, Reveal, Section } from '@/shared/ui'
import { experience } from '@/shared/content/profile'

export function Experience() {
  const { t, ui } = useI18n()
  return (
    <Section id="experience" index="02" title={ui.experience.title} glow="blue">
      <ol className="space-y-5">
        {experience.map((job) => (
          <li key={job.company}>
            <Reveal>
              <article className="card p-6 sm:p-8">
                <header className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-2xl">{job.company}</h3>
                    <p className="mt-1 text-sm font-bold text-accent">{t(job.role)}</p>
                  </div>
                  <p className="label text-slate2-400 sm:text-right">
                    {t(job.period)}
                    <br />
                    <span className="normal-case tracking-normal">{job.place}</span>
                  </p>
                </header>
                <ul className="mt-5 space-y-3">
                  {job.bullets.map((b, i) => (
                    <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-ice-300">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-strong" />
                      <span>{t(b)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-2">
                  {job.tags.map((tag) => (
                    <Chip key={tag}>{tag}</Chip>
                  ))}
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  )
}
