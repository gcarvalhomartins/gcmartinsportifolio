import { rand } from '@/shared/lib/seed'
import type { L10n } from '@/shared/i18n'

/* Motor da simulação: estado do "daemon" + interpretador de comandos. Tudo fictício, em memória. */

export type Tone = 'dim' | 'ok' | 'err' | 'warn' | 'info' | 'hd' | 'strip'
export interface Seg {
  t: string
  c?: Tone
}
export type Line = Seg[]
export type Tr = (l: L10n) => string

const S = (t: string, c?: Tone): Seg => ({ t, c })
const ln = (...s: Array<string | Seg>): Line => s.map((x) => (typeof x === 'string' ? { t: x } : x))
const n0 = (n: number) => n.toLocaleString('pt-BR')

export const TABLES = ['alerts', 'channels', 'channel_status', 'flow', 'flow_states', 'sites', 'clients', 'groups', 'maps'] as const
const RELOAD = 'channel_status'

export type RunStatus = 'success' | 'partial' | 'failed'
export interface TableResult {
  name: string
  mode: 'incremental' | 'reload' | 'initial'
  rows: number
  ms: number
  from: number
  error?: string
}
export interface RunResult {
  status: RunStatus
  tables: TableResult[]
  ms: number
  error?: string
}
export interface LogEntry {
  ts: number
  level: 'INFO' | 'WARN' | 'ERROR'
  msg: string
}
export interface Etl {
  id: string
  interval: number
  running: boolean
  created: number
  lastRun: number | null
  lastStatus: RunStatus | null
  runs: number
  cursors: Record<string, number>
  logs: LogEntry[]
}
export interface World {
  etls: Etl[]
  daemon: { running: boolean; pid: number; since: number }
  counter: number
}
export interface ExecResult {
  world: World
  lines: Line[]
  stream?: boolean
  clear?: boolean
  focus?: string
}

/* ---------- simulação de uma sincronização ---------- */

const OUTCOMES: RunStatus[] = ['success', 'partial', 'success', 'success', 'partial', 'success', 'success', 'failed']
const SCALE: Record<string, [number, number]> = {
  alerts: [5, 80],
  channels: [0, 6],
  flow: [20, 300],
  flow_states: [30, 400],
  sites: [0, 3],
  clients: [0, 2],
  groups: [0, 2],
  maps: [0, 4],
}
const ERRORS: Array<(cur: number) => string> = [
  () => `(1205, 'Lock wait timeout exceeded; try restarting transaction')`,
  () => `(2013, 'Lost connection to MySQL server during query')`,
  (cur: number) => `(1062, "Duplicate entry '${cur + 1}' for key 'PRIMARY'")`,
]

export function simulateRun(etl: Etl, counter: number, forced?: RunStatus): RunResult {
  const r = rand(counter * 7919 + Number(etl.id.slice(-6)))
  const status = forced ?? OUTCOMES[counter % OUTCOMES.length]
  if (status === 'failed') {
    return { status, tables: [], ms: r.int(900, 3000), error: `(2003, "Can't connect to MySQL server on 'src-db.internal' (timed out)")` }
  }
  const first = etl.runs === 0
  const failAt = status === 'partial' ? r.int(0, TABLES.length - 1) : -1
  const tables = TABLES.map<TableResult>((name, i) => {
    const from = etl.cursors[name] ?? 0
    if (name === RELOAD) {
      return { name, mode: 'reload', rows: r.int(900, 1600), ms: r.int(350, 1700), from, error: i === failAt ? ERRORS[0](from) : undefined }
    }
    const [lo, hi] = SCALE[name]
    const rows = first ? r.int(2000, 60000) : r.int(lo, hi)
    return {
      name,
      mode: first ? 'initial' : 'incremental',
      rows,
      ms: first ? r.int(900, 4200) : r.int(40, 600),
      from,
      error: i === failAt ? ERRORS[r.int(1, 2)](from) : undefined,
    }
  })
  return { status, tables, ms: tables.reduce((a, x) => a + x.ms, 0) + r.int(200, 500) }
}

