import { useI18n } from '@/shared/i18n'
import { profile } from '@/shared/content/profile'
import { sections, useGoToSection } from '@/app/nav'

const tiny = 'text-sm text-ice-200 transition-colors hover:text-accent'

export function Footer() {
  const { ui } = useI18n()
  const goTo = useGoToSection()
  const social = [
    ['GitHub', profile.github],
    ['LinkedIn', profile.linkedin],
    ['Discord', profile.discord],
    ['YouTube', profile.youtube],
  ].filter(([, url]) => url)

  return (
    <footer className="border-t border-white/10 pt-14">
      <div className="mx-auto grid max-w-page gap-12 px-6 pb-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
        <nav aria-label="rodapé" className="flex flex-col items-start gap-1">
          {sections.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => goTo(id)}
              className="text-4xl font-extrabold leading-tight text-white transition-colors hover:text-accent sm:text-5xl"
            >
              {ui.nav[id]}
            </button>
          ))}
        </nav>
        <div>
          <p className="label text-slate2-400">[ {ui.footer.email} ]</p>
          <a className={`${tiny} mt-3 inline-block break-all`} href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        </div>
        <div>
          <p className="label text-slate2-400">[ {ui.footer.social} ]</p>
          <ul className="mt-3 flex flex-col gap-2">
            {social.map(([name, url]) => (
              <li key={name}>
                <a className={tiny} href={url} target="_blank" rel="noopener noreferrer">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-xs text-slate2-500">
        <div className="mx-auto flex max-w-page flex-col gap-1 px-6 sm:flex-row sm:justify-between lg:px-8">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p>{ui.footer.built}</p>
        </div>
      </div>
    </footer>
  )
}
