import { useRef } from 'react'
import { useI18n } from '@/shared/i18n'
import { Icon } from '@/shared/ui'
import { heroTech, pitch, profile } from '@/shared/content/profile'
import { useGoToSection } from '@/app/nav'

/** Selos de tecnologia ao redor do retrato (cor própria no fundo). */
const techBadges: Record<string, string> = {
  Golang: 'bg-[#00ADD8] text-[#060B16]',
  TypeScript: 'bg-[#3178C6] text-snow',
  React: 'bg-[#61DAFB] text-[#060B16]',
  AWS: 'bg-[#FF9900] text-[#060B16]',
}
const badgePos = ['left-0 top-[30%]', 'right-0 top-[16%]', 'left-3 top-[58%]', 'right-1 top-[46%]']
// quanto cada selo acompanha o mouse (px em x e y); valores e sinais diferentes dão profundidade
const badgeDrift: [number, number][] = [
  [26, 14],
  [-22, 18],
  [18, -16],
  [-28, 12],
]

const socialLink = 'inline-flex items-center gap-2 text-ice-200 transition-colors hover:text-accent'

export function Hero() {
  const { t, ui } = useI18n()
  const goTo = useGoToSection()
  const figure = useRef<HTMLElement>(null)

  /** Guarda a posição do mouse (-1..1) no retrato; os selos usam isso para se deslocar um pouco. */
  const trackPointer = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !figure.current) return
    const r = figure.current.getBoundingClientRect()
    figure.current.style.setProperty('--mx', String(((e.clientX - r.left) / r.width) * 2 - 1))
    figure.current.style.setProperty('--my', String(((e.clientY - r.top) / r.height) * 2 - 1))
  }
  const resetPointer = () => {
    figure.current?.style.setProperty('--mx', '0')
    figure.current?.style.setProperty('--my', '0')
  }

  return (
    <section id="top" className="relative isolate overflow-hidden">
      <div className="mx-auto grid max-w-page items-end gap-10 px-6 pt-28 lg:min-h-[100svh] lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:pt-32">
        <div className="relative z-10 pb-6 lg:pb-[clamp(6rem,10vw,9rem)]">
          <p className="eyebrow animate-fade-up">{profile.name}</p>
          <h1 className="animate-fade-up mt-6 text-[2.1rem] font-extrabold uppercase leading-[1.04] [animation-delay:90ms] sm:text-5xl lg:text-[3.25rem]">
            <span className="text-neon">Forward Deployed Engineer</span>
            <br />
            {ui.hero.role2}
          </h1>
          <p className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-ice-300 [animation-delay:180ms] sm:text-lg">{t(pitch)}</p>

          <ul className="animate-fade-up mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm [animation-delay:260ms]">
            <li>
              <a className={socialLink} href={profile.github} target="_blank" rel="noopener noreferrer">
                <Icon name="github" size={18} /> GitHub
              </a>
            </li>
            {profile.linkedin && (
              <li>
                <a className={socialLink} href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                  <Icon name="linkedin" size={18} /> LinkedIn
                </a>
              </li>
            )}
            {profile.discord && (
              <li>
                <a className={socialLink} href={profile.discord} target="_blank" rel="noopener noreferrer">
                  <Icon name="discord" size={18} /> Discord
                </a>
              </li>
            )}
            {profile.youtube && (
              <li>
                <a className={socialLink} href={profile.youtube} target="_blank" rel="noopener noreferrer">
                  <Icon name="youtube" size={18} /> YouTube
                </a>
              </li>
            )}
          </ul>

          <div className="animate-fade-up mt-9 flex flex-wrap items-center gap-3 [animation-delay:340ms]">
            <button type="button" className="btn btn-primary" onClick={() => goTo('projects')}>
              {ui.hero.ctaProjects}
              <Icon name="arrowRight" size={16} className="rotate-90" />
            </button>
            <a className="btn btn-outline" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              {ui.hero.ctaContact}
            </a>
          </div>
        </div>

        {/* retrato recortado sobre um disco azul, com selos coloridos */}
        <figure
          ref={figure}
          onPointerMove={trackPointer}
          onPointerLeave={resetPointer}
          className="animate-fade-up relative z-10 mx-auto w-full max-w-sm self-end [animation-delay:140ms] lg:ml-auto lg:max-w-[28rem]"
          style={{ '--mx': 0, '--my': 0 } as React.CSSProperties}
        >
          <div
            aria-hidden
            className="absolute left-1/2 top-[4%] aspect-square w-[96%] -translate-x-1/2 rounded-full shadow-[0_0_70px_-24px_rgba(76,134,255,.45)]"
            style={{
              background:
                'radial-gradient(circle at 28% 22%, #2A63C9 0%, #1D4AA3 26%, #143585 50%, #0E2562 74%, #0A1743 100%)',
            }}
          />
          <img
            src={`${import.meta.env.BASE_URL}${profile.photo}`}
            width={640}
            height={932}
            alt={profile.name}
            // React 18 ainda não conhece `fetchPriority`; o atributo em minúsculas funciona.
            {...({ fetchpriority: 'high' } as Record<string, string>)}
            decoding="async"
            className="relative block h-auto w-full [mask-image:linear-gradient(to_bottom,#000_86%,transparent)]"
          />
          {heroTech.filter((x) => x in techBadges).map((tech, i) => (
            // o wrapper se desloca com o mouse (suave); o selo interno cresce ao passar o mouse sobre ele
            <span
              key={tech}
              className={`absolute hidden transition-transform duration-300 ease-out motion-reduce:transform-none sm:block ${badgePos[i]}`}
              style={{
                transform: `translate(calc(var(--mx) * ${badgeDrift[i][0]}px), calc(var(--my) * ${badgeDrift[i][1]}px))`,
              }}
            >
              <span
                className={`block cursor-default rounded-full px-4 py-1.5 font-mono text-xs font-bold shadow-lg shadow-black/40 ring-1 ring-white/30 transition-transform duration-200 hover:scale-110 ${techBadges[tech]}`}
              >
                {tech}
              </span>
            </span>
          ))}
        </figure>
      </div>

      {/* nome gigante sobre o retrato, esmaecendo para baixo; alinhado ao mesmo container dos títulos */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-20 select-none">
        <p
          className="mx-auto max-w-page whitespace-nowrap bg-gradient-to-b from-white/75 via-white/30 to-transparent bg-clip-text px-6 text-left font-extrabold uppercase leading-[0.82] tracking-tighter text-transparent lg:px-8"
          style={{ fontSize: 'min(8.6vw, 7.4rem)' }}
        >
          {profile.name}
        </p>
      </div>
    </section>
  )
}
