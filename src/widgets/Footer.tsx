import { useI18n } from '@/shared/i18n'
import { profile } from '@/shared/content/profile'

export function Footer() {
  const { ui } = useI18n()
  return (
    <footer className="border-t border-white/10 bg-navy-950 py-8 text-sm text-slate2-400">
      <div className="mx-auto flex max-w-page flex-col gap-2 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <p>{ui.footer.built}</p>
      </div>
    </footer>
  )
}
