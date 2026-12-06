import { Fragment, useEffect, useMemo, useState } from 'react'
import { DemoPanel, Icon, type IconName } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { fmtInt } from '@/shared/lib/seed'
import { CDK_SNIPPET, TEMPLATES, hash, type L } from './templates'

const STAGE_MS = 550

const FLOW: { icon: IconName; title: string; sub: string }[] = [
  { icon: 'globe', title: 'API Gateway', sub: 'POST /documents' },
  { icon: 'bolt', title: 'Lambda', sub: 'pdfmake' },
  { icon: 'database', title: 'S3', sub: 'PutObject' },
  { icon: 'mail', title: 'E-mail', sub: 'link · 24h' },
]

const TOKEN = /(\/\/.*$|`[^`]*`|'[^']*'|\b(?:import|from|const|for|of|new)\b)/

function Code({ src }: { src: string }) {
  return (
    <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-ice-200">
      {src.split('\n').map((line, i) => (
        <Fragment key={i}>
          {line.split(TOKEN).map((p, j) => {
            if (j % 2 === 0) return <Fragment key={j}>{p}</Fragment>
            const cls = p.startsWith('//') ? 'text-slate2-400' : p.startsWith("'") || p.startsWith('`') ? 'text-emerald-300' : 'text-sky-300'
            return (
              <span key={j} className={cls}>
                {p}
              </span>
            )
          })}
          {'\n'}
        </Fragment>
      ))}
    </pre>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
      <p className="text-xs text-slate2-400">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums text-white">{value}</p>
    </div>
  )
}

