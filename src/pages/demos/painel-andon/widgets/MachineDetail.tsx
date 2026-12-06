import { Sparkline } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { OEE_TARGET, STATUS_COLOR, STATUS_LABEL, oeeHistory, type Machine, type Shift } from '../entities/machine/model'

const f1 = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** Camada widgets (FSD): detalhe da máquina selecionada. */
export function MachineDetail({ machine, shift, tick }: { machine: Machine; shift: Shift; tick: number }) {
  const { t } = useI18n()
  const color = STATUS_COLOR[machine.status]
  const history = oeeHistory(shift, machine.index, tick)
  return (
    <section aria-label={t({ pt: 'Detalhe da máquina', en: 'Machine detail' })} className="rounded-xl border border-white/10 bg-navy-800/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-mono text-base font-medium text-white">{machine.id}</h3>
        <span className="rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ background: `${color}22`, color }}>
          {t(STATUS_LABEL[machine.status])}
        </span>
      </div>

      <p className="mt-4 text-xs text-slate2-400">{t({ pt: 'OEE · últimos 30 min', en: 'OEE · last 30 min' })}</p>
      <div className="mt-1 flex items-end gap-3">
        <p className="text-3xl font-semibold tabular-nums text-white">{f1(machine.oee)}%</p>
        <div className="min-w-0 flex-1">
          <Sparkline values={history} color={color} height={48} />
        </div>
      </div>
      <p className="mt-1 text-xs text-slate2-400">
        {machine.oee >= OEE_TARGET
          ? t({ pt: 'Acima da meta de 88%', en: 'Above the 88% target' })
          : t({ pt: `${f1(OEE_TARGET - machine.oee)} p.p. abaixo da meta`, en: `${f1(OEE_TARGET - machine.oee)} pp below target` })}
      </p>

      <div className="mt-4 rounded-lg border border-white/10 bg-navy-950/60 p-3 text-sm">
        <p className="text-xs text-slate2-400">{t({ pt: 'Motivo de parada', en: 'Stop reason' })}</p>
        {machine.reason ? (
          <>
            <p className="mt-1 text-ice-200">{t(machine.reason)}</p>
            <p className="mt-0.5 text-xs text-slate2-400">
              {t({ pt: `há ${machine.stopMinutes} min`, en: `${machine.stopMinutes} min ago` })}
            </p>
          </>
        ) : (
          <p className="mt-1 text-ice-200">{t({ pt: 'Sem paradas. Máquina produzindo.', en: 'No stops. Machine is running.' })}</p>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <div>
          <dt className="text-slate2-400">{t({ pt: 'Peças', en: 'Parts' })}</dt>
          <dd className="mt-0.5 text-sm tabular-nums text-ice-200">{machine.pieces.toLocaleString('pt-BR')}</dd>
        </div>
        <div>
          <dt className="text-slate2-400">{t({ pt: 'Ciclo', en: 'Cycle' })}</dt>
          <dd className="mt-0.5 text-sm tabular-nums text-ice-200">{machine.status === 'running' ? `${f1(machine.cycle)} s` : '—'}</dd>
        </div>
        <div>
          <dt className="text-slate2-400">{t({ pt: 'Molde', en: 'Mold' })}</dt>
          <dd className="mt-0.5 font-mono text-sm text-ice-200">{machine.mold}</dd>
        </div>
      </dl>
    </section>
  )
}
