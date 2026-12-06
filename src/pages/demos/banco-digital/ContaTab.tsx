import { useMemo, useState } from 'react'
import { BarChart } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { balanceOf, fmtCents, monthKey, type Ledger, type TxType } from './data'
import { ACCENT, inputCls } from './ui'

type Filter = 'all' | TxType
const PAGE = 10

export function ContaTab({ ledger }: { ledger: Ledger }) {
  const { t, lang } = useI18n()
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(PAGE)

  const sorted = useMemo(
    () => [...ledger.txs].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id),
    [ledger.txs],
  )
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return sorted.filter((x) => (filter === 'all' || x.tipo === filter) && (!s || t(x.desc).toLowerCase().includes(s)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sorted, filter, q, lang])

  const balance = balanceOf(ledger)
  const totalIn = ledger.txs.reduce((a, x) => a + (x.cents > 0 ? x.cents : 0), 0)
  const totalOut = ledger.txs.reduce((a, x) => a + (x.cents < 0 ? -x.cents : 0), 0)

  const months = useMemo(() => {
    if (ledger.txs.length === 0) return []
    const asc = [...ledger.txs].sort((a, b) => a.date.localeCompare(b.date))
    const last = monthKey(asc[asc.length - 1].date)
    let y = Number(last.slice(0, 4))
    let m = Number(last.slice(5, 7))
    const keys: string[] = []
    for (let i = 0; i < 6; i++) {
      keys.unshift(`${y}-${String(m).padStart(2, '0')}`)
      m--
      if (m === 0) {
        m = 12
        y--
      }
    }
    return keys.map((k) => ({
      label: new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, 1).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-US', { month: 'short' }).replace('.', ''),
      value: Math.max(0, ledger.opening + asc.filter((x) => monthKey(x.date) <= k).reduce((a, x) => a + x.cents, 0)) / 100,
    }))
  }, [ledger, lang])

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: t({ pt: 'Todos', en: 'All' }) },
    { key: 'deposito', label: t({ pt: 'Depósito', en: 'Deposit' }) },
    { key: 'pagamento', label: t({ pt: 'Pagamento', en: 'Payment' }) },
    { key: 'transferencia', label: t({ pt: 'Transferência', en: 'Transfer' }) },
  ]
  const typeLabel: Record<TxType, string> = {
    deposito: t({ pt: 'Depósito', en: 'Deposit' }),
    pagamento: t({ pt: 'Pagamento', en: 'Payment' }),
    transferencia: t({ pt: 'Transferência', en: 'Transfer' }),
  }
  const fmtDate = (iso: string) =>
    new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-GB')

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="rounded-xl border border-white/10 bg-navy-800/50 p-5">
          <p className="text-xs text-slate2-400">{t({ pt: 'Saldo disponível', en: 'Available balance' })}</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums text-white">{fmtCents(balance)}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-sm">
            <div>
              <dt className="text-xs text-slate2-400">{t({ pt: 'Entradas', en: 'Inflows' })}</dt>
              <dd className="tabular-nums text-emerald-300">{fmtCents(totalIn)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate2-400">{t({ pt: 'Saídas', en: 'Outflows' })}</dt>
              <dd className="tabular-nums text-rose-300">{fmtCents(totalOut)}</dd>
            </div>
          </dl>
        </div>
        <div className="rounded-xl border border-white/10 bg-navy-800/50 p-5">
          <h4 className="mb-2 text-sm font-semibold text-white">{t({ pt: 'Saldo no fim do mês', en: 'Month-end balance' })}</h4>
          {months.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate2-400">{t({ pt: 'Sem movimentações ainda.', en: 'No activity yet.' })}</p>
          ) : (
            <BarChart
              data={months}
              height={170}
              color={ACCENT}
              format={(n) => `${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k`}
            />
          )}
        </div>
      </div>

      <section className="flex min-w-0 flex-col gap-3" aria-label={t({ pt: 'Extrato', en: 'Statement' })}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h4 className="text-sm font-semibold text-white">{t({ pt: 'Extrato', en: 'Statement' })}</h4>
          <div className="w-full sm:w-56">
            <label htmlFor="bd-busca" className="sr-only">
              {t({ pt: 'Buscar no extrato', en: 'Search statement' })}
            </label>
            <input
              id="bd-busca"
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setLimit(PAGE)
              }}
              placeholder={t({ pt: 'Buscar descrição…', en: 'Search description…' })}
              className={inputCls}
            />
          </div>
        </div>
        <div role="group" aria-label={t({ pt: 'Filtrar por tipo', en: 'Filter by type' })} className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => {
                setFilter(f.key)
                setLimit(PAGE)
              }}
              className={`rounded-full border px-3 py-1 text-xs transition-colors duration-150 focus-visible:outline-accent ${
                filter === f.key ? 'border-white/40 bg-white/10 text-white' : 'border-white/10 text-slate2-400 hover:text-ice-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
            <caption className="sr-only">{t({ pt: 'Extrato da conta', en: 'Account statement' })}</caption>
            <thead>
              <tr className="border-b border-white/10 bg-navy-800/60 text-xs text-slate2-400">
                <th scope="col" className="px-3 py-2.5 font-medium">{t({ pt: 'Data', en: 'Date' })}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{t({ pt: 'Descrição', en: 'Description' })}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{t({ pt: 'Tipo', en: 'Type' })}</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">{t({ pt: 'Valor', en: 'Amount' })}</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-10 text-center text-sm text-slate2-400">
                    {t({ pt: 'Nenhuma transação encontrada.', en: 'No transactions found.' })}
                  </td>
                </tr>
              )}
              {shown.slice(0, limit).map((x) => (
                <tr key={x.id} className="border-b border-white/5 text-ice-200 transition-colors duration-150 last:border-0 hover:bg-white/[0.03]">
                  <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate2-400">{fmtDate(x.date)}</td>
                  <td className="px-3 py-2.5 text-white">{t(x.desc)}</td>
                  <td className="px-3 py-2.5 text-xs text-slate2-400">{typeLabel[x.tipo]}</td>
                  <td className={`whitespace-nowrap px-3 py-2.5 text-right tabular-nums ${x.cents > 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {x.cents > 0 ? '+' : '−'} {fmtCents(Math.abs(x.cents))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-3 text-xs text-slate2-400">
          <span>
            {Math.min(limit, shown.length)} / {shown.length} {t({ pt: 'transações', en: 'transactions' })}
          </span>
          {shown.length > limit && (
            <button
              type="button"
              onClick={() => setLimit((l) => l + PAGE)}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-ice-200 hover:bg-white/5 focus-visible:outline-accent"
            >
              {t({ pt: 'Ver mais', en: 'Show more' })}
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
