import { useEffect, useMemo, useState } from 'react'
import { Icon } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { fmtBRL, fmtInt } from '@/shared/lib/seed'
import { SHEET_ITEMS, SHEET_TOTAL, type L } from './data'

type Kind = 'active' | 'done' | 'fail' | 'wait'
interface Ev {
  step: number
  kind: Kind
  /** segundos simulados desde o início (só para os timestamps) */
  at: number
  /** espera real (ms) antes de aplicar o evento */
  delay: number
}
type StepState = 'idle' | 'active' | 'done' | 'retry'

const BASE = Date.UTC(2026, 11, 2, 14, 0, 0)
const pad = (n: number) => String(n).padStart(2, '0')
function stamp(sec: number) {
  const d = new Date(BASE + sec * 1000)
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
}

function buildScript(fail: boolean): Ev[] {
  const approve = 3 * 3600 + 12 * 60
  const ev: Ev[] = [
    { step: 0, kind: 'done', at: 0, delay: 0 },
    { step: 1, kind: 'active', at: 4, delay: 500 },
    { step: 1, kind: 'done', at: approve, delay: 1100 },
    { step: 2, kind: 'active', at: approve + 1, delay: 500 },
    { step: 2, kind: 'done', at: approve + 2, delay: 800 },
    { step: 3, kind: 'active', at: approve + 2, delay: 500 },
  ]
  let at = approve + 3
  if (fail) {
    ev.push({ step: 3, kind: 'fail', at, delay: 1000 })
    at += 2
    ev.push({ step: 3, kind: 'wait', at, delay: 600 })
    ev.push({ step: 3, kind: 'active', at, delay: 1200 })
    at += 1
  }
  ev.push({ step: 3, kind: 'done', at, delay: 1000 })
  ev.push({ step: 4, kind: 'done', at: at + 1, delay: 800 })
  return ev
}

const STEPS: { title: L; detail: L; tag?: string }[] = [
  {
    title: { pt: 'Folha espelho gerada', en: 'Mirror sheet generated' },
    detail: { pt: 'Medição do período consolidada a partir dos contratos.', en: 'Period measurement built from active contracts.' },
    tag: 'NestJS · TypeORM',
  },
  {
    title: { pt: 'Aprovação', en: 'Approval' },
    detail: { pt: 'Janela de 48h para o gestor revisar e aprovar.', en: '48h window for the manager to review and approve.' },
    tag: 'window: 48h',
  },
  {
    title: { pt: 'Fila BullMQ', en: 'BullMQ queue' },
    detail: { pt: 'Job enfileirado no Redis e consumido por um worker.', en: 'Job queued in Redis and consumed by a worker.' },
    tag: 'attempts: 5 · backoff: exponential',
  },
  {
    title: { pt: 'Service Layer', en: 'Service Layer' },
    detail: { pt: 'Requisição enviada ao SAP Business One.', en: 'Request sent to SAP Business One.' },
    tag: 'POST /b1s/v1/Invoices',
  },
  {
    title: { pt: 'Fatura A/R no SAP', en: 'A/R Invoice in SAP' },
    detail: { pt: 'Documento criado; DocEntry salvo na medição.', en: 'Document created; DocEntry saved on the measurement.' },
    tag: 'DocEntry',
  },
]

const DOC_ENTRY = 48213

