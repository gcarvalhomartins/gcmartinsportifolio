import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '@/shared/i18n'
import { LineChart, ProgressBar, Sparkline } from '@/shared/ui'
import {
  ALERT_COLOR,
  ALERT_TEMP,
  BLUE,
  TEMP_COLOR,
  dayKey,
  fmt1,
  fmtDay,
  fmtHM,
  type IrrStatus,
  type Reading,
} from './data'
import { Glyph } from './glyphs'

const PAGE = 6
export const IRR_TOTAL = 60

type Tab = 'home' | 'monitor'

export interface Irrigation {
  status: IrrStatus
  left: number
}

/** Anima o número até o novo valor (sem animação com prefers-reduced-motion). */
function useTween(target: number) {
  const [v, setV] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = target
      setV(target)
      return
    }
    const a = from.current
    const t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const p = Math.min((now - t0) / 600, 1)
      const val = a + (target - a) * (1 - Math.pow(1 - p, 3))
      from.current = val
      setV(val)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target])
  return v
}

function MetricCard({
  icon,
  label,
  value,
  unit,
  color,
  spark,
}: {
  icon: 'thermo' | 'drop'
  label: string
  value: number
  unit: string
  color: string
  spark: number[]
}) {
  const v = useTween(value)
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate2-400">
        <span style={{ color }}>
          <Glyph name={icon} size={15} />
        </span>
        {label}
      </div>
      <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">
        {fmt1(v)}
        <span className="ml-0.5 text-sm font-normal text-ice-300">{unit}</span>
      </p>
      <div className="mt-1.5">
        <Sparkline values={spark} color={color} height={26} />
      </div>
    </div>
  )
}

function Home({
  latest,
  recent,
  irr,
  onIrrigate,
}: {
  latest: Reading
  recent: Reading[]
  irr: Irrigation
  onIrrigate: () => void
}) {
  const { t } = useI18n()
  const busy = irr.status !== 'idle'
  const caption: Record<IrrStatus, string> = {
    idle: t({ pt: 'Pronto para irrigar', en: 'Ready to irrigate' }),
    pendente: t({ pt: 'Aguardando o Raspberry Pi', en: 'Waiting for the Raspberry Pi' }),
    executando: t({ pt: `Irrigando, restam ${irr.left} s`, en: `Irrigating, ${irr.left} s left` }),
    concluído: t({ pt: 'Ciclo concluído', en: 'Cycle finished' }),
  }
  const label =
    irr.status === 'idle'
      ? t({ pt: 'Ativar Irrigação', en: 'Start irrigation' })
      : irr.status === 'pendente'
        ? t({ pt: 'Enviando comando…', en: 'Sending command…' })
        : irr.status === 'executando'
          ? t({ pt: 'Irrigando…', en: 'Irrigating…' })
          : t({ pt: 'Concluído', en: 'Done' })
  return (
    <div className="flex flex-col gap-3">
      <img
        src={`${import.meta.env.BASE_URL}img/emi.webp`}
        width={640}
        height={325}
        alt={t({ pt: 'Logo EMI, Estação Meteorológica Inteligente', en: 'EMI logo, Smart Weather Station' })}
        className="h-auto w-full rounded-2xl border border-white/10"
        loading="lazy"
        decoding="async"
      />
      <p className="px-0.5 text-[11px] text-slate2-400">
        {t({ pt: 'Última leitura', en: 'Latest reading' })} · {fmtDay(latest.ts)} {fmtHM(latest.ts)}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <MetricCard
          icon="thermo"
          label={t({ pt: 'Temperatura', en: 'Temperature' })}
          value={latest.temp}
          unit="°C"
          color={TEMP_COLOR}
          spark={recent.map((r) => r.temp)}
        />
        <MetricCard
          icon="drop"
          label={t({ pt: 'Umidade', en: 'Humidity' })}
          value={latest.hum}
          unit="%"
          color={BLUE}
          spark={recent.map((r) => r.hum)}
        />
      </div>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate2-400">
            <span style={{ color: BLUE }}>
              <Glyph name="sprout" size={15} />
            </span>
            {t({ pt: 'Irrigação', en: 'Irrigation' })}
          </span>
          <span className="rounded-md bg-navy-950 px-1.5 py-0.5 font-mono text-[10px] text-ice-200" title="comands.status">
            {irr.status === 'idle' ? '—' : irr.status}
          </span>
        </div>
        <p className="mt-2 text-xs text-ice-200" aria-live="polite">
          {caption[irr.status]}
        </p>
        <div className="mt-2">
          <ProgressBar
            value={irr.status === 'executando' ? IRR_TOTAL - irr.left : irr.status === 'concluído' ? IRR_TOTAL : 0}
            max={IRR_TOTAL}
            color={BLUE}
            height={5}
          />
        </div>
        <button
          type="button"
          onClick={onIrrigate}
          disabled={busy}
          className="mt-3 w-full rounded-full bg-accent-strong px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#3B7DEB] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-ice-300"
        >
          {label}
        </button>
      </div>
    </div>
  )
}

