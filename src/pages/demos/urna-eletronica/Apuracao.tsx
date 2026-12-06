import { useState } from 'react'
import { BarChart } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { TOTAL_VOTERS, hash8, pct, tally, type VoteCode } from './data'

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-white/10 bg-white/[0.03] p-4 ${className}`}>{children}</div>
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <p className="text-xs text-slate2-400">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-slate2-400">{hint}</p>}
    </Card>
  )
}

const dots = (left: string, width: number) => left + ' ' + '.'.repeat(Math.max(width - left.length - 1, 2)) + ' '

export function Apuracao({ votes, onReset }: { votes: VoteCode[]; onReset: () => void }) {
  const { t } = useI18n()
  const [confirming, setConfirming] = useState(false)
  const tl = tally(votes)

  const data = [
    ...tl.perCandidate.map((c) => ({ label: `${c.candidate.number} · ${c.candidate.name.split(' ')[0]}`, value: c.count, color: c.candidate.color })),
    { label: t({ pt: 'Brancos', en: 'Blank' }), value: tl.blank, color: '#B9C8DD' },
    { label: t({ pt: 'Nulos', en: 'Null' }), value: tl.nulls, color: '#5B6B86' },
  ]

  const bulletinBody = [
    ...tl.perCandidate.map(
      (c) => `${dots(`${c.candidate.number} ${c.candidate.name}`, 24)}${String(c.count).padStart(3)} ${pct(c.count, tl.total).padStart(6)}`,
    ),
    `${dots(t({ pt: 'Brancos', en: 'Blank' }), 24)}${String(tl.blank).padStart(3)} ${pct(tl.blank, tl.total).padStart(6)}`,
    `${dots(t({ pt: 'Nulos', en: 'Null' }), 24)}${String(tl.nulls).padStart(3)} ${pct(tl.nulls, tl.total).padStart(6)}`,
  ]
  const bulletin = [
    t({ pt: 'BOLETIM DE URNA', en: 'BALLOT BOX REPORT' }),
    t({ pt: 'Urna 0042 · Zona 0001 · Seção 0017', en: 'Box 0042 · Zone 0001 · Section 0017' }),
    t({ pt: 'Cargo: Presidente', en: 'Office: President' }),
    '-'.repeat(36),
    ...bulletinBody,
    '-'.repeat(36),
    `${dots(t({ pt: 'Total de votos', en: 'Total votes' }), 24)}${String(tl.total).padStart(3)}`,
    `${dots(t({ pt: 'Comparecimento', en: 'Turnout' }), 24)}${tl.total}/${TOTAL_VOTERS}`,
  ]
  const text = bulletin.join('\n')
  const fullText = `${text}\nHash: ${hash8(text)}`

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={t({ pt: 'Eleitores que votaram', en: 'Voters who voted' })} value={`${tl.total}/${TOTAL_VOTERS}`} />
        <Stat label={t({ pt: 'Votos válidos', en: 'Valid votes' })} value={pct(tl.valid, tl.total)} hint={`${tl.valid}`} />
        <Stat label={t({ pt: 'Brancos', en: 'Blank' })} value={pct(tl.blank, tl.total)} hint={`${tl.blank}`} />
        <Stat label={t({ pt: 'Nulos', en: 'Null' })} value={pct(tl.nulls, tl.total)} hint={`${tl.nulls}`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <p className="mb-4 text-sm font-medium text-ice-200">{t({ pt: 'Votos por candidato', en: 'Votes per candidate' })}</p>
          {tl.total === 0 ? (
            <p className="py-8 text-center text-sm text-slate2-400">{t({ pt: 'Urna zerada. Nenhum voto registrado.', en: 'Box reset. No votes recorded.' })}</p>
          ) : (
            <BarChart data={data} horizontal />
          )}
        </Card>

        <Card className="min-w-0">
          <p className="mb-3 text-sm font-medium text-ice-200">{t({ pt: 'Boletim de urna', en: 'Ballot box report' })}</p>
          <pre className="overflow-x-auto rounded-lg bg-navy-950 p-3 font-mono text-[12px] leading-relaxed text-ice-200">{fullText}</pre>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] text-slate2-400">C# · .NET Core 3.1 · Domain / CLI / API · DAO · Services</p>
        {confirming ? (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-ice-200">{t({ pt: 'Apagar todos os votos?', en: 'Delete all votes?' })}</span>
            <button
              type="button"
              onClick={() => {
                onReset()
                setConfirming(false)
              }}
              className="rounded-lg bg-red-500/90 px-3 py-1.5 font-medium text-white transition-colors duration-150 hover:bg-red-500"
            >
              {t({ pt: 'Sim, zerar', en: 'Yes, reset' })}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-ice-200 transition-colors duration-150 hover:bg-white/5"
            >
              {t({ pt: 'Cancelar', en: 'Cancel' })}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="rounded-lg border border-white/15 px-4 py-2 text-sm text-ice-200 transition-colors duration-150 hover:border-red-400/60 hover:bg-white/5"
          >
            {t({ pt: 'Zerar urna', en: 'Reset box' })}
          </button>
        )}
      </div>
    </div>
  )
}
