import { useState } from 'react'
import { Chip, DemoPanel, Icon } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { Apuracao } from './Apuracao'
import { Tabs } from './Tabs'
import { Urna } from './Urna'
import { Voters } from './Voters'
import { SEED_CURRENT, SEED_VOTED, SEED_VOTES, TOTAL_VOTERS, pickNext, type VoteCode } from './data'

type TabId = 'urna' | 'apuracao' | 'eleitores'

export default function Demo() {
  const { t } = useI18n()
  const [tab, setTab] = useState<TabId>('urna')
  const [votes, setVotes] = useState<VoteCode[]>(SEED_VOTES)
  const [voted, setVoted] = useState<number[]>(SEED_VOTED)
  const [current, setCurrent] = useState<number | null>(SEED_CURRENT)

  const cast = (code: VoteCode) => {
    if (current === null) return
    const nextVoted = [...voted, current]
    setVotes([...votes, code])
    setVoted(nextVoted)
    setCurrent(pickNext(nextVoted))
  }

  const reset = () => {
    setVotes([])
    setVoted([])
    setCurrent(pickNext([]))
  }

  return (
    <DemoPanel>
      <header className="mb-5 flex flex-wrap items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-accent">
          <Icon name="vote" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold text-white">{t({ pt: 'Urna Eletrônica', en: 'Electronic Voting Machine' })}</h3>
          <p className="text-xs text-slate2-400">{t({ pt: 'Projeto de estudo · dados fictícios', en: 'Study project · fictional data' })}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Chip tone="dark">C#</Chip>
          <Chip tone="dark">.NET Core 3.1</Chip>
        </div>
      </header>

      <Tabs<TabId>
        label={t({ pt: 'Seções da demo', en: 'Demo sections' })}
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'urna', label: t({ pt: 'Urna', en: 'Machine' }) },
          { id: 'apuracao', label: t({ pt: 'Apuração', en: 'Tally' }) },
          { id: 'eleitores', label: t({ pt: 'Eleitores', en: 'Voters' }) },
        ]}
      />

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-5">
        {tab === 'urna' && <Urna current={current} remaining={TOTAL_VOTERS - voted.length} onCast={cast} />}
        {tab === 'apuracao' && <Apuracao votes={votes} onReset={reset} />}
        {tab === 'eleitores' && <Voters voted={voted} current={current} />}
      </div>
    </DemoPanel>
  )
}
