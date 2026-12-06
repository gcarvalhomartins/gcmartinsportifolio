import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Chip, DemoPanel, Icon, LineChart, ProgressBar } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { fmtInt } from '@/shared/lib/seed'
import { PER_WORKER_PER_TICK, TICK_MS, initialSim, step, throughput, type Sim } from './sim'

const QUEUE_VISUAL_MAX = 400

function Node({ title, sub, children, accent }: { title: string; sub: string; children: ReactNode; accent?: boolean }) {
  return (
    <div className={`min-w-0 flex-1 rounded-xl border p-3.5 ${accent ? 'border-accent/40 bg-accent/[0.06]' : 'border-white/10 bg-white/[0.03]'}`}>
      <p className="text-sm font-medium text-white">{title}</p>
      <p className="font-mono text-[11px] text-slate2-400">{sub}</p>
      <div className="mt-3">{children}</div>
    </div>
  )
}

function Link({ on }: { on: boolean }) {
  return (
    <div className="flex items-center justify-center py-0.5 text-accent lg:px-0.5 lg:py-0" aria-hidden>
      <Icon name="arrowRight" size={18} className={`rotate-90 lg:rotate-0 ${on ? 'nfe-flow' : 'opacity-40'}`} />
    </div>
  )
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
      <p className="text-xs text-slate2-400">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl" style={{ color: color ?? '#fff' }}>
        {value}
      </p>
    </div>
  )
}

