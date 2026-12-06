import { useState } from 'react'
import { useI18n } from '@/shared/i18n'
import { Icon, Section } from '@/shared/ui'
import { profile } from '@/shared/content/profile'

export function Contact() {
  const { ui } = useI18n()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const link = 'inline-flex items-center gap-2 text-ice-200 transition-colors hover:text-white'

  return (
    <Section id="contact" eyebrow={ui.contact.eyebrow} title={ui.contact.title} tone="dark" intro={ui.contact.text}>
      <div className="flex flex-col items-start gap-8">
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="break-all text-2xl font-semibold tracking-tight text-white underline decoration-white/20 underline-offset-8 transition-colors hover:decoration-accent sm:text-4xl"
          >
            {profile.email}
          </a>
          <button type="button" onClick={copy} className="btn btn-outline" aria-live="polite">
            <Icon name={copied ? 'check' : 'copy'} size={16} />
            {copied ? ui.contact.copied : ui.contact.copy}
          </button>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <a className={link} href={profile.github} target="_blank" rel="noopener noreferrer">
            <Icon name="github" size={18} /> GitHub
          </a>
          {profile.linkedin && (
            <a className={link} href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              <Icon name="linkedin" size={18} /> LinkedIn
            </a>
          )}
          {profile.youtube && (
            <a className={link} href={profile.youtube} target="_blank" rel="noopener noreferrer">
              <Icon name="youtube" size={18} /> YouTube
            </a>
          )}
          {profile.cv && (
            <a className={link} href={profile.cv} target="_blank" rel="noopener noreferrer">
              <Icon name="file" size={18} /> CV
            </a>
          )}
        </div>
      </div>
    </Section>
  )
}
