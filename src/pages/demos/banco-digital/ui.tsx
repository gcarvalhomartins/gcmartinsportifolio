import { useRef, type KeyboardEvent, type ReactNode } from 'react'

export const ACCENT = '#3DD6A5'

export const inputCls =
  'w-full rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm text-white placeholder:text-slate2-400 transition-colors duration-150 hover:border-white/25 focus-visible:outline-accent aria-[invalid=true]:border-rose-400/70'
export const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-ice-200 transition-colors duration-150 hover:border-white/40 hover:bg-white/5 focus-visible:outline-accent'
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-navy-950 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-accent'

export function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-ice-300">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="mt-1 text-xs text-rose-300">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-msg`} className="mt-1 text-xs text-slate2-400">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export interface TabItem<K extends string> {
  key: K
  label: string
}

/** Abas acessíveis (role=tablist) com navegação por setas. */
export function Tabs<K extends string>({
  items,
  value,
  onChange,
  label,
  idPrefix,
}: {
  items: TabItem<K>[]
  value: K
  onChange: (k: K) => void
  label: string
  idPrefix: string
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const onKey = (e: KeyboardEvent, i: number) => {
    let n = -1
    if (e.key === 'ArrowRight') n = (i + 1) % items.length
    else if (e.key === 'ArrowLeft') n = (i - 1 + items.length) % items.length
    else if (e.key === 'Home') n = 0
    else if (e.key === 'End') n = items.length - 1
    if (n < 0) return
    e.preventDefault()
    onChange(items[n].key)
    refs.current[n]?.focus({ preventScroll: true })
  }
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-navy-950/60 p-1">
      {items.map((it, i) => {
        const on = it.key === value
        return (
          <button
            key={it.key}
            ref={(el) => {
              refs.current[i] = el
            }}
            role="tab"
            id={`${idPrefix}-tab-${it.key}`}
            aria-selected={on}
            aria-controls={`${idPrefix}-panel-${it.key}`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(it.key)}
            onKeyDown={(e) => onKey(e, i)}
            className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-accent ${
              on ? 'bg-white/10 text-white' : 'text-slate2-400 hover:text-ice-200'
            }`}
          >
            {it.label}
          </button>
        )
      })}
    </div>
  )
}
