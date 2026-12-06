import { useEffect, useMemo, useState } from 'react'
import { Chip, DemoPanel, Icon } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { fleetAt, kpisAt, type Shift } from './entities/machine/model'
import { ShiftSelect } from './features/shift-select/ShiftSelect'
import { AndonGrid, StatusLegend } from './widgets/AndonGrid'
import { KpiStrip } from './widgets/KpiStrip'
import { MachineDetail } from './widgets/MachineDetail'

const START_TICK = 45
const STACK = ['React 19', 'TypeScript', 'Vite 7', 'Recharts', 'FSD', 'node:test']

export default function Demo() {
  const { t } = useI18n()
  const [shift, setShift] = useState<Shift>(2)
  const [tick, setTick] = useState(START_TICK)
  const [live, setLive] = useState(true)
  const [tv, setTv] = useState(false)
  const [selected, setSelected] = useState(() => {
    const first = fleetAt(2, START_TICK).find((m) => m.status !== 'running')
    return first ? first.index : 0
  })

  // Atualização ao vivo a cada ~2 s; pausa quando a aba está oculta.
  useEffect(() => {
    if (!live) return
    const id = window.setInterval(() => {
      if (!document.hidden) setTick((n) => n + 1)
    }, 2000)
    return () => window.clearInterval(id)
  }, [live])

  // Esc sai do modo TV.
  useEffect(() => {
    if (!tv) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTv(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tv])

  const fleet = useMemo(() => fleetAt(shift, tick), [shift, tick])
  const kpis = useMemo(() => kpisAt(fleet, shift, tick), [fleet, shift, tick])
  const shiftHours = shift === 1 ? '06–14h' : shift === 2 ? '14–22h' : '22–06h'

  const btn =
    'inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 text-sm text-ice-200 transition-colors duration-150 hover:border-white/40 hover:bg-white/5'

  return (
    <DemoPanel>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className={`${tv ? 'text-3xl' : 'text-lg sm:text-xl'} font-semibold text-white`}>
            {t({ pt: 'Planta Industrial · Painel Andon', en: 'Industrial Plant · Andon Board' })}
          </h2>
          <p className={`mt-1 ${tv ? 'text-base' : 'text-xs'} text-slate2-400`}>
            {t({
              pt: `Turno ${shift} (${shiftHours}) · 14 injetoras · dados fictícios`,
              en: `Shift ${shift} (${shiftHours}) · 14 injection machines · fictional data`,
            })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!tv && <ShiftSelect value={shift} onChange={setShift} />}
          {!tv && (
            <button type="button" className={btn} aria-pressed={live} onClick={() => setLive((v) => !v)}>
              <span className={`h-2 w-2 rounded-full ${live ? 'bg-emerald-400 motion-safe:animate-pulse' : 'bg-slate2-400'}`} />
              {live ? t({ pt: 'Ao vivo', en: 'Live' }) : t({ pt: 'Pausado', en: 'Paused' })}
            </button>
          )}
          <button type="button" className={btn} aria-pressed={tv} onClick={() => setTv((v) => !v)}>
            <Icon name="activity" size={16} />
            {tv ? t({ pt: 'Sair do modo TV', en: 'Exit TV mode' }) : t({ pt: 'Modo TV', en: 'TV mode' })}
          </button>
        </div>
      </div>

      <div className="mt-5">
        <KpiStrip kpis={kpis} tv={tv} />
      </div>

      <div className="mt-5">
        <StatusLegend fleet={fleet} tv={tv} />
      </div>

      <div className={`mt-4 grid gap-4 ${tv ? '' : 'lg:grid-cols-[minmax(0,1fr)_280px]'}`}>
        {!tv && (
          <div className="lg:order-2">
            <MachineDetail machine={fleet[selected]} shift={shift} tick={tick} />
          </div>
        )}
        <div className="lg:order-1">
          <AndonGrid fleet={fleet} selected={selected} onSelect={setSelected} tv={tv} />
        </div>
      </div>

      {!tv && (
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
          {STACK.map((s) => (
            <Chip key={s} tone="dark">
              {s}
            </Chip>
          ))}
          <span className="font-mono text-[11px] text-slate2-400">entities/machine · features/shift-select · widgets/andon-grid</span>
        </div>
      )}
    </DemoPanel>
  )
}
