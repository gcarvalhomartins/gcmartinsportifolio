import { useState } from 'react'
import { DemoPanel, Chip, Icon } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { CadastroTab } from './CadastroTab'
import { ContaTab } from './ContaTab'
import { Diagram } from './Diagram'
import { OperacoesTab, type Posting } from './OperacoesTab'
import { seedContas, seedLedgers, type Conta, type Ledger, type Tx } from './data'
import { ACCENT, Tabs } from './ui'

type TabKey = 'conta' | 'ops' | 'cadastro'

const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Demo() {
  const { t } = useI18n()
  const [tab, setTab] = useState<TabKey>('conta')
  const [contas, setContas] = useState<Conta[]>(seedContas)
  const [ledgers, setLedgers] = useState<Record<string, Ledger>>(seedLedgers)
  const [activeId, setActiveId] = useState('c-pf')
  const [seq, setSeq] = useState(1000)

  const conta = contas.find((c) => c.id === activeId) ?? contas[0]
  const ledger = ledgers[conta.id]

  const post = (entries: Posting[]) => {
    const next = { ...ledgers }
    let id = seq
    for (const e of entries) {
      const tx: Tx = { id: id++, date: todayIso(), tipo: e.tipo, desc: e.desc, cents: e.cents }
      const l = next[e.accId]
      next[e.accId] = { ...l, txs: [...l.txs, tx] }
    }
    setLedgers(next)
    setSeq(id)
  }

  const register = (c: Omit<Conta, 'id' | 'agencia' | 'numero'>): Conta => {
    const n = contas.length
    const created: Conta = { ...c, id: `c-${n + 1}`, agencia: '0001', numero: `${String(30000 + n * 4817).slice(0, 5)}-${n % 10}` }
    setContas([...contas, created])
    setLedgers({ ...ledgers, [created.id]: { opening: 0, txs: [] } })
    return created
  }

  const tabs = [
    { key: 'conta' as const, label: t({ pt: 'Conta', en: 'Account' }) },
    { key: 'ops' as const, label: t({ pt: 'Operações', en: 'Operations' }) },
    { key: 'cadastro' as const, label: t({ pt: 'Cadastro', en: 'Sign-up' }) },
  ]

  return (
    <DemoPanel>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5" style={{ color: ACCENT }}>
            <Icon name="bank" size={18} />
          </span>
          <div>
            <h3 className="text-base font-semibold text-white">{t({ pt: 'Banco digital', en: 'Digital bank' })}</h3>
            <p className="font-mono text-xs text-slate2-400">API · Domain</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Chip tone="dark">C# · .NET 6</Chip>
          <Chip tone="dark">EF Core 6</Chip>
          <Chip tone="dark">SQL Server</Chip>
          <Chip tone="dark">Swagger</Chip>
        </div>
      </header>

      <Tabs items={tabs} value={tab} onChange={setTab} label={t({ pt: 'Seções', en: 'Sections' })} idPrefix="bd" />

      {tab !== 'cadastro' && (
        <div role="group" aria-label={t({ pt: 'Conta ativa', en: 'Active account' })} className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate2-400">{t({ pt: 'Conta', en: 'Account' })}</span>
          {contas.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={c.id === conta.id}
              onClick={() => setActiveId(c.id)}
              className={`max-w-[14rem] truncate rounded-full border px-3 py-1 text-xs transition-colors duration-150 focus-visible:outline-accent ${
                c.id === conta.id ? 'border-white/40 bg-white/10 text-white' : 'border-white/10 text-slate2-400 hover:text-ice-200'
              }`}
            >
              <span className="mr-1.5 font-semibold" style={{ color: ACCENT }}>
                {c.tipo}
              </span>
              {c.nome}
            </button>
          ))}
        </div>
      )}

      <div role="tabpanel" id={`bd-panel-${tab}`} aria-labelledby={`bd-tab-${tab}`} className="mt-5">
        {tab === 'conta' && <ContaTab ledger={ledger} />}
        {tab === 'ops' && <OperacoesTab conta={conta} contas={contas} ledger={ledger} onPost={post} />}
        {tab === 'cadastro' && <CadastroTab contas={contas} onRegister={register} />}
      </div>

      <div className="mt-6">
        <Diagram />
      </div>
    </DemoPanel>
  )
}
