import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Chip, DemoPanel, Donut, Gauge, Icon, LineChart, BarChart, ProgressBar } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { rand } from '@/shared/lib/seed'
import {
  EMPTY_EXTRA,
  GOAL,
  HOURS,
  PY,
  REGIONS,
  SEED_FEED,
  SQL,
  campaigns,
  makeEvent,
  summarize,
  type Extra,
  type FeedItem,
} from './data'

const TEAL = '#5EEAD4'
const AMBER = '#FBBF77'
const RED = '#F87171'
const BLUE = '#7CB4FF'

type Tab = 'general' | 'campaigns' | 'live'

const num = (n: number) => n.toLocaleString('pt-BR')
const pct = (x: number) => `${(x * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

function Card({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-white/10 bg-navy-800/50 p-4 ${className}`}>
      <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate2-400">{title}</h3>
      {children}
    </section>
  )
}

function Kpi({ label, value, hint, tone = 'text-white' }: { label: string; value: string; hint: string; tone?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-800/50 p-4">
      <p className="text-xs text-slate2-400">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tabular-nums sm:text-3xl ${tone}`}>{value}</p>
      <p className="mt-1 text-xs text-slate2-400">{hint}</p>
    </div>
  )
}

function DonutCard({ title, slices, className = '' }: { title: string; slices: Array<{ label: string; value: number; color: string }>; className?: string }) {
  const total = slices.reduce((a, s) => a + s.value, 0)
  return (
    <Card title={title} className={className}>
      <div className="flex flex-col items-center gap-4">
        <Donut
          slices={slices}
          size={120}
          thickness={14}
          center={
            <>
              <span className="text-lg font-semibold tabular-nums text-white">{num(total)}</span>
            </>
          }
        />
        <ul className="w-full space-y-1.5 text-xs">
          {slices.map((s) => (
            <li key={s.label} className="flex items-center gap-2 text-ice-200">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.color }} />
              <span className="flex-1 truncate">{s.label}</span>
              <span className="tabular-nums text-slate2-400">
                {num(s.value)} · {pct(total ? s.value / total : 0)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}

export default function Demo() {
  const { t } = useI18n()
  const [tab, setTab] = useState<Tab>('general')
  const [regionId, setRegionId] = useState('all')
  const [live, setLive] = useState(false)
  const [extra, setExtra] = useState<Extra[]>(EMPTY_EXTRA)
  const [feed, setFeed] = useState<FeedItem[]>(SEED_FEED)
  const tick = useRef(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  // Simulação "Ao vivo": +1..2 atendimentos a cada 1,5 s (pausa com a aba oculta).
  useEffect(() => {
    if (!live) return
    const id = window.setInterval(() => {
      if (document.hidden) return
      tick.current += 1
      const r = rand(tick.current * 31 + 7)
      const n = r.int(1, 2)
      const time = new Date().toLocaleTimeString('pt-BR')
      const events: FeedItem[] = []
      const adds: Extra[] = REGIONS.map(() => ({ sched: 0, done: 0, dogs: 0 }))
      for (let k = 0; k < n; k++) {
        const ri = r.int(0, REGIONS.length - 1)
        const ev = makeEvent(tick.current * 97 + k, tick.current * 10 + k, REGIONS[ri].id, time)
        events.push(ev)
        adds[ri].done += 1
        if (ev.species === 'dog') adds[ri].dogs += 1
        if (r.next() < 0.35) adds[ri].sched += 1
      }
      setExtra((prev) =>
        prev.map((e, i) => {
          const reg = REGIONS[i]
          const done = e.done + adds[i].done
          let sched = e.sched + adds[i].sched
          // Garante que a fila de agendados nunca fique negativa.
          if (reg.sched + sched - reg.done - done - reg.quit - reg.checkin < 0) sched += adds[i].done
          return { sched, done, dogs: e.dogs + adds[i].dogs }
        }),
      )
      setFeed((f) => [...events.reverse(), ...f].slice(0, 8))
    }, 1500)
    return () => window.clearInterval(id)
  }, [live])

  const view = useMemo(() => summarize(regionId, extra), [regionId, extra])
  const all = useMemo(() => summarize('all', extra), [extra])
  const rows = useMemo(
    () => campaigns(extra).filter((c) => regionId === 'all' || c.regionId === regionId),
    [extra, regionId],
  )

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'general', label: t({ pt: 'Geral', en: 'Overview' }) },
    { id: 'campaigns', label: t({ pt: 'Campanhas', en: 'Campaigns' }) },
    { id: 'live', label: t({ pt: 'Ao vivo', en: 'Live' }) },
  ]

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length
    setTab(tabs[next].id)
    tabRefs.current[next]?.focus({ preventScroll: true })
  }

  const regionName = (id: string) => {
    const r = REGIONS.find((x) => x.id === id)
    return r ? t(r.name) : id
  }

  const attendance = view.sched ? view.done / view.sched : 0
  const goalPct = view.target ? view.done / view.target : 0

  return (
    <DemoPanel>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-white sm:text-xl">
            {t({ pt: 'BI · Campanha pública de castração', en: 'BI · Public spay/neuter campaign' })}
          </h2>
          <p className="mt-1 text-xs text-slate2-400">
            {t({ pt: 'Dados sintéticos · atualizado a partir das views vw_bi_*', en: 'Synthetic data · fed by the vw_bi_* views' })}
          </p>
        </div>
        <Chip tone="dark">{t({ pt: 'Recorde Guinness · maior evento simultâneo', en: 'Guinness record · largest simultaneous event' })}</Chip>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div role="tablist" aria-label={t({ pt: 'Seções do painel', en: 'Dashboard sections' })} className="flex gap-1">
          {tabs.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => (tabRefs.current[i] = el)}
              role="tab"
              id={`bi-tab-${x.id}`}
              aria-selected={tab === x.id}
              aria-controls={`bi-panel-${x.id}`}
              tabIndex={tab === x.id ? 0 : -1}
              onClick={() => setTab(x.id)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors duration-200 ${
                tab === x.id ? 'bg-white/10 text-white' : 'text-slate2-400 hover:text-ice-200'
              }`}
            >
              {x.label}
              {x.id === 'live' && live && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" />}
            </button>
          ))}
        </div>
        {tab !== 'live' && (
          <div className="flex items-center gap-2 text-xs text-slate2-400">
            <label htmlFor="bi-region">{t({ pt: 'Região', en: 'Region' })}</label>
            <select
              id="bi-region"
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              className="rounded-lg border border-white/15 bg-navy-950 px-2.5 py-1.5 text-sm text-ice-200"
            >
              <option value="all">{t({ pt: 'Todas', en: 'All' })}</option>
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {t(r.name)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {tab === 'general' && (
        <div role="tabpanel" id="bi-panel-general" aria-labelledby="bi-tab-general" className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label={t({ pt: 'Agendamentos', en: 'Appointments' })} value={num(view.sched)} hint={t({ pt: 'total na campanha', en: 'campaign total' })} />
            <Kpi label={t({ pt: 'Atendidos', en: 'Treated' })} value={num(view.done)} hint={t({ pt: `${pct(goalPct)} da meta`, en: `${pct(goalPct)} of goal` })} tone="text-[#5EEAD4]" />
            <Kpi label={t({ pt: 'Comparecimento', en: 'Attendance' })} value={pct(attendance)} hint={t({ pt: 'atendidos / agendados', en: 'treated / booked' })} />
            <Kpi label={t({ pt: 'Desistências', en: 'No-shows' })} value={num(view.quit)} hint={pct(view.sched ? view.quit / view.sched : 0)} tone="text-[#F87171]" />
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <Card title={t({ pt: `Meta de ${num(GOAL)} atendimentos`, en: `Goal of ${num(GOAL)} procedures` })} className="lg:col-span-4">
              <div className="flex flex-col items-center gap-3">
                <Gauge value={view.done} max={view.target} size={200} color={TEAL}>
                  <span className="text-2xl font-semibold tabular-nums text-white">{pct(goalPct)}</span>
                </Gauge>
                <p className="text-xs text-slate2-400">
                  {num(view.done)} / {num(view.target)}
                </p>
              </div>
            </Card>
            <Card title={t({ pt: 'Atendidos por região', en: 'Treated by region' })} className="lg:col-span-8">
              <BarChart
                data={REGIONS.map((r) => ({
                  label: t(r.short),
                  value: summarize(r.id, extra).done,
                  color: regionId === 'all' || regionId === r.id ? TEAL : 'rgba(94,234,212,0.25)',
                }))}
                height={170}
                format={num}
              />
            </Card>
            <Card title={t({ pt: 'Atendimentos por hora do dia', en: 'Procedures by hour of day' })} className="lg:col-span-6">
              <LineChart series={[{ name: 'h', color: BLUE, values: view.hours }]} labels={HOURS} height={170} yMin={0} />
            </Card>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <DonutCard
                title={t({ pt: 'Por espécie', en: 'By species' })}
                slices={[
                  { label: t({ pt: 'Cães', en: 'Dogs' }), value: view.dogs, color: TEAL },
                  { label: t({ pt: 'Gatos', en: 'Cats' }), value: view.cats, color: AMBER },
                ]}
              />
              <DonutCard
                title={t({ pt: 'Por status', en: 'By status' })}
                slices={[
                  { label: t({ pt: 'Agendado', en: 'Booked' }), value: view.wait, color: BLUE },
                  { label: 'Check-in', value: view.checkin, color: AMBER },
                  { label: t({ pt: 'Termo assinado', en: 'Consent signed' }), value: view.done, color: TEAL },
                  { label: t({ pt: 'Desistência', en: 'No-show' }), value: view.quit, color: RED },
                ]}
              />
            </div>
          </div>

          <details className="group rounded-xl border border-white/10 bg-navy-950/60">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3 text-sm text-ice-200 hover:bg-white/5">
              <Icon name="database" size={16} />
              <span className="flex-1">{t({ pt: 'Camada de dados · PostgreSQL (Supabase)', en: 'Data layer · PostgreSQL (Supabase)' })}</span>
              <span className="text-xs text-slate2-400 group-open:hidden">{t({ pt: 'mostrar SQL', en: 'show SQL' })}</span>
              <span className="hidden text-xs text-slate2-400 group-open:inline">{t({ pt: 'ocultar', en: 'hide' })}</span>
            </summary>
            <div className="space-y-3 border-t border-white/10 p-4">
              <p className="text-xs text-slate2-400">
                {t({
                  pt: 'O Dash lê views materializadas (vw_bi_*), atualizadas por REFRESH, em vez de agregar a tabela bruta a cada filtro.',
                  en: 'Dash reads materialized views (vw_bi_*) refreshed on a schedule, instead of aggregating the raw table on every filter.',
                })}
              </p>
              <pre className="overflow-x-auto rounded-lg bg-navy-950 p-3 font-mono text-[12px] leading-relaxed text-ice-200">{SQL}</pre>
              <pre className="overflow-x-auto rounded-lg bg-navy-950 p-3 font-mono text-[12px] leading-relaxed text-ice-200">{PY}</pre>
              <div className="flex flex-wrap gap-2">
                {['Python', 'Dash', 'Plotly', 'pandas', 'psycopg2', 'PostgreSQL'].map((s) => (
                  <Chip key={s} tone="dark">
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
          </details>
        </div>
      )}

      {tab === 'campaigns' && (
        <div role="tabpanel" id="bi-panel-campaigns" aria-labelledby="bi-tab-campaigns" className="mt-5">
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-navy-800/60 text-xs uppercase tracking-wider text-slate2-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">{t({ pt: 'Campanha', en: 'Campaign' })}</th>
                  <th className="px-4 py-2.5 font-medium">{t({ pt: 'Região', en: 'Region' })}</th>
                  <th className="px-4 py-2.5 font-medium">{t({ pt: 'Período', en: 'Period' })}</th>
                  <th className="px-4 py-2.5 text-right font-medium">{t({ pt: 'Atendidos / meta', en: 'Treated / goal' })}</th>
                  <th className="w-40 px-4 py-2.5 font-medium">{t({ pt: 'Progresso', en: 'Progress' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-ice-200">
                {rows.map((c) => {
                  const p = c.done / c.target
                  return (
                    <tr key={c.code} className="transition-colors duration-150 hover:bg-white/5">
                      <td className="px-4 py-3">
                        <span className="text-white">{t(c.name)}</span>
                        <span className="ml-2 font-mono text-xs text-slate2-400">{c.code}</span>
                      </td>
                      <td className="px-4 py-3">{regionName(c.regionId)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate2-400">{c.period}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                        {num(c.done)} / {num(c.target)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1">
                            <ProgressBar value={c.done} max={c.target} color={p >= 0.85 ? TEAL : BLUE} height={6} />
                          </div>
                          <span className="w-10 text-right text-xs tabular-nums text-slate2-400">{Math.round(p * 100)}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <p className="py-8 text-center text-sm text-slate2-400">{t({ pt: 'Nenhuma campanha ativa nesta região.', en: 'No active campaigns in this region.' })}</p>}
        </div>
      )}

      {tab === 'live' && (
        <div role="tabpanel" id="bi-panel-live" aria-labelledby="bi-tab-live" className="mt-5 grid gap-4 lg:grid-cols-12">
          <Card title={t({ pt: 'Atendidos agora', en: 'Treated now' })} className="lg:col-span-5">
            <div className="flex flex-col items-center gap-3">
              <Gauge value={all.done} max={GOAL} size={220} color={TEAL}>
                <span className="text-3xl font-semibold tabular-nums text-white" aria-live="off">
                  {num(all.done)}
                </span>
              </Gauge>
              <p className="text-xs text-slate2-400">
                {t({ pt: `meta ${num(GOAL)} · ${pct(all.done / GOAL)}`, en: `goal ${num(GOAL)} · ${pct(all.done / GOAL)}` })}
              </p>
              <button
                type="button"
                role="switch"
                aria-checked={live}
                onClick={() => setLive((v) => !v)}
                className={`mt-1 inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm transition-colors duration-200 ${
                  live ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-300' : 'border-white/20 text-ice-200 hover:border-white/40'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${live ? 'bg-emerald-400 motion-safe:animate-pulse' : 'bg-slate2-400'}`} />
                {live ? t({ pt: 'Ao vivo: ligado', en: 'Live: on' }) : t({ pt: 'Ao vivo: desligado', en: 'Live: off' })}
              </button>
              <p className="text-center text-xs text-slate2-400">
                {t({ pt: 'Simula a atualização das views a cada ~1,5 s.', en: 'Simulates view refreshes every ~1.5 s.' })}
              </p>
            </div>
          </Card>
          <Card title={t({ pt: 'Últimos check-ins', en: 'Latest check-ins' })} className="lg:col-span-7">
            <ul className="divide-y divide-white/5" aria-label={t({ pt: 'Feed de check-ins', en: 'Check-in feed' })}>
              {feed.map((f) => (
                <li key={f.id} className="flex items-center gap-3 py-2 text-sm">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-navy-950 text-xs font-medium text-ice-200">
                    {f.initials.slice(0, 1)}
                    {f.initials.slice(2, 3)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-ice-200">
                      <span className="font-mono text-xs text-slate2-400">{f.code}</span> · {f.initials}
                    </span>
                    <span className="block truncate text-xs text-slate2-400">
                      {regionName(f.regionId)} · {f.species === 'dog' ? t({ pt: 'Cão', en: 'Dog' }) : t({ pt: 'Gato', en: 'Cat' })}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block rounded-full bg-teal-300/10 px-2 py-0.5 text-[11px] text-[#5EEAD4]">
                      {t({ pt: 'Termo assinado', en: 'Consent signed' })}
                    </span>
                    <span className="block pt-0.5 font-mono text-[11px] text-slate2-400">{f.time}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </DemoPanel>
  )
}