const pad2 = (n: number) => String(n).padStart(2, '0')
export function fmtTs(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}
const secs = (ms: number) => `${(ms / 1000).toFixed(2)}s`

function logsFor(res: RunResult, start: number): LogEntry[] {
  const out: LogEntry[] = [{ ts: start, level: 'INFO', msg: 'sync started (9 tables)' }]
  if (res.error) {
    out.push({ ts: start + 1, level: 'ERROR', msg: `connect failed ${res.error}` })
  }
  let acc = start
  for (const t of res.tables) {
    acc += Math.max(1, Math.round(t.ms / 1000))
    if (t.error) out.push({ ts: acc, level: 'ERROR', msg: `${t.name} failed ${t.error}` })
    else out.push({ ts: acc, level: 'INFO', msg: `${t.name} ${t.mode} +${n0(t.rows)} rows (${t.ms}ms)` })
  }
  const ok = res.tables.filter((t) => !t.error).length
  out.push({
    ts: acc + 1,
    level: res.status === 'success' ? 'INFO' : res.status === 'partial' ? 'WARN' : 'ERROR',
    msg: `sync finished status=${res.status} tables_ok=${ok}/9 duration=${secs(res.ms)}`,
  })
  return out
}

function applyRun(world: World, id: string, res: RunResult, ts: number): World {
  return {
    ...world,
    counter: world.counter + 1,
    etls: world.etls.map((e) => {
      if (e.id !== id) return e
      const cursors = { ...e.cursors }
      for (const t of res.tables) if (!t.error) cursors[t.name] = (cursors[t.name] ?? 0) + (t.mode === 'reload' ? 0 : t.rows)
      return {
        ...e,
        lastRun: ts,
        lastStatus: res.status,
        runs: e.runs + 1,
        cursors,
        logs: [...e.logs, ...logsFor(res, ts)].slice(-200),
      }
    }),
  }
}

/* ---------- DDL sanitizado ---------- */

const FK: Record<string, [string, string] | undefined> = {
  alerts: ['site_id', 'sites'],
  channels: ['site_id', 'sites'],
  channel_status: ['channel_id', 'channels'],
  flow: ['site_id', 'sites'],
  flow_states: ['flow_id', 'flow'],
  sites: ['client_id', 'clients'],
  clients: ['group_id', 'groups'],
  maps: ['site_id', 'sites'],
}
const EXTRA: Record<string, string[]> = {
  alerts: ['`level` varchar(16) NOT NULL', '`created_at` datetime NOT NULL'],
  channels: ['`name` varchar(64) NOT NULL'],
  channel_status: ['`online` tinyint(1) NOT NULL', '`updated_at` datetime NOT NULL'],
  flow: ['`name` varchar(64) NOT NULL'],
  flow_states: ['`state` varchar(16) NOT NULL', '`changed_at` datetime NOT NULL'],
  sites: ['`name` varchar(64) NOT NULL'],
  clients: ['`name` varchar(64) NOT NULL'],
  groups: ['`label` varchar(32) NOT NULL'],
  maps: ['`name` varchar(64) NOT NULL', '`geojson` json NULL'],
}

function ddlLines(table: string): Line[] {
  const fk = FK[table]
  const cols = ['`id` int NOT NULL AUTO_INCREMENT', ...(fk ? [`\`${fk[0]}\` int NOT NULL`] : []), ...EXTRA[table]]
  const out: Line[] = [ln(S(`    CREATE TABLE IF NOT EXISTS \`${table}\` (`, 'dim'))]
  for (const c of cols) out.push(ln(S(`      ${c},`, 'dim')))
  out.push(ln(S('      PRIMARY KEY (`id`)', 'dim')))
  if (fk) {
    out.push(ln(S(`      KEY \`idx_${fk[0]}\` (\`${fk[0]}\`),`, 'strip')))
    out.push(ln(S(`      CONSTRAINT \`fk_${table}_${fk[1]}\` FOREIGN KEY (\`${fk[0]}\`) REFERENCES \`${fk[1]}\` (\`id\`)`, 'strip')))
  }
  out.push(ln(S('    ) ENGINE=InnoDB', 'dim')))
  return out
}

