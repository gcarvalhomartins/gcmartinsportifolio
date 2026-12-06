import { useMemo, useRef, useState } from 'react'
import { DemoPanel, Chip, Icon } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { Admin, type AdminApi } from './Admin'
import { Apuracao } from './Apuracao'
import { Infra } from './Infra'
import { Votar } from './Votar'
import { BASE_BALLOTS, seedCandidatos, seedCategorias, seedTally, type Candidato, type Categoria } from './data'
import { ACCENT, Tabs } from './ui'

type TabKey = 'votar' | 'apuracao' | 'admin'

export default function Demo() {
  const { t } = useI18n()
  const [tab, setTab] = useState<TabKey>('votar')
  const [cats, setCats] = useState<Categoria[]>(seedCategorias)
  const [cands, setCands] = useState<Candidato[]>(seedCandidatos)
  const base = useMemo(seedTally, [])
  const [extra, setExtra] = useState<Record<number, number>>({})
  const [sent, setSent] = useState(0)
  const [mine, setMine] = useState<Record<number, number>>({})
  const [log, setLog] = useState('')
  const nextId = useRef(10000)

  const tally = useMemo(() => {
    const out = { ...base }
    for (const [k, v] of Object.entries(extra)) out[Number(k)] = (out[Number(k)] ?? 0) + v
    return out
  }, [base, extra])

  const submit = (picks: Record<number, number>) => {
    setExtra((e) => {
      const n = { ...e }
      for (const id of Object.values(picks)) n[id] = (n[id] ?? 0) + 1
      return n
    })
    setMine(picks)
    setSent((n) => n + 1)
  }

  const api: AdminApi = {
    addCat: (nome) => {
      setCats((c) => [...c, { id: nextId.current++, pt: nome, en: nome }])
      setLog('POST /categoria → 201')
    },
    renameCat: (id, nome) => {
      setCats((c) => c.map((x) => (x.id === id ? { ...x, pt: nome, en: nome } : x)))
      setLog(`PUT /categoria/${id} → 200`)
    },
    delCat: (id) => {
      setCats((c) => c.filter((x) => x.id !== id))
      setCands((c) => c.filter((x) => x.categoriaId !== id))
      setLog(`DELETE /categoria/${id} → 204`)
    },
    addCand: (catId, nome) => {
      setCands((c) => [...c, { id: nextId.current++, nome, categoriaId: catId }])
      setLog('POST /candidato → 201')
    },
    renameCand: (id, nome) => {
      setCands((c) => c.map((x) => (x.id === id ? { ...x, nome } : x)))
      setLog(`PUT /candidato/${id} → 200`)
    },
    delCand: (id) => {
      setCands((c) => c.filter((x) => x.id !== id))
      setLog(`DELETE /candidato/${id} → 204`)
    },
  }

  const tabs = [
    { key: 'votar' as const, label: t({ pt: 'Votar', en: 'Vote' }) },
    { key: 'apuracao' as const, label: t({ pt: 'Apuração', en: 'Results' }) },
    { key: 'admin' as const, label: 'Admin' },
  ]

  const panel = (k: TabKey) => ({
    role: 'tabpanel' as const,
    id: `dv-panel-${k}`,
    'aria-labelledby': `dv-tab-${k}`,
    hidden: tab !== k,
    className: 'mt-5',
  })

  return (
    <DemoPanel>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5" style={{ color: ACCENT }}>
            <Icon name="vote" size={18} />
          </span>
          <div>
            <h3 className="text-base font-semibold text-white">{t({ pt: 'Destaques do acampamento', en: 'Camp highlights' })}</h3>
            <p className="font-mono text-xs text-slate2-400">Diflen Votation</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            {t({ pt: 'Modo intranet · offline', en: 'Intranet mode · offline' })}
          </span>
          <Chip tone="dark">Node 20</Chip>
          <Chip tone="dark">PostgreSQL 14</Chip>
          <Chip tone="dark">Nginx</Chip>
        </div>
      </header>

      <Tabs items={tabs} value={tab} onChange={setTab} label={t({ pt: 'Seções', en: 'Sections' })} idPrefix="dv" />

      <div {...panel('votar')}>
        <Votar cats={cats} cands={cands} sentCount={sent} onSubmit={submit} onGoApuracao={() => setTab('apuracao')} />
      </div>
      <div {...panel('apuracao')}>
        <Apuracao cats={cats} cands={cands} tally={tally} ballots={BASE_BALLOTS + sent} mine={mine} />
      </div>
      <div {...panel('admin')}>
        <Admin cats={cats} cands={cands} api={api} log={log} />
      </div>

      <div className="mt-6">
        <Infra />
      </div>
    </DemoPanel>
  )
}