export default function Demo() {
  const { t } = useI18n()
  const rootRef = useRef<HTMLDivElement>(null)
  const [rate, setRate] = useState(40)
  const [workers, setWorkers] = useState(4)
  const [playing, setPlaying] = useState(
    () => typeof matchMedia === 'undefined' || !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [inView, setInView] = useState(false)
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden)
  const [sim, setSim] = useState<Sim>(initialSim)

  const params = useRef({ rate, workers })
  params.current = { rate, workers }
  const active = playing && inView && !hidden

  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.1 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const onVis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setSim((s) => step(s, params.current.rate, params.current.workers)), TICK_MS)
    return () => window.clearInterval(id)
  }, [active])

  const tp = throughput(sim)
  const capacity = Math.round((workers * PER_WORKER_PER_TICK * 1000) / TICK_MS)
  const deep = sim.queue > QUEUE_VISUAL_MAX * 0.6

  return (
    <DemoPanel>
      <style>{`
        @keyframes nfe-flow { 0%,100% { transform: translateX(-2px); opacity: .5 } 50% { transform: translateX(3px); opacity: 1 } }
        .nfe-flow { animation: nfe-flow 0.9s ease-in-out infinite }
        @media (prefers-reduced-motion: reduce) { .nfe-flow { animation: none } }
      `}</style>
      <div ref={rootRef}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Chip tone="dark">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-amber-300" />
            {t({ pt: 'Simulação ilustrativa', en: 'Illustrative simulation' })}
          </Chip>
          <p className="font-mono text-xs text-slate2-400">Go · RabbitMQ · {t({ pt: 'APIs fiscais', en: 'tax APIs' })}</p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-stretch">
          <Node title={t({ pt: 'Produtores', en: 'Producers' })} sub="ERP · PDV · API">
            <p className="text-2xl font-semibold tabular-nums text-white">
              {rate}
              <span className="ml-1 text-xs font-normal text-slate2-400">{t({ pt: 'notas/s', en: 'notes/s' })}</span>
            </p>
          </Node>
          <Link on={active} />
          <Node title="RabbitMQ" sub="queue: nfe.emitir" accent>
            <p className={`text-2xl font-semibold tabular-nums ${deep ? 'text-amber-300' : 'text-white'}`}>
              {fmtInt(sim.queue)}
              <span className="ml-1 text-xs font-normal text-slate2-400">{t({ pt: 'na fila', en: 'queued' })}</span>
            </p>
            <div className="mt-2">
              <ProgressBar value={sim.queue} max={QUEUE_VISUAL_MAX} color={deep ? '#FCD34D' : '#7CB4FF'} />
            </div>
          </Node>
          <Link on={active} />
          <Node title={t({ pt: 'Workers Go', en: 'Go workers' })} sub={`goroutines × ${workers}`}>
            <div className="grid grid-cols-8 gap-1" aria-label={`${sim.busy}/${workers}`}>
              {Array.from({ length: workers }, (_, i) => (
                <span
                  key={i}
                  className="aspect-square rounded-[3px] transition-colors duration-150"
                  style={{ background: i < sim.busy ? '#34D399' : 'rgba(255,255,255,0.14)' }}
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-slate2-400">
              {sim.busy}/{workers} {t({ pt: 'ocupados', en: 'busy' })}
            </p>
          </Node>
          <Link on={active} />
          <Node title={t({ pt: 'API fiscal', en: 'Tax API' })} sub={t({ pt: 'SEFAZ · prefeitura', en: 'state · city' })}>
            <p className="text-2xl font-semibold tabular-nums text-white">
              ~160<span className="ml-1 text-xs font-normal text-slate2-400">ms</span>
            </p>
            <p className="mt-1 text-xs text-slate2-400">{t({ pt: '~3% de rejeição', en: '~3% rejection' })}</p>
          </Node>
          <Link on={active} />
          <Node title={t({ pt: 'Retorno', en: 'Result' })} sub="status · XML">
            <p className="text-2xl font-semibold tabular-nums text-emerald-300">{fmtInt(sim.issued)}</p>
            <p className="mt-1 text-xs text-slate2-400">↺ {t({ pt: 'rejeitadas voltam à fila', en: 'rejected go back to queue' })}</p>
          </Node>
        </div>

        <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-4 rounded-xl border border-white/10 p-4">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="nfe-rate" className="flex justify-between text-sm text-ice-200">
              <span>{t({ pt: 'Taxa de entrada', en: 'Input rate' })}</span>
              <span className="tabular-nums text-white">{rate} {t({ pt: 'notas/s', en: 'notes/s' })}</span>
            </label>
            <input id="nfe-rate" type="range" min={5} max={120} step={5} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-2 w-full accent-[#7CB4FF]" />
          </div>
          <div className="min-w-[200px] flex-1">
            <label htmlFor="nfe-workers" className="flex justify-between text-sm text-ice-200">
              <span>{t({ pt: 'Workers', en: 'Workers' })}</span>
              <span className="tabular-nums text-white">{workers} · ~{capacity} {t({ pt: 'notas/s', en: 'notes/s' })}</span>
            </label>
            <input id="nfe-workers" type="range" min={1} max={16} step={1} value={workers} onChange={(e) => setWorkers(Number(e.target.value))} className="mt-2 w-full accent-[#7CB4FF]" />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-ice-100"
            >
              {!playing && <Icon name="play" size={14} />}
              {playing ? t({ pt: 'Pausar', en: 'Pause' }) : t({ pt: 'Iniciar', en: 'Start' })}
            </button>
            <button
              type="button"
              onClick={() => setSim(initialSim())}
              className="rounded-full border border-white/25 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-white/60 hover:bg-white/5"
            >
              {t({ pt: 'Reiniciar', en: 'Reset' })}
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label={t({ pt: 'Enfileiradas', en: 'Enqueued' })} value={fmtInt(sim.enqueued)} />
          <Stat label={t({ pt: 'Emitidas', en: 'Issued' })} value={fmtInt(sim.issued)} color="#6EE7B7" />
          <Stat label={t({ pt: 'Rejeitadas', en: 'Rejected' })} value={fmtInt(sim.rejected)} color="#FCD34D" />
          <Stat label={t({ pt: 'Vazão (notas/s)', en: 'Throughput (notes/s)' })} value={tp.toFixed(1).replace('.', ',')} />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="rounded-xl border border-white/10 p-4" aria-label={t({ pt: 'Profundidade da fila', en: 'Queue depth' })}>
            <h3 className="text-sm font-medium text-ice-200">{t({ pt: 'Profundidade da fila (últimos 20 s)', en: 'Queue depth (last 20 s)' })}</h3>
            <div className="mt-2">
              <LineChart series={[{ name: 'depth', color: deep ? '#FCD34D' : '#7CB4FF', values: sim.hist }]} yMin={0} height={160} textColor="#B9C8DD" />
            </div>
          </section>
          <section className="rounded-xl border border-white/10 bg-navy-950 p-4" aria-label="Log">
            <h3 className="text-sm font-medium text-ice-200">Log</h3>
            <ul className="mt-2 h-[168px] space-y-1 overflow-hidden font-mono text-[11px] leading-snug">
              {sim.log.length === 0 && <li className="text-slate2-400">{t({ pt: 'Aguardando notas…', en: 'Waiting for notes…' })}</li>}
              {sim.log.map((e) => (
                <li key={e.id} className="flex gap-2 whitespace-nowrap text-ice-300">
                  <span className="text-slate2-400">{e.time}</span>
                  <span className="w-11 shrink-0">{e.kind}</span>
                  <span className="hidden sm:inline">{e.key}</span>
                  <span className={`truncate ${e.ok ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {e.ok
                      ? t({ pt: '100 · Autorizada', en: '100 · Authorized' })
                      : t({ pt: 'Rejeitada · retry em 2 s', en: 'Rejected · retry in 2 s' })}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <p className="mt-5 text-xs text-slate2-400">
          {t({
            pt: 'Simulação ilustrativa: números, chaves de acesso e códigos são fictícios; não há integração real.',
            en: 'Illustrative simulation: numbers, access keys and codes are fictional; there is no real integration.',
          })}
        </p>
      </div>
    </DemoPanel>
  )
}