function renderRun(etl: Etl, res: RunResult, counter: number, tr: Tr): Line[] {
  const src = `src_${etl.id}`
  const dst = `dst_${etl.id}`
  const out: Line[] = [ln(S('▶ ', 'info'), S(`run ${etl.id}`, 'hd'), S(`   ${src} → ${dst}`, 'dim'))]
  if (res.error) {
    out.push(ln('  ', S(tr({ pt: 'conectando à origem', en: 'connecting to source' }), 'dim'), ' ... ', S('✗', 'err'), ' ', S(res.error, 'err')))
    out.push(ln('  ', S('status: failed', 'err'), S(` · 0/9 tables · ${secs(res.ms)}`, 'dim')))
    return out
  }
  out.push(ln('  ', S(tr({ pt: 'conectando à origem e ao destino', en: 'connecting to source and destination' }), 'dim'), ' ... ', S('ok', 'ok')))
  if (etl.runs === 0) out.push(ln('  ', S(`CREATE DATABASE IF NOT EXISTS ${dst}`, 'dim')))
  out.push(
    ln(
      '  ',
      S(tr({ pt: 'schema: clonando 9 tabelas (sem FOREIGN KEY / KEY)', en: 'schema: cloning 9 tables (no FOREIGN KEY / KEY)' }), 'info'),
    ),
  )
  const sample = etl.runs === 0 ? 'alerts' : TABLES[counter % TABLES.length]
  out.push(...ddlLines(sample))
  res.tables.forEach((t, i) => {
    const idx = S(`  [${i + 1}/9] `, 'dim')
    const name = S(t.name.padEnd(15))
    if (t.error) {
      out.push(ln(idx, name, S('✗ ', 'err'), S(t.error, 'err')))
      return
    }
    const mode =
      t.mode === 'reload'
        ? S('truncate+reload'.padEnd(17), 'warn')
        : t.mode === 'initial'
          ? S('full load'.padEnd(17), 'info')
          : S(`incremental`.padEnd(17), 'ok')
    const cursor = t.mode === 'reload' ? 'TRUNCATE dst'.padEnd(17) : `MAX(id)=${t.from}`.padEnd(17)
    out.push(ln(idx, name, mode, S(cursor, 'dim'), S(`${t.mode === 'reload' ? '' : '+'}${n0(t.rows)} ${tr({ pt: 'linhas', en: 'rows' })}`.padEnd(14)), S(secs(t.ms), 'dim')))
  })
  const okTables = res.tables.filter((t) => !t.error)
  const rows = okTables.reduce((a, t) => a + t.rows, 0)
  out.push(
    ln(
      '  ',
      S(`status: ${res.status}`, res.status === 'success' ? 'ok' : 'warn'),
      S(` · ${okTables.length}/9 tables · ${n0(rows)} ${tr({ pt: 'linhas', en: 'rows' })} · ${secs(res.ms)}`, 'dim'),
    ),
  )
  return out
}

/* ---------- mundo inicial ---------- */

const SEED_ETLS: Array<{ id: string; interval: number; running: boolean; last: RunStatus; ago: number }> = [
  { id: '482915037264', interval: 30, running: true, last: 'success', ago: 11 },
  { id: '573820146938', interval: 15, running: true, last: 'success', ago: 4 },
  { id: '691047382015', interval: 60, running: true, last: 'partial', ago: 37 },
  { id: '140926583072', interval: 30, running: false, last: 'success', ago: 190 },
  { id: '825361094487', interval: 120, running: true, last: 'success', ago: 52 },
]

export function initWorld(now: number): World {
  const etls = SEED_ETLS.map((s, k) => {
    const r = rand(900 + k)
    const cursors: Record<string, number> = {}
    for (const t of TABLES) cursors[t] = t === RELOAD ? 0 : r.int(1200, 90000)
    const last = now - s.ago * 60000
    const base: Etl = { id: s.id, interval: s.interval, running: s.running, created: now - 14 * 86400000, lastRun: last, lastStatus: s.last, runs: r.int(40, 400), cursors, logs: [] }
    const prev = simulateRun(base, 40 + k, 'success')
    const cur = simulateRun(base, 50 + k, s.last)
    base.logs = [...logsFor(prev, last - s.interval * 60000), ...logsFor(cur, last)]
    return base
  })
  return { etls, daemon: { running: true, pid: 3127, since: now - 3 * 3600000 - 12 * 60000 }, counter: 0 }
}

