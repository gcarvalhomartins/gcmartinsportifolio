import { useI18n } from '@/shared/i18n'
import { SQL_V1, type ApiCall, type Method } from './data'

const methodCls: Record<Method, string> = {
  GET: 'bg-sky-400/15 text-sky-300',
  POST: 'bg-emerald-400/15 text-emerald-300',
  PUT: 'bg-amber-400/15 text-amber-300',
  DELETE: 'bg-rose-400/15 text-rose-300',
}

const statusText: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  400: 'Bad Request',
  409: 'Conflict',
}

function Json({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate2-400">{label}</p>
      <pre className="max-h-52 overflow-auto rounded-lg border border-white/10 bg-navy-950 p-3 font-mono text-xs leading-relaxed text-ice-200">
        {value === null ? '—' : JSON.stringify(value, null, 2)}
      </pre>
    </div>
  )
}

export function Inspector({ call }: { call: ApiCall | null }) {
  const { t } = useI18n()
  const ok = call !== null && call.status < 400
  return (
    <aside aria-label={t({ pt: 'Inspetor HTTP', en: 'HTTP inspector' })} className="flex min-w-0 flex-col gap-4">
      <div className="rounded-xl border border-white/10 bg-navy-800/50 p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white">{t({ pt: 'Inspetor HTTP', en: 'HTTP inspector' })}</h3>
          <span className="text-[11px] text-slate2-400">{t({ pt: 'última requisição (simulada)', en: 'last request (simulated)' })}</span>
        </div>
        {call === null ? (
          <p className="py-6 text-center text-sm text-slate2-400">{t({ pt: 'Nenhuma requisição ainda.', en: 'No requests yet.' })}</p>
        ) : (
          <div className="flex flex-col gap-3" aria-live="polite">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-md px-2 py-1 font-mono text-xs font-semibold ${methodCls[call.method]}`}>{call.method}</span>
              <code className="min-w-0 break-all font-mono text-sm text-white">{call.path}</code>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className={`font-mono font-semibold ${ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                {call.status} {statusText[call.status]}
              </span>
              <span className="text-slate2-400">
                {t({ pt: 'latência', en: 'latency' })}: <span className="tabular-nums text-ice-200">{call.ms} ms</span>
              </span>
            </div>
            {call.reqBody !== null && <Json label={t({ pt: 'Corpo da requisição', en: 'Request body' })} value={call.reqBody} />}
            <Json label={t({ pt: 'Resposta', en: 'Response' })} value={call.resBody} />
          </div>
        )}
      </div>

      <details className="group rounded-xl border border-white/10 bg-navy-800/50">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ice-200 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
          <span className="font-mono text-xs">V1__Initial_Setup.sql</span>
          <span className="text-xs text-slate2-400 group-open:hidden">{t({ pt: 'mostrar', en: 'show' })}</span>
          <span className="hidden text-xs text-slate2-400 group-open:inline">{t({ pt: 'ocultar', en: 'hide' })}</span>
        </summary>
        <pre className="overflow-x-auto border-t border-white/10 p-4 font-mono text-xs leading-relaxed text-ice-200">{SQL_V1}</pre>
      </details>

      <p className="px-1 text-xs leading-relaxed text-slate2-400">
        <span className="font-mono text-ice-300">LivroController → LivroFacade → DTO ⇄ Entity → LivroRepository</span>
        <br />
        {t({
          pt: 'Respostas simuladas no navegador (localStorage). Na API real: Spring Data JPA + PostgreSQL 16.',
          en: 'Responses simulated in the browser (localStorage). In the real API: Spring Data JPA + PostgreSQL 16.',
        })}
      </p>
    </aside>
  )
}
