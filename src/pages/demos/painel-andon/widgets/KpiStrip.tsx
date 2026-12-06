import { useI18n } from '@/shared/i18n'
import { ABS_TARGET, OEE_TARGET, type Kpis } from '../entities/machine/model'

const OK = '#34D399'
const BAD = '#FBBF24'
const STOP = '#F87171'

const f1 = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

function Tile({ label, value, note, color, tv }: { label: string; value: string; note: string; color: string; tv: boolean }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-800/50 p-4">
      <p className={`${tv ? 'text-base' : 'text-xs'} text-slate2-400`}>{label}</p>
      <p className={`mt-1 font-semibold tabular-nums ${tv ? 'text-5xl' : 'text-2xl sm:text-3xl'}`} style={{ color }}>
        {value}
      </p>
      <p className={`mt-1 ${tv ? 'text-base' : 'text-xs'} text-slate2-400`}>{note}</p>
    </div>
  )
}

/** Camada widgets (FSD): faixa de KPIs. */
export function KpiStrip({ kpis, tv }: { kpis: Kpis; tv: boolean }) {
  const { t } = useI18n()
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Tile
        tv={tv}
        label={t({ pt: 'OEE geral', en: 'Overall OEE' })}
        value={`${f1(kpis.oee)}%`}
        note={t({ pt: `meta ≥ ${OEE_TARGET}%`, en: `target ≥ ${OEE_TARGET}%` })}
        color={kpis.oee >= OEE_TARGET ? OK : BAD}
      />
      <Tile
        tv={tv}
        label="OER"
        value={`${f1(kpis.oer)}%`}
        note={t({ pt: 'eficiência de recursos', en: 'resource effectiveness' })}
        color="#E6EEF9"
      />
      <Tile
        tv={tv}
        label={t({ pt: 'Absenteísmo', en: 'Absenteeism' })}
        value={`${f1(kpis.absenteeism)}%`}
        note={t({ pt: `meta ≤ ${ABS_TARGET}%`, en: `target ≤ ${ABS_TARGET}%` })}
        color={kpis.absenteeism <= ABS_TARGET ? OK : BAD}
      />
      <Tile
        tv={tv}
        label={t({ pt: 'Paradas ativas', en: 'Active stops' })}
        value={String(kpis.activeStops)}
        note={t({ pt: 'parada + manutenção', en: 'stopped + maintenance' })}
        color={kpis.activeStops === 0 ? OK : STOP}
      />
    </div>
  )
}