export function welcome(tr: Tr): Line[] {
  return [
    ln(S('etl-manager', 'hd'), S(' v1.0 · ', 'dim'), S(tr({ pt: 'simulação rodando no seu navegador', en: 'simulation running in your browser' }), 'info')),
    ln(S(tr({ pt: 'Nada aqui conecta a um banco. Todos os dados são fictícios.', en: 'Nothing here connects to a database. All data is fictional.' }), 'dim')),
    ln(S(tr({ pt: "Digite 'help' para ver os comandos ou use as sugestões ao lado.", en: "Type 'help' to list commands or use the suggestions next to it." }), 'dim')),
    [],
  ]
}

/* ---------- utilidades de exibição ---------- */

export function ago(ms: number, tr: Tr): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  if (s < 60) return tr({ pt: `há ${s} s`, en: `${s} s ago` })
  const m = Math.floor(s / 60)
  if (m < 60) return tr({ pt: `há ${m} min`, en: `${m} min ago` })
  const h = Math.floor(m / 60)
  if (h < 24) return tr({ pt: `há ${h} h`, en: `${h} h ago` })
  const d = Math.floor(h / 24)
  return tr({ pt: `há ${d} d`, en: `${d} d ago` })
}

function uptime(ms: number): string {
  const m = Math.floor(ms / 60000)
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`
}

const statusTone = (s: RunStatus | null): Tone => (s === 'success' ? 'ok' : s === 'partial' ? 'warn' : s === 'failed' ? 'err' : 'dim')

/* ---------- daemon: executa ETLs vencidos ---------- */

export function daemonTick(world: World, now: number): World {
  if (!world.daemon.running) return world
  let w = world
  for (const e of world.etls) {
    if (!e.running) continue
    const due = (e.lastRun ?? e.created) + e.interval * 60000
    if (now < due) continue
    const cur = w.etls.find((x) => x.id === e.id) ?? e
    w = applyRun(w, e.id, simulateRun(cur, w.counter), now)
  }
  return w
}

/* ---------- interpretador de comandos ---------- */

function resolve(world: World, q: string | undefined, usage: string, tr: Tr): { etl?: Etl; err?: Line[] } {
  if (!q) return { err: [ln(S('usage: ', 'warn'), usage)] }
  const exact = world.etls.find((e) => e.id === q)
  if (exact) return { etl: exact }
  if (q.length < 3) return { err: [ln(S('error: ', 'err'), tr({ pt: 'id muito curto (use ao menos 3 dígitos)', en: 'id too short (use at least 3 digits)' }))] }
  const hits = world.etls.filter((e) => e.id.startsWith(q))
  if (hits.length === 1) return { etl: hits[0] }
  if (hits.length > 1) return { err: [ln(S('error: ', 'err'), tr({ pt: `id ambíguo: ${q}`, en: `ambiguous id: ${q}` }))] }
  return { err: [ln(S('error: ', 'err'), tr({ pt: `ETL não encontrado: ${q}`, en: `no such ETL: ${q}` }))] }
}

function flag(args: string[], name: string): string | undefined {
  const eq = args.find((a) => a.startsWith(`--${name}=`))
  if (eq) return eq.slice(name.length + 3)
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}

const patch = (world: World, id: string, p: Partial<Etl>): World => ({ ...world, etls: world.etls.map((e) => (e.id === id ? { ...e, ...p } : e)) })
const bad = (msg: string): ExecResult['lines'] => [ln(S('error: ', 'err'), msg)]

function helpLines(tr: Tr): Line[] {
  const row = (cmd: string, d: L10n) => ln('  ', S(cmd.padEnd(28), 'info'), S(tr(d), 'dim'))
  return [
    ln(S(tr({ pt: 'Comandos', en: 'Commands' }), 'hd')),
    row('ps', { pt: 'lista os ETLs', en: 'list ETLs' }),
    row('add <id> [--interval N]', { pt: 'registra um ETL (id de 12 dígitos)', en: 'register an ETL (12-digit id)' }),
    row('run <id>', { pt: 'sincroniza agora', en: 'sync now' }),
    row('logs <id> [--tail N]', { pt: 'mostra os logs', en: 'show logs' }),
    row('inspect <id>', { pt: 'detalhes em JSON', en: 'details as JSON' }),
    row('stop|restart|enable|rm <id>', { pt: 'controla o ciclo de vida', en: 'lifecycle control' }),
    row('interval <id> <n>', { pt: 'define o intervalo (min)', en: 'set interval (min)' }),
    row('daemon status|start|stop', { pt: 'controla o daemon', en: 'control the daemon' }),
    row('clear', { pt: 'limpa a tela', en: 'clear screen' }),
    ln(S(tr({ pt: 'O id pode ser abreviado (prefixo único).', en: 'Ids can be abbreviated (unique prefix).' }), 'dim')),
  ]
}

function psLines(world: World, now: number, tr: Tr): Line[] {
  const out: Line[] = [ln(S(['ID'.padEnd(14), 'STATUS'.padEnd(10), 'INTERVAL'.padEnd(10), 'LAST RUN'.padEnd(14), 'LAST STATUS'].join(''), 'dim'))]
  if (world.etls.length === 0) {
    out.push(ln(S(tr({ pt: '(nenhum ETL registrado)', en: '(no ETLs registered)' }), 'dim')))
    return out
  }
  for (const e of world.etls) {
    out.push(
      ln(
        e.id.padEnd(14),
        S(e.running ? 'running'.padEnd(10) : 'stopped'.padEnd(10), e.running ? 'ok' : 'dim'),
        `${e.interval}m`.padEnd(10),
        (e.lastRun ? ago(now - e.lastRun, tr) : '-').padEnd(14),
        S(e.lastStatus ?? '-', statusTone(e.lastStatus)),
      ),
    )
  }
  if (!world.daemon.running) out.push(ln(S(tr({ pt: 'aviso: daemon parado, execuções agendadas pausadas', en: 'warning: daemon is stopped, scheduled runs paused' }), 'warn')))
  return out
}

function inspectLines(e: Etl): Line[] {
  const k = (s: string) => S(`"${s}"`, 'info')
  const str = (s: string) => S(`"${s}"`, 'ok')
  const num = (n: number) => S(String(n), 'warn')
  const out: Line[] = [
    ln('{'),
    ln('  ', k('Id'), ': ', str(e.id), ','),
    ln('  ', k('Source'), ': ', str(`src_${e.id}`), ','),
    ln('  ', k('Destination'), ': ', str(`dst_${e.id}`), ','),
    ln('  ', k('State'), ': {'),
    ln('    ', k('Status'), ': ', str(e.running ? 'running' : 'stopped'), ','),
    ln('    ', k('LastRun'), ': ', e.lastRun ? str(fmtTs(e.lastRun)) : S('null', 'dim'), ','),
    ln('    ', k('LastStatus'), ': ', e.lastStatus ? str(e.lastStatus) : S('null', 'dim'), ','),
    ln('    ', k('Runs'), ': ', num(e.runs)),
    ln('  },'),
    ln('  ', k('Config'), ': {'),
    ln('    ', k('IntervalMinutes'), ': ', num(e.interval), ','),
    ln('    ', k('Tables'), ': [', ...TABLES.flatMap((t, i) => [str(t), S(i < TABLES.length - 1 ? ', ' : '')]), ']'),
    ln('  },'),
    ln('  ', k('Cursors'), ': {'),
  ]
  TABLES.forEach((t, i) => {
    const mode = t === RELOAD ? str('truncate+reload') : num(e.cursors[t] ?? 0)
    out.push(ln('    ', k(t), ': ', mode, i < TABLES.length - 1 ? ',' : ''))
  })
  out.push(ln('  }'), ln('}'))
  return out
}

export function exec(world: World, input: string, now: number, tr: Tr): ExecResult {
  const [cmd, ...args] = input.trim().split(/\s+/)
  const pos = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'))
  const done = (lines: Line[], extra: Partial<ExecResult> = {}): ExecResult => ({ world, lines, ...extra })

  switch (cmd) {
    case 'help':
      return done(helpLines(tr))
    case 'clear':
      return done([], { clear: true })
    case 'ps':
      return done(psLines(world, now, tr))

    case 'add': {
      const id = pos[0]
      if (!id) return done([ln(S('usage: ', 'warn'), 'add <id> [--interval N]')])
      if (!/^\d{12}$/.test(id)) return done(bad(tr({ pt: 'id inválido: use 12 dígitos', en: 'invalid id: expected 12 digits' })))
      if (world.etls.some((e) => e.id === id)) return done(bad(tr({ pt: `o ETL ${id} já existe`, en: `ETL ${id} already exists` })))
      const rawInterval = flag(args, 'interval')
      const interval = rawInterval === undefined ? 30 : Number(rawInterval)
      if (!Number.isInteger(interval) || interval < 1 || interval > 1440) return done(bad(tr({ pt: 'intervalo deve ser um inteiro entre 1 e 1440', en: 'interval must be an integer between 1 and 1440' })))
      const etl: Etl = { id, interval, running: true, created: now, lastRun: null, lastStatus: null, runs: 0, cursors: {}, logs: [{ ts: now, level: 'INFO', msg: `registered ${id} interval=${interval}m` }] }
      return {
        world: { ...world, etls: [...world.etls, etl] },
        focus: id,
        lines: [
          ln(S('✓ ', 'ok'), tr({ pt: 'ETL registrado ', en: 'ETL registered ' }), S(id, 'hd')),
          ln(S(`  src_${id} → dst_${id}`, 'dim'), S(` · ${interval}m`, 'dim')),
          ln(S(tr({ pt: `  rode 'run ${id}' para a carga inicial`, en: `  run 'run ${id}' for the initial load` }), 'dim')),
        ],
      }
    }

    case 'run': {
      const { etl, err } = resolve(world, pos[0], 'run <id>', tr)
      if (!etl) return done(err ?? [])
      const res = simulateRun(etl, world.counter)
      return { world: applyRun(world, etl.id, res, now), lines: renderRun(etl, res, world.counter, tr), stream: true, focus: etl.id }
    }

    case 'logs': {
      const { etl, err } = resolve(world, pos[0], 'logs <id> [--tail N]', tr)
      if (!etl) return done(err ?? [])
      const rawTail = flag(args, 'tail')
      const tail = rawTail === undefined ? 20 : Number(rawTail)
      if (!Number.isInteger(tail) || tail < 1) return done(bad(tr({ pt: '--tail deve ser um inteiro positivo', en: '--tail must be a positive integer' })))
      return done(
        etl.logs.slice(-tail).map((l) =>
          ln(S(fmtTs(l.ts), 'dim'), ' ', S(l.level.padEnd(5), l.level === 'INFO' ? 'info' : l.level === 'WARN' ? 'warn' : 'err'), ' ', l.msg),
        ),
        { focus: etl.id },
      )
    }

    case 'inspect': {
      const { etl, err } = resolve(world, pos[0], 'inspect <id>', tr)
      if (!etl) return done(err ?? [])
      return done(inspectLines(etl), { focus: etl.id })
    }

    case 'stop':
    case 'restart':
    case 'enable':
    case 'rm': {
      const { etl, err } = resolve(world, pos[0], `${cmd} <id>`, tr)
      if (!etl) return done(err ?? [])
      if (cmd === 'stop') {
        if (!etl.running) return done([ln(S(tr({ pt: `${etl.id} já está parado`, en: `${etl.id} is already stopped` }), 'warn'))])
        return { world: patch(world, etl.id, { running: false }), lines: [ln(S('■ ', 'warn'), tr({ pt: 'parado ', en: 'stopped ' }), etl.id)], focus: etl.id }
      }
      if (cmd === 'enable') {
        if (etl.running) return done([ln(S(tr({ pt: `${etl.id} já está habilitado`, en: `${etl.id} is already enabled` }), 'warn'))])
        return { world: patch(world, etl.id, { running: true }), lines: [ln(S('● ', 'ok'), tr({ pt: 'habilitado ', en: 'enabled ' }), etl.id)], focus: etl.id }
      }
      if (cmd === 'restart') {
        return { world: patch(world, etl.id, { running: true, created: now }), lines: [ln(S('↻ ', 'ok'), tr({ pt: 'reiniciado ', en: 'restarted ' }), etl.id)], focus: etl.id }
      }
      if (etl.running) return done(bad(tr({ pt: `${etl.id} está em execução. Pare antes (stop).`, en: `${etl.id} is running. Stop it first.` })))
      return {
        world: { ...world, etls: world.etls.filter((e) => e.id !== etl.id) },
        lines: [ln(S('✗ ', 'err'), tr({ pt: 'removido ', en: 'removed ' }), etl.id)],
      }
    }

    case 'interval': {
      const { etl, err } = resolve(world, pos[0], 'interval <id> <n>', tr)
      if (!etl) return done(err ?? [])
      const n = Number(pos[1])
      if (pos[1] === undefined) return done([ln(S('usage: ', 'warn'), 'interval <id> <n>')])
      if (!Number.isInteger(n) || n < 1 || n > 1440) return done(bad(tr({ pt: 'intervalo deve ser um inteiro entre 1 e 1440', en: 'interval must be an integer between 1 and 1440' })))
      return {
        world: patch(world, etl.id, { interval: n }),
        lines: [ln(S('✓ ', 'ok'), tr({ pt: `intervalo de ${etl.id} agora é ${n} min`, en: `interval of ${etl.id} is now ${n} min` }))],
        focus: etl.id,
      }
    }

    case 'daemon': {
      const sub = pos[0]
      const d = world.daemon
      if (sub === 'status') {
        if (!d.running) return done([ln(S('● ', 'err'), 'daemon ', S(tr({ pt: 'parado', en: 'stopped' }), 'err')), ln(S('  state: ~/.etl-manager/state.json', 'dim'))])
        const sched = world.etls.filter((e) => e.running).length
        return done([
          ln(S('● ', 'ok'), 'daemon ', S(tr({ pt: 'em execução', en: 'running' }), 'ok'), S(` · pid ${d.pid} · uptime ${uptime(now - d.since)}`, 'dim')),
          ln(S(`  ${sched} ${tr({ pt: 'ETLs agendados', en: 'ETLs scheduled' })} · pid file ~/.etl-manager/daemon.pid`, 'dim')),
          ln(S('  state: ~/.etl-manager/state.json', 'dim')),
        ])
      }
      if (sub === 'start') {
        if (d.running) return done([ln(S(tr({ pt: `daemon já está em execução (pid ${d.pid})`, en: `daemon already running (pid ${d.pid})` }), 'warn'))])
        const pid = 3127 + world.counter * 41
        return { world: { ...world, daemon: { running: true, pid, since: now } }, lines: [ln(S('● ', 'ok'), tr({ pt: `daemon iniciado (pid ${pid})`, en: `daemon started (pid ${pid})` }))] }
      }
      if (sub === 'stop') {
        if (!d.running) return done([ln(S(tr({ pt: 'daemon já está parado', en: 'daemon is already stopped' }), 'warn'))])
        return {
          world: { ...world, daemon: { ...d, running: false } },
          lines: [ln(S('■ ', 'warn'), tr({ pt: `daemon parado (pid ${d.pid}), estado salvo em state.json`, en: `daemon stopped (pid ${d.pid}), state saved to state.json` }))],
        }
      }
      return done([ln(S('usage: ', 'warn'), 'daemon status|start|stop')])
    }

    default:
      return done([ln(S('etl: ', 'err'), tr({ pt: `comando não encontrado: ${cmd}. Digite 'help'.`, en: `command not found: ${cmd}. Type 'help'.` }))])
  }
}
