import { Fragment } from 'react'
import { useI18n } from '@/shared/i18n'
import { Chip, Icon, TerminalWindow, type IconName } from '@/shared/ui'
import { BLUE, type IrrStatus } from './data'
import type { LogLine } from './useSim'

const CSS = `
@keyframes emi-down{0%{transform:translateY(-3px);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translateY(26px);opacity:0}}
@keyframes emi-up{0%{transform:translateY(26px);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translateY(-3px);opacity:0}}
.emi-pkt{animation-duration:1.6s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
@media (prefers-reduced-motion:reduce){.emi-pkt{animation:none!important;opacity:1;transform:translateY(10px)}}
`

interface Node {
  icon: IconName
  title: string
  sub: string
}

/** Conector vertical com pacotes. `up` = fluxo inverso (comando de irrigação). */
function Link({ up }: { up: boolean }) {
  const color = up ? '#FBBF24' : BLUE
  return (
    <div className="relative ml-[17px] h-7 w-px bg-white/15" aria-hidden>
      {[0, 0.8].map((d) => (
        <i
          key={d}
          className="emi-pkt absolute -left-[2.5px] top-0 h-[6px] w-[6px] rounded-full opacity-0"
          style={{ background: color, animationName: up ? 'emi-up' : 'emi-down', animationDelay: `${d}s` }}
        />
      ))}
    </div>
  )
}

const LINE_COLOR: Record<LogLine['kind'], string> = {
  ok: 'text-emerald-300',
  err: 'text-red-300',
  cmd: 'text-amber-300',
  dim: 'text-slate2-400',
}

export function Hardware({ log, irr, left }: { log: LogLine[]; irr: IrrStatus; left: number }) {
  const { t } = useI18n()
  const nodes: Node[] = [
    { icon: 'activity', title: 'DHT22', sub: t({ pt: 'Sensor de temperatura e umidade', en: 'Temperature and humidity sensor' }) },
    { icon: 'chip', title: 'GPIO18', sub: t({ pt: 'Pino de dados', en: 'Data pin' }) },
    { icon: 'terminal', title: 'Raspberry Pi 3', sub: 'Ubuntu Server 22.04 · Python 3' },
    { icon: 'database', title: 'Supabase', sub: 'PostgREST · receive_dados, comands' },
    { icon: 'phone', title: t({ pt: 'App Expo', en: 'Expo app' }), sub: 'React Native · Expo 53' },
  ]
  const active = irr === 'pendente' || irr === 'executando'
  // conectores: 0 DHT→GPIO, 1 GPIO→Pi, 2 Pi→Supabase, 3 Supabase→App
  const reverse = (i: number) => active && i >= 2
  const statusText = irr === 'idle' ? '—' : irr

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <style>{CSS}</style>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: BLUE }}>
          {t({ pt: 'Lado do hardware', en: 'Hardware side' })}
        </p>
        <p className="mt-1 text-sm text-slate2-400">
          {t({ pt: 'Do sensor ao app, ponta a ponta.', en: 'From sensor to app, end to end.' })}
        </p>
      </div>

      <div role="img" aria-label={t({ pt: 'Fluxo: DHT22, GPIO18, Raspberry Pi 3, Supabase, App Expo', en: 'Flow: DHT22, GPIO18, Raspberry Pi 3, Supabase, Expo app' })}>
        {nodes.map((n, i) => (
          <Fragment key={n.title}>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-ice-200">
                <Icon name={n.icon} size={17} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-white">{n.title}</p>
                <p className="truncate text-xs text-slate2-400">{n.sub}</p>
              </div>
            </div>
            {i < nodes.length - 1 && <Link up={reverse(i)} />}
          </Fragment>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] text-slate2-400">comands.status</p>
          <p className="text-xs text-ice-200" aria-live="polite">
            {irr === 'executando'
              ? t({ pt: `Irrigando · restam ${left} s (demo 2×)`, en: `Irrigating · ${left} s left (demo 2×)` })
              : irr === 'pendente'
                ? t({ pt: 'Pi consulta o comando…', en: 'Pi is polling the command…' })
                : irr === 'concluído'
                  ? t({ pt: 'Ciclo finalizado', en: 'Cycle finished' })
                  : t({ pt: 'Nenhum comando ativo', en: 'No active command' })}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-md px-2 py-1 font-mono text-xs ${
            active ? 'bg-amber-300/15 text-amber-300' : irr === 'concluído' ? 'bg-emerald-300/15 text-emerald-300' : 'bg-navy-950 text-ice-200'
          }`}
        >
          {statusText}
        </span>
      </div>

      <TerminalWindow title="emi_sensor.py · ubuntu@raspberrypi">
        <div className="flex h-44 flex-col justify-end gap-0.5 overflow-hidden px-3.5 py-3 text-[12px]" aria-live="off">
          {log.slice(-8).map((l) => (
            <p key={l.id} className={`break-words ${LINE_COLOR[l.kind]}`}>
              {l.text}
            </p>
          ))}
        </div>
      </TerminalWindow>

      <div className="flex flex-wrap gap-1.5">
        {['adafruit-circuitpython-dht', 'requests', 'React Native Paper', 'React Navigation 7', 'chart-kit', 'axios', 'EAS Build'].map((s) => (
          <Chip key={s} tone="dark">
            {s}
          </Chip>
        ))}
      </div>
    </div>
  )
}
