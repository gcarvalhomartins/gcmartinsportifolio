import { useRef, useState, type KeyboardEvent } from 'react'
import { DemoPanel } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import Painel from './Painel'
import Faturamento from './Faturamento'

type Tab = 'dash' | 'billing'

export default function Demo() {
  const { t } = useI18n()
  const [tab, setTab] = useState<Tab>('dash')
  const refs = useRef<Record<Tab, HTMLButtonElement | null>>({ dash: null, billing: null })
  const tabs: { id: Tab; label: string }[] = [
    { id: 'dash', label: t({ pt: 'Painel', en: 'Dashboard' }) },
    { id: 'billing', label: t({ pt: 'Faturamento → SAP', en: 'Billing → SAP' }) },
  ]

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next: Tab = tab === 'dash' ? 'billing' : 'dash'
    setTab(next)
    refs.current[next]?.focus({ preventScroll: true })
  }

  return (
    <DemoPanel>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="ERP" onKeyDown={onKey} className="inline-flex rounded-full border border-white/10 bg-white/[0.03] p-1">
          {tabs.map((x) => (
            <button
              key={x.id}
              ref={(el) => {
                refs.current[x.id] = el
              }}
              id={`erp-tab-${x.id}`}
              role="tab"
              type="button"
              aria-selected={tab === x.id}
              aria-controls={`erp-panel-${x.id}`}
              tabIndex={tab === x.id ? 0 : -1}
              onClick={() => setTab(x.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
                tab === x.id ? 'bg-white text-navy-900' : 'text-ice-300 hover:text-white'
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>
        <p className="font-mono text-xs text-slate2-400">NestJS · PostgreSQL · BullMQ · SAP B1</p>
      </div>
      <div role="tabpanel" id={`erp-panel-${tab}`} aria-labelledby={`erp-tab-${tab}`}>
        {tab === 'dash' ? <Painel /> : <Faturamento />}
      </div>
      <p className="mt-5 text-xs text-slate2-400">
        {t({ pt: 'Dados fictícios — case de cliente anonimizado.', en: 'Fictional data — anonymized client case.' })}
      </p>
    </DemoPanel>
  )
}
