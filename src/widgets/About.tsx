import { useI18n } from '@/shared/i18n'
import { Reveal, Section } from '@/shared/ui'
import { stats, summary } from '@/shared/content/profile'

export function About() {
  const { t, ui } = useI18n()
  return (
    <Section id="about" eyebrow={ui.about.eyebrow} title={ui.about.title}>
      <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <Reveal>
          <p className="text-lg leading-relaxed text-slate2-600 sm:text-xl">{t(summary)}</p>
        </Reveal>
        <Reveal>
          <dl className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div key={s.value} className="rounded-2xl border border-ice-200 bg-ice-50 p-5">
                <dt className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">{s.value}</dt>
                <dd className="mt-1 text-sm leading-snug text-slate2-500">{t(s.label)}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  )
}
