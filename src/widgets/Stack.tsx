import { useI18n } from '@/shared/i18n'
import { Chip, Reveal, Section } from '@/shared/ui'
import { skills } from '@/shared/content/profile'

export function Stack() {
  const { t, ui } = useI18n()
  return (
    <Section id="stack" eyebrow={ui.stack.eyebrow} title={ui.stack.title}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((g) => (
          <Reveal key={g.items[0]}>
            <div className="h-full rounded-2xl border border-ice-200 p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate2-500">{t(g.title)}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
