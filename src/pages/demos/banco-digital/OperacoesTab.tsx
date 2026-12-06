import { useState, type FormEvent } from 'react'
import { useI18n, type L10n } from '@/shared/i18n'
import { balanceOf, fmtCents, parseMoney, type Conta, type Ledger, type TxType } from './data'
import { ACCENT, Field, btnPrimary, inputCls } from './ui'

export interface Posting {
  accId: string
  tipo: TxType
  desc: L10n
  cents: number
}

type Op = 'deposito' | 'pagamento' | 'transferencia'
const MAX_CENTS = 1_000_000_000

export function OperacoesTab({
  conta,
  contas,
  ledger,
  onPost,
}: {
  conta: Conta
  contas: Conta[]
  ledger: Ledger
  onPost: (entries: Posting[]) => void
}) {
  const { t } = useI18n()
  const [op, setOp] = useState<Op>('deposito')
  const [valor, setValor] = useState('')
  const [desc, setDesc] = useState('')
  const [dest, setDest] = useState('')
  const [errs, setErrs] = useState<Partial<Record<'valor' | 'desc' | 'dest', string>>>({})
  const [ok, setOk] = useState<string>('')

  const balance = balanceOf(ledger)
  const ops: { key: Op; label: string; route: string }[] = [
    { key: 'deposito', label: t({ pt: 'Depósito', en: 'Deposit' }), route: 'POST /transacoes/deposito' },
    { key: 'pagamento', label: t({ pt: 'Pagamento', en: 'Payment' }), route: 'POST /transacoes/pagamento' },
    { key: 'transferencia', label: t({ pt: 'Transferência', en: 'Transfer' }), route: 'POST /transacoes/transferencia' },
  ]
  const route = ops.find((o) => o.key === op)?.route ?? ''

  const pick = (k: Op) => {
    setOp(k)
    setErrs({})
    setOk('')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errs = {}
    const cents = parseMoney(valor)
    if (!Number.isFinite(cents) || cents <= 0) next.valor = t({ pt: 'Informe um valor maior que zero.', en: 'Enter an amount greater than zero.' })
    else if (cents > MAX_CENTS) next.valor = t({ pt: 'Valor acima do limite da operação.', en: 'Amount above the operation limit.' })
    else if (op !== 'deposito' && cents > balance) {
      next.valor = t({
        pt: `Saldo insuficiente. Disponível: ${fmtCents(balance)}.`,
        en: `Insufficient balance. Available: ${fmtCents(balance)}.`,
      })
    }
    if (op === 'pagamento' && !desc.trim()) next.desc = t({ pt: 'Informe o beneficiário.', en: 'Enter the payee.' })
    const target = contas.find((c) => c.id === dest)
    if (op === 'transferencia') {
      if (!dest) next.dest = t({ pt: 'Selecione a conta de destino.', en: 'Select the destination account.' })
      else if (dest === conta.id) next.dest = t({ pt: 'O destino deve ser diferente da origem.', en: 'Destination must differ from the origin.' })
    }
    setErrs(next)
    setOk('')
    if (Object.keys(next).length > 0) return

    if (op === 'deposito') {
      onPost([{ accId: conta.id, tipo: 'deposito', desc: { pt: 'Depósito em conta', en: 'Account deposit' }, cents }])
      setOk(t({ pt: `Depósito de ${fmtCents(cents)} realizado.`, en: `Deposit of ${fmtCents(cents)} completed.` }))
    } else if (op === 'pagamento') {
      const name = desc.trim()
      onPost([{ accId: conta.id, tipo: 'pagamento', desc: { pt: name, en: name }, cents: -cents }])
      setOk(t({ pt: `Pagamento de ${fmtCents(cents)} realizado.`, en: `Payment of ${fmtCents(cents)} completed.` }))
    } else if (target) {
      onPost([
        { accId: conta.id, tipo: 'transferencia', desc: { pt: `Transferência enviada · ${target.nome}`, en: `Transfer sent · ${target.nome}` }, cents: -cents },
        { accId: target.id, tipo: 'transferencia', desc: { pt: `Transferência recebida · ${conta.nome}`, en: `Transfer received · ${conta.nome}` }, cents },
      ])
      setOk(t({ pt: `Transferência de ${fmtCents(cents)} para ${target.nome}.`, en: `Transfer of ${fmtCents(cents)} to ${target.nome}.` }))
    }
    setValor('')
    setDesc('')
  }

  const describedBy = (id: string, has: boolean) => (has ? `${id}-msg` : undefined)

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <form onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-4 rounded-xl border border-white/10 bg-navy-800/50 p-5">
        <div role="group" aria-label={t({ pt: 'Tipo de operação', en: 'Operation type' })} className="flex flex-wrap gap-1.5">
          {ops.map((o) => (
            <button
              key={o.key}
              type="button"
              aria-pressed={op === o.key}
              onClick={() => pick(o.key)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-150 focus-visible:outline-accent ${
                op === o.key ? 'border-white/40 bg-white/10 text-white' : 'border-white/10 text-slate2-400 hover:text-ice-200'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>

        {op === 'pagamento' && (
          <Field id="bd-desc" label={t({ pt: 'Beneficiário / descrição', en: 'Payee / description' })} error={errs.desc}>
            <input
              id="bd-desc"
              className={inputCls}
              value={desc}
              maxLength={40}
              onChange={(e) => setDesc(e.target.value)}
              aria-invalid={errs.desc ? true : undefined}
              aria-describedby={describedBy('bd-desc', !!errs.desc)}
              placeholder={t({ pt: 'ex.: Conta de água', en: 'e.g. Water bill' })}
            />
          </Field>
        )}

        {op === 'transferencia' && (
          <Field id="bd-dest" label={t({ pt: 'Conta de destino', en: 'Destination account' })} error={errs.dest}>
            <select
              id="bd-dest"
              className={inputCls}
              value={dest}
              onChange={(e) => setDest(e.target.value)}
              aria-invalid={errs.dest ? true : undefined}
              aria-describedby={describedBy('bd-dest', !!errs.dest)}
            >
              <option value="">{t({ pt: 'Selecione…', en: 'Select…' })}</option>
              {contas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} · {c.agencia}/{c.numero}
                  {c.id === conta.id ? ` (${t({ pt: 'conta atual', en: 'current account' })})` : ''}
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field id="bd-valor" label={t({ pt: 'Valor (R$)', en: 'Amount (R$)' })} error={errs.valor}>
          <input
            id="bd-valor"
            className={`${inputCls} tabular-nums`}
            inputMode="decimal"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="0,00"
            aria-invalid={errs.valor ? true : undefined}
            aria-describedby={describedBy('bd-valor', !!errs.valor)}
          />
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-slate2-400">{route}</span>
          <button type="submit" className={btnPrimary} style={{ background: ACCENT }}>
            {t({ pt: 'Confirmar', en: 'Confirm' })}
          </button>
        </div>
        <p role="status" className="min-h-[1.25rem] text-sm text-emerald-300">
          {ok}
        </p>
      </form>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="rounded-xl border border-white/10 bg-navy-800/50 p-5">
          <p className="text-xs text-slate2-400">{t({ pt: 'Saldo da conta ativa', en: 'Active account balance' })}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-white">{fmtCents(balance)}</p>
          <p className="mt-1 text-xs text-slate2-400">
            {conta.nome} · {conta.agencia}/{conta.numero}
          </p>
        </div>
        <ul className="flex list-none flex-col gap-2 rounded-xl border border-white/10 p-5 text-xs leading-relaxed text-slate2-400">
          <li>{t({ pt: 'Valor deve ser maior que zero.', en: 'Amount must be greater than zero.' })}</li>
          <li>{t({ pt: 'Pagamentos e transferências exigem saldo.', en: 'Payments and transfers require funds.' })}</li>
          <li>{t({ pt: 'Destino deve ser diferente da origem.', en: 'Destination must differ from the origin.' })}</li>
        </ul>
      </div>
    </div>
  )
}
