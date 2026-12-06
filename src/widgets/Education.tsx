import { useI18n } from '@/shared/i18n'
import { Reveal, Section } from '@/shared/ui'
import { education } from '@/shared/content/profile'

export function Education() {
  const { t, ui } = useI18n()
  return (
    <Section eyebrow={ui.education.eyebrow} title={ui.education.title} tone="ice">
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <div className="h-full rounded-2xl border border-ice-200 bg-white p-6">
            <p className="text-lg font-semibold tracking-tight">{t(education.course)}</p>
            <p className="mt-1 text-sm text-slate2-500">{education.school}</p>
          </div>
        </Reveal>
        <Reveal>
          <div className="h-full rounded-2xl border border-ice-200 bg-white p-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-slate2-500">{ui.education.languages}</p>
            <ul className="mt-3 space-y-2">
              {education.languages.map((l) => (
                <li key={l.name.en} className="flex items-center justify-between text-[15px]">
                  <span>{t(l.name)}</span>
                  <span className="text-slate2-500">{t(l.level)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