function Monitor({ data, pending, onRefresh }: { data: Reading[]; pending: number; onRefresh: () => void }) {
  const { t } = useI18n()
  const [day, setDay] = useState<string>('all')
  const [page, setPage] = useState(0)
  const [spin, setSpin] = useState(false)

  useEffect(() => {
    if (!spin) return
    const id = setTimeout(() => setSpin(false), 700)
    return () => clearTimeout(id)
  }, [spin])

  const days = useMemo(() => {
    const seen: { key: string; ts: number }[] = []
    for (let i = data.length - 1; i >= 0 && seen.length < 7; i--) {
      const key = dayKey(data[i].ts)
      if (!seen.some((d) => d.key === key)) seen.push({ key, ts: data[i].ts })
    }
    return seen
  }, [data])

  const filtered = useMemo(() => (day === 'all' ? data : data.filter((r) => dayKey(r.ts) === day)), [data, day])
  const six = filtered.slice(-6)
  const avgT = filtered.length ? filtered.reduce((a, r) => a + r.temp, 0) / filtered.length : 0
  const avgH = filtered.length ? filtered.reduce((a, r) => a + r.hum, 0) / filtered.length : 0
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE))
  const cur = Math.min(page, pages - 1)
  const rows = filtered
    .slice()
    .reverse()
    .slice(cur * PAGE, cur * PAGE + PAGE)

  const pick = (k: string) => {
    setDay(k)
    setPage(0)
  }
  const chipCls = (on: boolean) =>
    `shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
      on ? 'border-accent-strong bg-accent-strong text-white' : 'border-white/15 bg-white/5 text-ice-200 hover:bg-white/10'
    }`

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 pt-1">
        <h3 className="text-base font-semibold text-white">{t({ pt: 'Monitoramento', en: 'Monitoring' })}</h3>
        <button
          type="button"
          onClick={() => {
            onRefresh()
            setSpin(true)
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-ice-200 transition-colors duration-150 hover:bg-white/10"
        >
          <span className={spin ? 'animate-spin' : ''}>
            <Glyph name="refresh" size={14} />
          </span>
          {t({ pt: 'Atualizar', en: 'Refresh' })}
          {pending > 0 && (
            <span className="rounded-full bg-accent-strong px-1.5 text-[10px] font-semibold text-white">
              {pending > 99 ? '99+' : pending}
            </span>
          )}
        </button>
      </div>

      <div
        className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-0.5 [scrollbar-width:none]"
        role="group"
        aria-label={t({ pt: 'Filtrar por data', en: 'Filter by date' })}
      >
        <button type="button" aria-pressed={day === 'all'} className={chipCls(day === 'all')} onClick={() => pick('all')}>
          {t({ pt: '7 dias', en: '7 days' })}
        </button>
        {days.map((d, i) => (
          <button key={d.key} type="button" aria-pressed={day === d.key} className={chipCls(day === d.key)} onClick={() => pick(d.key)}>
            {i === 0 ? t({ pt: 'Hoje', en: 'Today' }) : fmtDay(d.ts)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/15 p-4 text-center text-xs text-slate2-400">
          {t({ pt: 'Sem leituras neste dia', en: 'No readings for this day' })}
        </p>
      ) : (
        <>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-2.5">
            <div className="mb-1 flex items-center justify-between text-[11px] text-slate2-400">
              <span>{t({ pt: 'Últimas 6 leituras', en: 'Last 6 readings' })}</span>
              <span className="flex gap-2.5">
                <span className="flex items-center gap-1">
                  <i className="h-1.5 w-1.5 rounded-full" style={{ background: TEMP_COLOR }} />
                  °C
                </span>
                <span className="flex items-center gap-1">
                  <i className="h-1.5 w-1.5 rounded-full" style={{ background: BLUE }} />%
                </span>
              </span>
            </div>
            <LineChart
              height={140}
              labels={six.map((r) => fmtHM(r.ts))}
              series={[
                { name: 'temp', color: TEMP_COLOR, values: six.map((r) => r.temp) },
                { name: 'hum', color: BLUE, values: six.map((r) => r.hum) },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-2.5">
              <p className="text-[11px] text-slate2-400">{t({ pt: 'Temp. média', en: 'Avg. temp.' })}</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-white">{fmt1(avgT)} °C</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-2.5">
              <p className="text-[11px] text-slate2-400">{t({ pt: 'Umidade média', en: 'Avg. humidity' })}</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-white">{fmt1(avgH)} %</p>
            </div>
          </div>

          <div>
            <h4 className="mb-1.5 text-xs font-semibold text-ice-200">{t({ pt: 'Últimas leituras', en: 'Latest readings' })}</h4>
            <ul className="flex flex-col gap-1.5">
              {rows.map((r) => {
                const hot = r.temp > ALERT_TEMP
                return (
                  <li
                    key={r.id}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] ${
                      hot ? 'border-red-400/30 bg-red-400/10' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    <span style={{ color: hot ? ALERT_COLOR : TEMP_COLOR }}>
                      <Glyph name={hot ? 'alert' : 'thermo'} size={15} />
                    </span>
                    {hot && <span className="sr-only">{t({ pt: 'Alerta: acima de 30 °C', en: 'Alert: above 30 °C' })}</span>}
                    <span className="text-slate2-400">
                      {fmtDay(r.ts)} {fmtHM(r.ts)}
                    </span>
                    <span className="ml-auto font-medium tabular-nums text-white">{fmt1(r.temp)} °C</span>
                    <span className="w-12 text-right tabular-nums text-ice-200">{fmt1(r.hum)} %</span>
                  </li>
                )
              })}
            </ul>
            <div className="mt-2 flex items-center justify-between text-[11px] text-ice-200">
              <button
                type="button"
                aria-label={t({ pt: 'Página anterior', en: 'Previous page' })}
                disabled={cur === 0}
                onClick={() => setPage(cur - 1)}
                className="rounded-full border border-white/15 p-1.5 transition-colors hover:bg-white/10 disabled:opacity-35"
              >
                <Glyph name="left" size={14} />
              </button>
              <span className="tabular-nums">
                {cur + 1} / {pages}
              </span>
              <button
                type="button"
                aria-label={t({ pt: 'Próxima página', en: 'Next page' })}
                disabled={cur >= pages - 1}
                onClick={() => setPage(cur + 1)}
                className="rounded-full border border-white/15 p-1.5 transition-colors hover:bg-white/10 disabled:opacity-35"
              >
                <Glyph name="right" size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export function EmiApp({
  all,
  snapshot,
  irr,
  onRefresh,
  onIrrigate,
}: {
  /** Todas as leituras (inclui as que chegaram ao vivo). */
  all: Reading[]
  /** Leituras já "baixadas" pela aba Monitoramento. */
  snapshot: Reading[]
  irr: Irrigation
  onRefresh: () => void
  onIrrigate: () => void
}) {
  const { t } = useI18n()
  const [tab, setTab] = useState<Tab>('home')
  const tabs: { id: Tab; icon: 'home' | 'chart'; label: string }[] = [
    { id: 'home', icon: 'home', label: t({ pt: 'Início', en: 'Home' }) },
    { id: 'monitor', icon: 'chart', label: t({ pt: 'Monitoramento', en: 'Monitoring' }) },
  ]
  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3 pt-1 [scrollbar-width:none]">
        {tab === 'home' ? (
          <Home latest={all[all.length - 1]} recent={all.slice(-24)} irr={irr} onIrrigate={onIrrigate} />
        ) : (
          <Monitor data={snapshot} pending={all.length - snapshot.length} onRefresh={onRefresh} />
        )}
      </div>
      <nav
        className="grid grid-cols-2 border-t border-white/10 bg-navy-950 px-2 py-1.5"
        aria-label={t({ pt: 'Navegação do app', en: 'App navigation' })}
      >
        {tabs.map((x) => {
          const on = tab === x.id
          return (
            <button
              key={x.id}
              type="button"
              aria-current={on ? 'page' : undefined}
              onClick={() => setTab(x.id)}
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-medium transition-colors duration-150 ${
                on ? 'text-white' : 'text-slate2-400 hover:text-ice-200'
              }`}
            >
              <span
                className="flex h-6 w-12 items-center justify-center rounded-full transition-colors duration-150"
                style={on ? { background: `${BLUE}40`, color: '#9DBFFF' } : undefined}
              >
                <Glyph name={x.icon} size={17} />
              </span>
              {x.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
