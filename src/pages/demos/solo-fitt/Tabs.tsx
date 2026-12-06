import { useRef, type KeyboardEvent } from 'react'

export interface TabDef<T extends string> {
  id: T
  label: string
}

/** Abas acessíveis (role=tablist, setas esquerda/direita). */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: TabDef<T>[]
  value: T
  onChange: (id: T) => void
  label: string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length
    if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = tabs.length - 1
    if (next < 0) return
    e.preventDefault()
    onChange(tabs[next].id)
    refs.current[next]?.focus({ preventScroll: true })
  }

  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-white/10 [scrollbar-width:none]">
      {tabs.map((tb, i) => {
        const active = tb.id === value
        return (
          <button
            key={tb.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            role="tab"
            type="button"
            id={`tab-${tb.id}`}
            aria-selected={active}
            aria-controls={`panel-${tb.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tb.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={`-mb-px shrink-0 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors duration-200 sm:px-4 ${
              active ? 'border-violet-400 text-white' : 'border-transparent text-slate2-400 hover:text-ice-200'
            }`}
          >
            {tb.label}
          </button>
        )
      })}
    </div>
  )
}
