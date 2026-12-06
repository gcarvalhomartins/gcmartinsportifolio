import { useI18n } from '@/shared/i18n'
import { Chip, Reveal, Section } from '@/shared/ui'
import { experience } from '@/shared/content/profile'

export function Experience() {
  const { t, ui } = useI18n()
  return (
    <Section id="experience" eyebrow={ui.experience.eyebrow} title={ui.experience.title} tone="ice">
      <ol className="relative space-y-6 border-l border-ice-300 pl-6 sm:pl-10">
        {experience.map((job) => (
          <li key={job.company} className="relative">
            <span
              aria-hidden
              className="absolute -left-[1.95rem] top-7 h-3 w-3 rounded-full border-2 border-ice-50 bg-accent-strong sm:-left-[2.95rem]"
            />
            <Reveal>
              <article className="rounded-2xl border border-ice-200 bg-white p-6 sm:p-8">
                <header className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">{job.company}</h3>
                    <p className="text-sm font-medium text-accent-strong">{t(job.role)}</p>
                  </div>
                  <p className="text-sm text-slate2-500">
                    {t(job.period)} · {job.place}
                  </p>
                </header>
                <ul className="mt-5 space-y-3">
                  {job.bullets.map((b, i) => (
                    <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-slate2-600">
                      <span aria-hidden className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-navy-500" />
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