export default function Faturamento() {
  const { t } = useI18n()
  const [failFirst, setFailFirst] = useState(false)
  const [applied, setApplied] = useState(0)
  const script = useMemo(() => buildScript(failFirst), [failFirst])
  const running = applied > 0 && applied < script.length
  const finished = applied === script.length

  useEffect(() => {
    if (!running) return
    const id = window.setTimeout(() => setApplied((n) => n + 1), script[applied].delay)
    return () => window.clearTimeout(id)
  }, [running, applied, script])

  const { states, stamps, attempts } = useMemo(() => {
    const states: StepState[] = STEPS.map(() => 'idle')
    const stamps: (string | null)[] = STEPS.map(() => null)
    let attempts = 0
    script.slice(0, applied).forEach((e) => {
      if (e.kind === 'fail') attempts++
      states[e.step] = e.kind === 'fail' || e.kind === 'wait' ? 'retry' : e.kind
      stamps[e.step] = stamp(e.at)
    })
    return { states, stamps, attempts }
  }, [script, applied])

  const reqSent = states[3] !== 'idle'
  const request = useMemo(
    () =>
      JSON.stringify(
        {
          CardCode: 'C-A0001',
          DocDate: '2026-12-02',
          DocDueDate: '2026-12-16',
          Comments: 'Medição 11/2026 · Cliente A',
          DocumentLines: SHEET_ITEMS.map((i) => ({ ItemCode: i.code, Quantity: i.qty, UnitPrice: i.unit })),
        },
        null,
        2,
      ),
    [],
  )
  const response = JSON.stringify(
    { DocEntry: DOC_ENTRY, DocNum: 10457, CardCode: 'C-A0001', DocTotal: Number(SHEET_TOTAL.toFixed(2)) },
    null,
    2,
  )

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-white/10 p-4" aria-label={t({ pt: 'Folha espelho', en: 'Mirror sheet' })}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-medium text-ice-200">
            {t({ pt: 'Folha espelho', en: 'Mirror sheet' })} <span className="font-mono text-xs text-slate2-400">MED-2026-1107</span>
          </h3>
          <p className="text-xs text-slate2-400">Cliente A · 11/2026</p>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate2-400">
                <th className="py-2 pr-3 font-medium">Item</th>
                <th className="py-2 pr-3 text-right font-medium">{t({ pt: 'Qtd.', en: 'Qty' })}</th>
                <th className="py-2 pr-3 text-right font-medium">{t({ pt: 'Unitário', en: 'Unit' })}</th>
                <th className="py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {SHEET_ITEMS.map((i) => (
                <tr key={i.code} className="border-b border-white/5 text-ice-200">
                  <td className="py-2.5 pr-3">
                    {t(i.desc)} <span className="font-mono text-xs text-slate2-400">{i.code}</span>
                  </td>
                  <td className="py-2.5 pr-3 text-right tabular-nums">{fmtInt(i.qty)}</td>
                  <td className="py-2.5 pr-3 text-right tabular-nums">{fmtBRL(i.unit)}</td>
                  <td className="py-2.5 text-right tabular-nums">{fmtBRL(i.qty * i.unit)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="text-white">
                <td colSpan={3} className="pt-3 text-right text-xs text-slate2-400">
                  {t({ pt: 'Total da medição', en: 'Measurement total' })}
                </td>
                <td className="pt-3 text-right font-semibold tabular-nums">{fmtBRL(SHEET_TOTAL)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setApplied(1)}
          disabled={running || finished}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-ice-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="play" size={14} />
          {t({ pt: 'Simular envio', en: 'Simulate submit' })}
        </button>
        <button
          type="button"
          onClick={() => setApplied(0)}
          disabled={applied === 0}
          className="rounded-full border border-white/25 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-white/60 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t({ pt: 'Reiniciar', en: 'Reset' })}
        </button>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ice-200">
          <input
            type="checkbox"
            checked={failFirst}
            disabled={running}
            onChange={(e) => {
              setFailFirst(e.target.checked)
              setApplied(0)
            }}
            className="h-4 w-4 accent-[#7CB4FF]"
          />
          {t({ pt: 'Simular falha na 1ª tentativa', en: 'Simulate failure on 1st attempt' })}
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ol className="rounded-xl border border-white/10 p-4" aria-live="polite">
          {STEPS.map((s, i) => {
            const st = states[i]
            const color = st === 'done' ? '#34D399' : st === 'retry' ? '#FBBF24' : st === 'active' ? '#7CB4FF' : '#43526B'
            return (
              <li key={i} className="flex gap-3 py-2">
                <div className="flex flex-col items-center">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors duration-300"
                    style={{
                      borderColor: color,
                      color: st === 'idle' ? '#8A99B3' : color,
                      background: st === 'idle' ? 'transparent' : `${color}1f`,
                    }}
                  >
                    {st === 'done' ? <Icon name="check" size={14} /> : i + 1}
                  </span>
                  {i < STEPS.length - 1 && <span className="mt-1 w-px flex-1 bg-white/10" />}
                </div>
                <div className="min-w-0 flex-1 pb-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className={`text-sm font-medium ${st === 'idle' ? 'text-slate2-400' : 'text-white'}`}>{t(s.title)}</p>
                    {stamps[i] && <span className="font-mono text-xs tabular-nums text-slate2-400">{stamps[i]}</span>}
                  </div>
                  <p className="mt-0.5 text-xs text-slate2-400">{t(s.detail)}</p>
                  {s.tag && <p className="mt-1 break-words font-mono text-[11px] text-ice-300">{s.tag}</p>}
                  {i === 3 && attempts > 0 && (
                    <p className="mt-1.5 rounded-md border border-amber-300/30 bg-amber-300/10 px-2 py-1 text-xs text-amber-200">
                      {t({
                        pt: `Tentativa 1 falhou (HTTP 503). Retry com backoff em 2 s${states[3] === 'done' ? ' — tentativa 2 ok.' : '…'}`,
                        en: `Attempt 1 failed (HTTP 503). Retry with backoff in 2 s${states[3] === 'done' ? ' — attempt 2 ok.' : '…'}`,
                      })}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>

        <div className="min-w-0 space-y-3">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-navy-950">
            <p className="border-b border-white/10 px-3 py-2 font-mono text-xs text-slate2-400">POST /b1s/v1/Invoices</p>
            {reqSent ? (
              <pre className="max-h-64 overflow-auto p-3 font-mono text-xs leading-relaxed text-ice-200">{request}</pre>
            ) : (
              <p className="p-3 text-xs text-slate2-400">
                {t({ pt: 'O corpo da requisição aparece ao enviar.', en: 'The request body appears on submit.' })}
              </p>
            )}
          </div>
          <div className="overflow-hidden rounded-xl border border-white/10 bg-navy-950">
            <p className="border-b border-white/10 px-3 py-2 font-mono text-xs text-slate2-400">201 Created</p>
            {states[4] === 'done' ? (
              <pre className="overflow-auto p-3 font-mono text-xs leading-relaxed text-emerald-300">{response}</pre>
            ) : (
              <p className="p-3 text-xs text-slate2-400">{t({ pt: 'Aguardando retorno do SAP.', en: 'Waiting for SAP response.' })}</p>
            )}
          </div>
          <p className="text-xs text-slate2-400">{t({ pt: 'Payload simplificado e fictício.', en: 'Simplified, fictional payload.' })}</p>
        </div>
      </div>
    </div>
  )
}
