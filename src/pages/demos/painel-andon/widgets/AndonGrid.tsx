import { useI18n } from '@/shared/i18n'
import { STATUS_COLOR, STATUS_LABEL, type Machine, type Status } from '../entities/machine/model'

const f1 = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const ORDER: Status[] = ['running', 'stopped', 'setup', 'maintenance']

export function StatusLegend({ fleet, tv }: { fleet: Machine[]; tv: boolean }) {
  const { t } = useI18n()
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-1 ${tv ? 'text-base' : 'text-xs'} text-ice-200`}>
      {ORDER.map((s) => (
        <li key={s} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLOR[s] }} />
          {t(STATUS_LABEL[s])}
          <span className="tabular-nums text-slate2-400">{fleet.filter((m) => m.status === s).length}</span>
        </li>
      ))}
    </ul>
  )
}

/** Camada widgets (FSD): grade das 14 injetoras. */
export function AndonGrid({
  fleet,
  selected,
  onSelect,
  tv,
}: {
  fleet: Machine[]
  selected: number
  onSelect: (i: number) => void
  tv: boolean
}) {
  const { t } = useI18n()
  return (
    <ul className={`grid gap-3 ${tv ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-7' : 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4'}`}>
      {fleet.map((m) => {
        const color = STATUS_COLOR[m.status]
        const running = m.status === 'running'
        return (
          <li key={m.id}>
            <button
              type="button"
              onClick={() => onSelect(m.index)}
              aria-pressed={selected === m.index}
              aria-label={`${m.id}, ${t(STATUS_LABEL[m.status])}, OEE ${f1(m.oee)}%`}
              className={`block w-full rounded-xl border bg-navy-800/50 p-3 text-left transition-colors duration-150 hover:bg-navy-700/60 ${
                selected === m.index ? 'border-white/50' : 'border-white/10'
              }`}
              style={{ borderTopColor: color, borderTopWidth: 3 }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`font-mono font-medium text-white ${tv ? 'text-lg' : 'text-sm'}`}>{m.id}</span>
                <span className={`flex items-center gap-1.5 ${tv ? 'text-sm' : 'text-[11px]'}`} style={{ color }}>
                  <span className={`h-1.5 w-1.5 rounded-full ${running ? '' : 'motion-safe:animate-pulse'}`} style={{ background: color }} />
                  {t(STATUS_LABEL[m.status])}
                </span>
              </div>
              <p className={`mt-2 font-semibold tabular-nums text-white ${tv ? 'text-4xl' : 'text-2xl'}`}>
                {f1(m.oee)}
                <span className={`ml-0.5 font-normal text-slate2-400 ${tv ? 'text-lg' : 'text-xs'}`}>% OEE</span>
              </p>
              <dl className={`mt-2 flex justify-between gap-2 text-ice-200 ${tv ? 'text-base' : 'text-xs'}`}>
                <div>
                  <dt className="text-slate2-400">{t({ pt: 'Peças', en: 'Parts' })}</dt>
                  <dd className="tabular-nums">{m.pieces.toLocaleString('pt-BR')}</dd>
                </div>
                <div className="text-right">
                  <dt className="text-slate2-400">{t({ pt: 'Ciclo', en: 'Cycle' })}</dt>
                  <dd className="tabular-nums">{running ? `${f1(m.cycle)} s` : '—'}</dd>
                </div>
              </dl>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
