import { useMemo, useState } from 'react'
import { BarChart, Donut } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { fmtBRL, fmtInt } from '@/shared/lib/seed'
import { MONTHS, REVENUE, STATUS_META, VEHICLES, type Status } from './data'

const STATUSES = Object.keys(STATUS_META) as Status[]
const PAGE = 8

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="h-full rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-xs text-slate2-400">{label}</p>
      <p className="mt-1.5 text-xl font-semibold tabular-nums text-white sm:text-2xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate2-400">{hint}</p>}
    </div>
  )
}

export default function Painel() {
  const { t } = useI18n()
  const [filter, setFilter] = useState<Status | 'all'>('all')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE)

  const counts = useMemo(() => {
    const c: Record<Status, number> = { rented: 0, available: 0, maintenance: 0 }
    VEHICLES.forEach((v) => c[v.status]++)
    return c
  }, [])
  const total = VEHICLES.length
  const availability = ((total - counts.maintenance) / total) * 100
  const contracts = new Set(VEHICLES.filter((v) => v.status === 'rented').map((v) => v.client)).size
  const current = REVENUE[REVENUE.length - 1]
  const prev = REVENUE[REVENUE.length - 2]
  const delta = ((current - prev) / prev) * 100

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return VEHICLES.filter(
      (v) =>
        (filter === 'all' || v.status === filter) &&
        (!q || v.plate.toLowerCase().includes(q) || v.client.toLowerCase().includes(q) || t(v.model).toLowerCase().includes(q)),
    )
  }, [filter, query, t])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Kpi
          label={t({ pt: 'Veículos ativos', en: 'Active vehicles' })}
          value={fmtInt(counts.rented)}
          hint={t({ pt: `de ${total} na frota`, en: `of ${total} in fleet` })}
        />
        <Kpi label={t({ pt: 'Em manutenção', en: 'In maintenance' })} value={fmtInt(counts.maintenance)} />
        <Kpi label={t({ pt: 'Disponibilidade', en: 'Availability' })} value={`${availability.toFixed(1).replace('.', ',')}%`} />
        <Kpi label={t({ pt: 'Contratos ativos', en: 'Active contracts' })} value={fmtInt(contracts)} />
        <div className="col-span-2 lg:col-span-1">
          <Kpi
            label={t({ pt: 'Faturamento do mês', en: 'Revenue this month' })}
            value={fmtBRL(current)}
            hint={`${delta >= 0 ? '+' : ''}${delta.toFixed(1).replace('.', ',')}% ${t({ pt: 'vs. mês anterior', en: 'vs. last month' })}`}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="rounded-xl border border-white/10 p-4 lg:col-span-2" aria-label={t({ pt: 'Status da frota', en: 'Fleet status' })}>
          <h3 className="text-sm font-medium text-ice-200">{t({ pt: 'Status da frota', en: 'Fleet status' })}</h3>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-6">
            <Donut
              size={150}
              slices={STATUSES.map((s) => ({ label: s, value: counts[s], color: STATUS_META[s].color }))}
              center={
                <>
                  <span className="text-2xl font-semibold tabular-nums text-white">{total}</span>
                  <span className="text-xs text-slate2-400">{t({ pt: 'veículos', en: 'vehicles' })}</span>
                </>
              }
            />
            <ul className="space-y-2 text-sm">
              {STATUSES.map((s) => (
                <li key={s} className="flex items-center gap-2 text-ice-200">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_META[s].color }} />
                  {t(STATUS_META[s].label)}
                  <span className="ml-auto pl-3 tabular-nums text-slate2-400">{counts[s]}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="rounded-xl border border-white/10 p-4 lg:col-span-3" aria-label={t({ pt: 'Faturamento por mês', en: 'Revenue by month' })}>
          <h3 className="text-sm font-medium text-ice-200">{t({ pt: 'Faturamento por mês', en: 'Revenue by month' })}</h3>
          <div className="mt-3">
            <BarChart
              height={190}
              data={REVENUE.map((v, i) => ({ label: t(MONTHS[i]), value: v, color: i === REVENUE.length - 1 ? '#7CB4FF' : '#3B5B94' }))}
              format={(n) => `${Math.round(n / 1000)}k`}
              textColor="#B9C8DD"
            />
          </div>
          <p className="mt-1 text-xs text-slate2-400">{t({ pt: 'Valores em milhares de R$', en: 'Values in thousands of R$' })}</p>
        </section>
      </div>

      <section className="rounded-xl border border-white/10 p-4" aria-label={t({ pt: 'Veículos', en: 'Vehicles' })}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t({ pt: 'Filtrar por status', en: 'Filter by status' })}>
            {(['all', ...STATUSES] as const).map((s) => {
              const on = filter === s
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setFilter(s)
                    setLimit(PAGE)
                  }}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    on ? 'border-accent bg-accent/15 text-white' : 'border-white/15 text-ice-300 hover:border-white/40'
                  }`}
                >
                  {s === 'all' ? t({ pt: 'Todos', en: 'All' }) : t(STATUS_META[s].label)}
                </button>
              )
            })}
          </div>
          <div>
            <label htmlFor="fleet-search" className="sr-only">
              {t({ pt: 'Buscar por placa, modelo ou cliente', en: 'Search by plate, model or client' })}
            </label>
            <input
              id="fleet-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setLimit(PAGE)
              }}
              placeholder={t({ pt: 'Buscar placa, modelo, cliente', en: 'Search plate, model, client' })}
              className="w-full rounded-lg border border-white/15 bg-navy-950 px-3 py-2 text-sm text-white placeholder:text-slate2-400 sm:w-64"
            />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate2-400">
                <th className="py-2 pr-3 font-medium">{t({ pt: 'Placa', en: 'Plate' })}</th>
                <th className="py-2 pr-3 font-medium">{t({ pt: 'Modelo', en: 'Model' })}</th>
                <th className="py-2 pr-3 font-medium">{t({ pt: 'Cliente', en: 'Client' })}</th>
                <th className="py-2 pr-3 text-right font-medium">Km</th>
                <th className="py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, limit).map((v) => (
                <tr key={v.plate} className="border-b border-white/5 text-ice-200 transition-colors hover:bg-white/[0.03]">
                  <td className="py-2.5 pr-3 font-mono text-xs text-white">{v.plate}</td>
                  <td className="py-2.5 pr-3">{t(v.model)}</td>
                  <td className="py-2.5 pr-3">{v.client}</td>
                  <td className="py-2.5 pr-3 text-right tabular-nums">{fmtInt(v.km)}</td>
                  <td className="py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <span className="h-2 w-2 rounded-full" style={{ background: STATUS_META[v.status].color }} />
                      {t(STATUS_META[v.status].label)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && (
            <p className="py-8 text-center text-sm text-slate2-400">{t({ pt: 'Nenhum veículo encontrado.', en: 'No vehicles found.' })}</p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate2-400">
          <span>
            {Math.min(limit, rows.length)} / {rows.length}
          </span>
          {rows.length > limit && (
            <button
              type="button"
              onClick={() => setLimit((l) => l + PAGE)}
              className="rounded-full border border-white/15 px-3 py-1.5 text-ice-200 transition-colors hover:border-white/40"
            >
              {t({ pt: 'Ver mais', en: 'Show more' })}
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
