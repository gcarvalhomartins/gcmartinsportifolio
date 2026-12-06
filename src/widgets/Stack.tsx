import { useI18n } from '@/shared/i18n'
import { Chip, Reveal, Section } from '@/shared/ui'
import { skills } from '@/shared/content/profile'

export function Stack() {
  const { t, ui } = useI18n()
  return (
    <Section id="stack" index="03" title={ui.stack.title} glow="cyan">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((g) => (
          <Reveal key={g.items[0]}>
            <div className="card h-full p-6">
              <h3 className="label !font-semibold text-accent">{t(g.title)}</h3>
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