export default function Demo() {
  const { t, lang } = useI18n()
  const [tplId, setTplId] = useState(TEMPLATES[0].id)
  const [overrides, setOverrides] = useState<Record<string, Record<string, string>>>({})
  const [stage, setStage] = useState(-1) // -1 idle · 0..3 ativo · 4 concluído
  const [runs, setRuns] = useState(0)
  const [showCode, setShowCode] = useState(false)

  const tpl = TEMPLATES.find((x) => x.id === tplId) ?? TEMPLATES[0]
  const values = useMemo(() => {
    const v: Record<string, string> = {}
    tpl.fields.forEach((f) => {
      v[f.key] = overrides[tpl.id]?.[f.key] ?? f.value[lang]
    })
    return v
  }, [tpl, overrides, lang])

  useEffect(() => {
    if (stage < 0 || stage >= 4) return
    const id = window.setTimeout(() => setStage((s) => s + 1), STAGE_MS)
    return () => window.clearTimeout(id)
  }, [stage])

  const running = stage >= 0 && stage < 4
  const payload = JSON.stringify({ template: tpl.id, data: values }, null, 2)

  const metrics = useMemo(() => {
    const h = hash(payload)
    const chars = Object.values(values).join('').length
    return {
      duration: 140 + (h % 380),
      size: 18 + Math.round(chars * 0.06) + (h % 7),
      file: `${tpl.id}-${values.number.replace(/[^A-Za-z0-9]+/g, '-')}.pdf`,
    }
  }, [payload, values, tpl.id])
  const cold = runs <= 1
  const coldMs = 380 + (hash(tpl.id) % 160)

  const edit = (key: string, v: string) => {
    setOverrides((o) => ({ ...o, [tpl.id]: { ...o[tpl.id], [key]: v } }))
    setStage(-1)
  }
  const pick = (id: string) => {
    setTplId(id)
    setStage(-1)
  }
  const generate = () => {
    setRuns((n) => n + 1)
    setStage(0)
  }

  const renderBody = (text: L) =>
    text[lang].split(/(\{\{\w+\}\})/).map((p, i) => {
      const m = /^\{\{(\w+)\}\}$/.exec(p)
      if (!m) return <Fragment key={i}>{p}</Fragment>
      const v = values[m[1]]
      return v ? (
        <span key={i} className="rounded bg-accent/25 px-0.5 text-navy-900">
          {v}
        </span>
      ) : (
        <span key={i} className="rounded bg-red-100 px-0.5 font-mono text-xs text-red-700">
          {p}
        </span>
      )
    })

  return (
    <DemoPanel>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t({ pt: 'Template', en: 'Template' })}>
          {TEMPLATES.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={x.id === tplId}
              onClick={() => pick(x.id)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                x.id === tplId ? 'border-accent bg-accent/15 text-white' : 'border-white/15 text-ice-300 hover:border-white/40'
              }`}
            >
              {t(x.name)}
            </button>
          ))}
        </div>
        <p className="font-mono text-xs text-slate2-400">Lambda · CDK · pdfmake · S3</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="min-w-0 space-y-3 rounded-xl border border-white/10 p-4" aria-label={t({ pt: 'Campos', en: 'Fields' })}>
          <h3 className="text-sm font-medium text-ice-200">{t({ pt: 'Campos do documento', en: 'Document fields' })}</h3>
          {tpl.fields.map((f) => {
            const id = `doc-${tpl.id}-${f.key}`
            const cls = 'mt-1 w-full rounded-lg border border-white/15 bg-navy-950 px-3 py-2 text-sm text-white'
            return (
              <div key={f.key}>
                <label htmlFor={id} className="flex items-baseline justify-between text-xs text-ice-300">
                  <span>{t(f.label)}</span>
                  <span className="font-mono text-slate2-400">{`{{${f.key}}}`}</span>
                </label>
                {f.multiline ? (
                  <textarea id={id} rows={2} value={values[f.key]} onChange={(e) => edit(f.key, e.target.value)} className={cls} />
                ) : (
                  <input id={id} value={values[f.key]} onChange={(e) => edit(f.key, e.target.value)} className={cls} />
                )}
              </div>
            )
          })}
          <div className="overflow-hidden rounded-lg border border-white/10 bg-navy-950">
            <p className="border-b border-white/10 px-3 py-1.5 font-mono text-[11px] text-slate2-400">event.body</p>
            <pre className="max-h-40 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-ice-300">{payload}</pre>
          </div>
        </section>

        <section className="min-w-0" aria-label={t({ pt: 'Pré-visualização', en: 'Preview' })}>
          <div className="rounded-sm bg-white p-6 text-navy-900 shadow-xl shadow-black/30 sm:p-8">
            <div className="flex items-center gap-3 border-b border-navy-900/15 pb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-navy-900/30 text-navy-700">
                <Icon name="bank" size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold">{t({ pt: 'Órgão Público Exemplo', en: 'Example Public Agency' })}</p>
                <p className="text-xs text-slate2-500">{t({ pt: 'Departamento de Fiscalização', en: 'Inspection Department' })}</p>
              </div>
            </div>
            <h4 className="mt-5 text-center text-base font-bold tracking-wide">{t(tpl.title)}</h4>
            <p className="mt-1 text-center font-mono text-xs text-slate2-500">
              Nº {values.number || <span className="text-red-700">{'{{number}}'}</span>}
            </p>
            <p className="mt-5 text-justify font-serif text-sm leading-relaxed">{renderBody(tpl.body)}</p>
            <div className="mt-10 w-48 border-t border-navy-900/40 pt-1 text-xs text-slate2-500">{t({ pt: 'Assinatura', en: 'Signature' })}</div>
          </div>
        </section>
      </div>

      <div className="mt-4 rounded-xl border border-white/10 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={generate}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-ice-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon name="file" size={16} />
            {t({ pt: 'Gerar PDF', en: 'Generate PDF' })}
          </button>
          <p className="text-xs text-slate2-400">
            {stage < 0
              ? t({ pt: 'Dispara o fluxo serverless com os campos acima.', en: 'Runs the serverless flow with the fields above.' })
              : stage < 4
                ? t({ pt: 'Gerando…', en: 'Generating…' })
                : t({ pt: 'PDF gerado e enviado.', en: 'PDF generated and sent.' })}
          </p>
        </div>

        <ol className="mt-4 flex flex-col gap-1 lg:flex-row lg:items-stretch" aria-live="polite">
          {FLOW.map((n, i) => {
            const st = stage > i || stage === 4 ? 'done' : stage === i ? 'active' : 'idle'
            const color = st === 'done' ? '#34D399' : st === 'active' ? '#7CB4FF' : '#43526B'
            return (
              <Fragment key={n.title}>
                <li
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border bg-white/[0.03] p-3 transition-colors duration-300"
                  style={{ borderColor: st === 'idle' ? 'rgba(255,255,255,0.1)' : `${color}80` }}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: `${color}22`, color: st === 'idle' ? '#8A99B3' : color }}>
                    <Icon name={st === 'done' ? 'check' : n.icon} size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className={`text-sm font-medium ${st === 'idle' ? 'text-slate2-400' : 'text-white'}`}>{n.title}</p>
                    <p className="truncate font-mono text-[11px] text-slate2-400">{n.sub}</p>
                  </div>
                </li>
                {i < FLOW.length - 1 && (
                  <li aria-hidden className="flex items-center justify-center text-slate2-400">
                    <Icon name="arrowRight" size={16} className="rotate-90 lg:rotate-0" />
                  </li>
                )}
              </Fragment>
            )
          })}
        </ol>

        {stage === 4 && (
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Metric label={t({ pt: 'Duração', en: 'Duration' })} value={`${fmtInt(metrics.duration)} ms`} />
              <Metric
                label="Cold start"
                value={cold ? t({ pt: `Sim · ${coldMs} ms`, en: `Yes · ${coldMs} ms` }) : t({ pt: 'Não', en: 'No' })}
              />
              <Metric label={t({ pt: 'Tamanho', en: 'Size' })} value={`${fmtInt(metrics.size)} KB`} />
              <Metric label="Memory" value="512 MB" />
            </div>
            <p className="break-all font-mono text-xs text-ice-300">
              s3://documentos-exemplo/pdf/2026/12/{metrics.file}
            </p>
            <p className="text-xs text-slate2-400">
              {t({ pt: 'Métricas fictícias, calculadas a partir do conteúdo.', en: 'Fictional metrics, computed from the content.' })}
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-navy-950">
        <button
          type="button"
          aria-expanded={showCode}
          onClick={() => setShowCode((v) => !v)}
          className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-ice-200 transition-colors hover:bg-white/[0.04]"
        >
          <span className="flex items-center gap-2">
            <Icon name="code" size={16} />
            {t({ pt: 'CDK: uma Lambda por pasta de packages/functions', en: 'CDK: one Lambda per packages/functions folder' })}
          </span>
          <span className="font-mono text-xs text-slate2-400">{showCode ? '−' : '+'}</span>
        </button>
        {showCode && <Code src={CDK_SNIPPET} />}
      </div>

      <p className="mt-5 text-xs text-slate2-400">
        {t({
          pt: 'Monorepo Lerna · bundle esbuild · deploy via GitHub Actions com OIDC. Dados fictícios — case anonimizado.',
          en: 'Lerna monorepo · esbuild bundle · deploy via GitHub Actions with OIDC. Fictional data — anonymized case.',
        })}
      </p>
    </DemoPanel>
  )
}
