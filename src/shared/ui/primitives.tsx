import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Etiqueta técnica: retangular, fina, em mono. */
export function Chip({ children, tone = 'light' }: { children: ReactNode; tone?: 'light' | 'dark' }) {
  const cls = tone === 'dark' ? 'border-white/15 bg-white/[.04] text-ice-200' : 'border-white/15 bg-white/[.04] text-ice-200'
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] leading-5 ${cls}`}>
      {children}
    </span>
  )
}

const statusDot = {
  production: '#34D399',
  wip: '#4C86FF',
  prototype: '#FBBF24',
  study: '#8A99B3',
  ended: '#8A99B3',
} as const

/** Status em mono com um ponto colorido; herda a cor do texto do contexto. */
export function StatusBadge({ status, label }: { status: keyof typeof statusDot; label: string }) {
  return (
    <span className="label inline-flex items-center gap-2">
      <span
        aria-hidden
        className="h-1.5 w-1.5 rounded-full"
        style={status === 'ended' ? { border: `1px solid ${statusDot[status]}` } : { background: statusDot[status] }}
      />
      {label}
    </span>
  )
}

/** Fade-in leve ao entrar na viewport (respeita prefers-reduced-motion via CSS). */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal ${shown ? 'reveal-in' : ''} ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  )
}

/**
 * Seção escura com eyebrow neon, título forte e um brilho de canto (só CSS).
 * Conteúdo em coluna única, como num one-pager.
 */
export function Section({
  id,
  index,
  title,
  glow = 'blue',
  children,
  intro,
}: {
  id?: string
  index: string
  title: string
  glow?: 'blue' | 'cyan'
  children: ReactNode
  intro?: string
}) {
  return (
    <section id={id} className={`relative isolate scroll-mt-20 overflow-hidden ${glow === 'blue' ? 'glow-blue' : 'glow-cyan'}`}>
      <div className="relative z-10 mx-auto max-w-page px-6 py-12 sm:py-16 lg:px-8">
        <Reveal>
          <p className="eyebrow">
            {index} · {title}
          </p>
          <h2 className="mt-5 max-w-3xl text-4xl leading-[1.05] sm:text-5xl">{title}</h2>
          {intro && <p className="mt-5 max-w-2xl text-base leading-relaxed text-ice-300">{intro}</p>}
        </Reveal>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  )
}

/** Moldura de celular para demos mobile. */
export function PhoneFrame({ children, width = 300 }: { children: ReactNode; width?: number }) {
  return (
    <div
      className="mx-auto rounded-[2.4rem] border border-white/15 bg-navy-950 p-2.5 shadow-2xl shadow-black/40"
      style={{ width }}
    >
      <div className="relative overflow-hidden rounded-[1.9rem] bg-navy-900" style={{ height: width * 2 }}>
        <div className="absolute left-1/2 top-2 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-black" />
        <div className="h-full overflow-y-auto pt-8 [scrollbar-width:none]">{children}</div>
      </div>
    </div>
  )
}

/** Janela de terminal (header com 3 pontos + corpo mono). */
export function TerminalWindow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-navy-950 shadow-xl shadow-black/30">
      <div className="flex items-center gap-2 border-b border-white/10 bg-navy-800 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-xs text-slate2-400">{title}</span>
      </div>
      <div className="font-mono text-[13px] leading-relaxed text-ice-200">{children}</div>
    </div>
  )
}

/**
 * Moldura padrão de uma demo: painel escuro com bordas retas e título de dados fictícios.
 * Use como wrapper raiz em cada demo.
 */
export function DemoPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-white/10 bg-navy-900 p-4 text-white sm:p-6 ${className}`}>
      {children}
    </div>
  )
}
