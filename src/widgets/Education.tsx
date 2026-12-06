import { useI18n } from '@/shared/i18n'
import { Reveal, Section } from '@/shared/ui'
import { education } from '@/shared/content/profile'

export function Education() {
  const { t, ui } = useI18n()
  return (
    <Section index="05" title={ui.education.title} glow="cyan">
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <div className="card h-full p-6 sm:p-8">
            <p className="text-2xl font-extrabold leading-tight text-white">{t(education.course)}</p>
            <p className="mt-2 text-sm text-slate2-400">{education.school}</p>
          </div>
        </Reveal>
        <Reveal>
          <div className="card h-full p-6 sm:p-8">
            <p className="label !font-semibold text-accent">{ui.education.languages}</p>
            <ul className="mt-3 divide-y divide-white/10">
              {education.languages.map((l) => (
                <li key={l.name.en} className="flex items-center justify-between py-2.5 text-[15px]">
                  <span className="text-white">{t(l.name)}</span>
                  <span className="text-slate2-400">{t(l.level)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
