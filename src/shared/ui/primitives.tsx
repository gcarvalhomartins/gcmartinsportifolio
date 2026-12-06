import { useEffect, useRef, useState, type ReactNode } from 'react'

export function Chip({ children, tone = 'light' }: { children: ReactNode; tone?: 'light' | 'dark' }) {
  const cls =
    tone === 'dark'
      ? 'border-white/15 bg-white/5 text-ice-200'
      : 'border-ice-200 bg-white text-navy-700'
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${cls}`}>
      {children}
    </span>
  )
}

const statusTone = {
  production: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  wip: 'bg-sky-50 text-sky-700 ring-sky-200',
  prototype: 'bg-amber-50 text-amber-700 ring-amber-200',
  study: 'bg-slate-100 text-slate-600 ring-slate-200',
  ended: 'bg-slate-100 text-slate-500 ring-slate-200',
} as const

export function StatusBadge({ status, label }: { status: keyof typeof statusTone; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${statusTone[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}

/** Fade-in leve ao entrar na viewport (respeita prefers-reduced-motion via CSS). */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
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
    <div ref={ref} className={`reveal ${shown ? 'reveal-in' : ''} ${className}`}>
      {children}
    </div>
  )
}

export function Section({
  id,
  eyebrow,
  title,
  tone = 'light',
  children,
  intro,
}: {
  id?: string
  eyebrow?: string
  title: string
  tone?: 'light' | 'ice' | 'dark'
  children: ReactNode
  intro?: string
}) {
  const bg = tone === 'dark' ? 'bg-navy-900 text-white' : tone === 'ice' ? 'bg-ice-50 text-navy-900' : 'bg-white text-navy-900'
  const eyebrowCls = tone === 'dark' ? 'text-accent' : 'text-accent-strong'
  const introCls = tone === 'dark' ? 'text-ice-300' : 'text-slate2-500'
  return (
    <section id={id} className={`${bg} scroll-mt-16 py-20 sm:py-28`}>
      <div className="mx-auto max-w-page px-5 sm:px-8">
        <Reveal>
          {eyebrow && <p className={`mb-3 text-xs font-semibold uppercase tracking-[0.18em] ${eyebrowCls}`}>{eyebrow}</p>}
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
          {intro && <p className={`mt-4 max-w-2xl text-base leading-relaxed ${introCls}`}>{intro}</p>}
        </Reveal>
        <div className="mt-12">{children}</div>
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
 * Moldura padrão de uma demo: painel escuro com título e aviso de dados fictícios.
 * Use como wrapper raiz em cada demo.
 */
export function DemoPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-navy-600/60 bg-navy-900 p-4 text-white shadow-xl shadow-navy-900/20 sm:p-6 ${className}`}>
      {children}
    </div>
  )
}
