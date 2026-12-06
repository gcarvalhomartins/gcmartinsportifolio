import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from 'react'
import { Chip, DemoPanel, Icon, TerminalWindow } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { ago, daemonTick, exec, initWorld, welcome, type Line, type RunStatus, type Tone } from './engine'

const TONE: Record<Tone, string> = {
  dim: 'text-slate2-400',
  ok: 'text-emerald-400',
  err: 'text-red-400',
  warn: 'text-amber-300',
  info: 'text-accent',
  hd: 'font-semibold text-white',
  strip: 'text-red-300/60 line-through',
}

const SUGGESTIONS = [
  'help',
  'ps',
  'run 4829',
  'logs 4829 --tail 5',
  'inspect 5738',
  'add 913450287716 --interval 20',
  'interval 4829 10',
  'daemon status',
  'stop 4829',
  'daemon stop',
]

const STACK = ['Python 3.11', 'PyMySQL', 'python-dotenv', 'argparse', 'setuptools']

interface Entry {
  id: number
  line: Line
}

const statusColor = (s: RunStatus | null) =>
  s === 'success' ? 'text-emerald-400' : s === 'partial' ? 'text-amber-300' : s === 'failed' ? 'text-red-400' : 'text-slate2-400'

/** Linhas com colunas alinhadas (tabelas) não podem quebrar; texto corrido quebra no mobile. */
function isTabular(line: Line): boolean {
  const text = line.map((s) => s.t).join('')
  return text.startsWith(' ') || /\S {2,}\S/.test(text)
}

function Box({ title, sub, accent = false }: { title: string; sub: string; accent?: boolean }) {
  return (
    <div className={`min-w-0 flex-1 rounded-lg border px-3 py-2.5 ${accent ? 'border-accent/40 bg-accent/5' : 'border-white/10 bg-navy-950/60'}`}>
      <p className="break-all font-mono text-xs text-white">{title}</p>
      <p className="mt-0.5 text-[11px] text-slate2-400">{sub}</p>
    </div>
  )
}

export default function Demo() {
  const { t } = useI18n()
  const [world, setWorld] = useState(() => initWorld(Date.now()))
  const [now, setNow] = useState(() => Date.now())
  const idRef = useRef(0)
  const mk = (lines: Line[]): Entry[] => lines.map((line) => ({ id: ++idRef.current, line }))
  const [out, setOut] = useState<Entry[]>(() => mk(welcome(t)))
  const [queue, setQueue] = useState<Line[]>([])
  const [input, setInput] = useState('')
  const [focusId, setFocusId] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const hist = useRef<string[]>([])
  const hpos = useRef(-1)
  const draft = useRef('')

  // Daemon simulado: executa ETLs vencidos e atualiza os tempos relativos (pausa com a aba oculta).
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) return
      const n = Date.now()
      setNow(n)
      setWorld((w) => daemonTick(w, n))
    }, 5000)
    return () => window.clearInterval(id)
  }, [])

  // Streaming linha a linha da saída do `run`.
  useEffect(() => {
    if (queue.length === 0) return
    const id = window.setTimeout(() => {
      setOut((o) => [...o, ...mk(queue.slice(0, 1))])
      setQueue((q) => q.slice(1))
    }, 90)
    return () => window.clearTimeout(id)
  }, [queue])

  // Rola só o container do terminal (sem mover a página).
  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [out])

  const submit = (raw: string) => {
    const cmd = raw.trim()
    const flushed = mk(queue)
    const echo = mk([[{ t: '$ ', c: 'ok' }, { t: cmd }]])
    if (!cmd) {
      setOut((o) => [...o, ...flushed, ...echo])
      setQueue([])
      return
    }
    if (hist.current[hist.current.length - 1] !== cmd) hist.current.push(cmd)
    hpos.current = -1
    const res = exec(world, cmd, Date.now(), t)
    setWorld(res.world)
    if (res.focus) setFocusId(res.focus)
    if (res.clear) {
      setOut([])
      setQueue([])
      return
    }
    const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const immediate = !res.stream || reduced
    setOut((o) => [...o, ...flushed, ...echo, ...(immediate ? mk(res.lines) : [])])
    setQueue(immediate ? [] : res.lines)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    submit(input)
    setInput('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const h = hist.current
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (h.length === 0) return
      if (hpos.current === -1) {
        draft.current = input
        hpos.current = h.length - 1
      } else hpos.current = Math.max(0, hpos.current - 1)
      setInput(h[hpos.current])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (hpos.current === -1) return
      hpos.current += 1
      if (hpos.current >= h.length) {
        hpos.current = -1
        setInput(draft.current)
      } else setInput(h[hpos.current])
    }
  }

  // Foco só depois que o usuário clica no terminal (sem rolar a página).
  const onTerminalClick = (e: MouseEvent) => {
    if (window.getSelection()?.toString()) return
    if ((e.target as HTMLElement).closest('button')) return
    inputRef.current?.focus({ preventScroll: true })
  }

  const focused = world.etls.find((e) => e.id === focusId) ?? world.etls[0]
  const d = world.daemon

  return (
    <DemoPanel>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-white sm:text-xl">etl-manager</h2>
          <p className="mt-1 text-xs text-slate2-400">
            {t({ pt: 'CLI + daemon de ETL para MySQL/MariaDB (RDS/Aurora) · simulação', en: 'ETL CLI + daemon for MySQL/MariaDB (RDS/Aurora) · simulation' })}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STACK.map((s) => (
            <Chip key={s} tone="dark">
              {s}
            </Chip>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <TerminalWindow title="etl-manager — bash">
          <div className="flex h-[420px] flex-col sm:h-[470px]" onClick={onTerminalClick}>
            <div
              ref={logRef}
              role="log"
              tabIndex={0}
              aria-label={t({ pt: 'Saída do terminal', en: 'Terminal output' })}
              className="flex-1 overflow-auto px-4 py-3 text-[12px] sm:text-[13px]"
            >
              {out.map((e) => (
                <div key={e.id} className={isTabular(e.line) ? 'whitespace-pre' : 'whitespace-pre-wrap break-words'}>
                  {e.line.length === 0
                    ? ' '
                    : e.line.map((s, i) => (
                        <span key={i} className={s.c ? TONE[s.c] : undefined}>
                          {s.t}
                        </span>
                      ))}
                </div>
              ))}
            </div>
            <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-white/10 px-4 py-2.5 focus-within:bg-white/5">
              <span className="font-mono text-emerald-400" aria-hidden>
                $
              </span>
              <label htmlFor="etl-input" className="sr-only">
                {t({ pt: 'Comando', en: 'Command' })}
              </label>
              <input
                id="etl-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder={t({ pt: "digite 'help'", en: "type 'help'" })}
                className="min-w-0 flex-1 bg-transparent font-mono text-base text-ice-200 outline-none placeholder:text-slate2-500 sm:text-[13px]"
              />
            </form>
          </div>
        </TerminalWindow>

        <div className="space-y-4">
          <section className="rounded-xl border border-white/10 bg-navy-800/50 p-4">
            <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate2-400">{t({ pt: 'Comandos sugeridos', en: 'Suggested commands' })}</h3>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => submit(c)}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-xs text-ice-200 transition-colors duration-150 hover:border-accent/60 hover:bg-white/10"
                >
                  {c}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-navy-800/50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-xs font-medium uppercase tracking-wider text-slate2-400">{t({ pt: 'Estado', en: 'State' })}</h3>
              <span className={`flex items-center gap-1.5 text-xs ${d.running ? 'text-emerald-400' : 'text-red-400'}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                daemon · {d.running ? `pid ${d.pid}` : t({ pt: 'parado', en: 'stopped' })}
              </span>
            </div>
            {world.etls.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate2-400">{t({ pt: "Nenhum ETL. Tente 'add 913450287716'.", en: "No ETLs. Try 'add 913450287716'." })}</p>
            ) : (
              <ul className="divide-y divide-white/5">
                {world.etls.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => setFocusId(e.id)}
                      aria-pressed={focused?.id === e.id}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-xs transition-colors duration-150 hover:bg-white/5 ${focused?.id === e.id ? 'bg-white/5' : ''}`}
                    >
                      <span className={`h-2 w-2 shrink-0 rounded-full ${e.running ? 'bg-emerald-400' : 'bg-slate2-500'}`} />
                      <span className="font-mono text-ice-200">{e.id}</span>
                      <span className="ml-auto text-right text-slate2-400">
                        <span className={statusColor(e.lastStatus)}>{e.lastStatus ?? '-'}</span>
                        <span className="block">
                          {e.interval}m · {e.lastRun ? ago(now - e.lastRun, t) : '-'}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {focused && (
        <section className="mt-4 rounded-xl border border-white/10 bg-navy-800/50 p-4" aria-label={t({ pt: 'Fluxo do ETL', en: 'ETL flow' })}>
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate2-400">
            {t({ pt: 'Fluxo', en: 'Flow' })} · <span className="font-mono normal-case">{focused.id}</span>
          </h3>
          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
            <Box title={`src_${focused.id}`} sub="MySQL · RDS / Aurora" />
            <Icon name="arrowRight" size={18} className="mx-auto shrink-0 rotate-90 text-slate2-400 sm:rotate-0" />
            <Box
              title="etl-manager"
              sub={t({ pt: `PyMySQL · 9 tabelas · a cada ${focused.interval} min`, en: `PyMySQL · 9 tables · every ${focused.interval} min` })}
              accent
            />
            <Icon name="arrowRight" size={18} className="mx-auto shrink-0 rotate-90 text-slate2-400 sm:rotate-0" />
            <Box title={`dst_${focused.id}`} sub="MySQL / MariaDB" />
          </div>
          <p className="mt-3 text-xs text-slate2-400">
            {t({
              pt: 'Incremental por MAX(id); channel_status usa truncate + reload. Estado em state.json, daemon com PID file.',
              en: 'Incremental by MAX(id); channel_status uses truncate + reload. State in state.json, daemon with a PID file.',
            })}
          </p>
        </section>
      )}
    </DemoPanel>
  )
}
