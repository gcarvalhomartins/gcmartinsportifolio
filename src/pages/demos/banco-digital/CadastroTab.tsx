import { useState, type FormEvent } from 'react'
import { useI18n } from '@/shared/i18n'
import {
  ageFrom,
  generateCnpj,
  generateCpf,
  isValidCnpj,
  isValidCpf,
  maskCnpj,
  maskCpf,
  onlyDigits,
  type AccountKind,
  type Conta,
} from './data'
import { ACCENT, Field, btnGhost, btnPrimary, inputCls } from './ui'

const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

type Errs = Partial<Record<'nome' | 'doc' | 'nasc', string>>

export function CadastroTab({ contas, onRegister }: { contas: Conta[]; onRegister: (c: Omit<Conta, 'id' | 'agencia' | 'numero'>) => Conta }) {
  const { t } = useI18n()
  const [kind, setKind] = useState<AccountKind>('PF')
  const [nome, setNome] = useState('')
  const [doc, setDoc] = useState('')
  const [nasc, setNasc] = useState('')
  const [errs, setErrs] = useState<Errs>({})
  const [ok, setOk] = useState('')
  const [gen, setGen] = useState(0)

  const isPF = kind === 'PF'
  const digits = onlyDigits(doc)
  const need = isPF ? 11 : 14
  const complete = digits.length === need
  const valid = isPF ? isValidCpf(doc) : isValidCnpj(doc)

  const switchKind = (k: AccountKind) => {
    setKind(k)
    setDoc('')
    setErrs({})
    setOk('')
  }

  const generate = () => {
    const n = gen + 1
    setGen(n)
    setDoc(isPF ? maskCpf(generateCpf(n * 7919 + 13)) : maskCnpj(generateCnpj(n * 7919 + 29)))
    setErrs((e) => ({ ...e, doc: undefined }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Errs = {}
    if (nome.trim().length < 3) next.nome = isPF ? t({ pt: 'Informe o nome completo.', en: 'Enter the full name.' }) : t({ pt: 'Informe a razão social.', en: 'Enter the company name.' })
    if (!valid) next.doc = isPF ? t({ pt: 'CPF inválido (dígitos verificadores).', en: 'Invalid CPF (check digits).' }) : t({ pt: 'CNPJ inválido (dígitos verificadores).', en: 'Invalid CNPJ (check digits).' })
    else if (contas.some((c) => c.doc === digits)) next.doc = t({ pt: 'Documento já cadastrado.', en: 'Document already registered.' })
    if (isPF) {
      const age = ageFrom(nasc)
      if (!nasc || Number.isNaN(age) || age < 0 || age > 120) next.nasc = t({ pt: 'Informe uma data válida.', en: 'Enter a valid date.' })
      else if (age < 18) next.nasc = t({ pt: `Apenas maiores de 18 anos (idade: ${age}).`, en: `Adults only, 18 or older (age: ${age}).` })
    }
    setErrs(next)
    setOk('')
    if (Object.keys(next).length > 0) return
    const c = onRegister({ tipo: kind, nome: nome.trim(), doc: digits, nascimento: isPF ? nasc : undefined })
    setOk(t({ pt: `Cliente cadastrado. Conta ${c.agencia}/${c.numero} criada.`, en: `Client registered. Account ${c.agencia}/${c.numero} created.` }))
    setNome('')
    setDoc('')
    setNasc('')
  }

  const docHint = !doc ? (
    t({ pt: `${need} dígitos`, en: `${need} digits` })
  ) : !complete ? (
    `${digits.length}/${need}`
  ) : valid ? (
    <span className="text-emerald-300">{t({ pt: 'Dígitos verificadores válidos', en: 'Valid check digits' })}</span>
  ) : (
    <span className="text-rose-300">{t({ pt: 'Dígitos verificadores inválidos', en: 'Invalid check digits' })}</span>
  )

  const docLabel = isPF ? 'CPF' : 'CNPJ'
  const desc = (id: string, has: boolean) => (has ? `${id}-msg` : undefined)

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <form onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-4 rounded-xl border border-white/10 bg-navy-800/50 p-5">
        <div role="group" aria-label={t({ pt: 'Tipo de cliente', en: 'Client type' })} className="flex gap-1.5">
          {(['PF', 'PJ'] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => switchKind(k)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-150 focus-visible:outline-accent ${
                kind === k ? 'border-white/40 bg-white/10 text-white' : 'border-white/10 text-slate2-400 hover:text-ice-200'
              }`}
            >
              {k === 'PF' ? t({ pt: 'Pessoa Física', en: 'Individual' }) : t({ pt: 'Pessoa Jurídica', en: 'Company' })}
            </button>
          ))}
        </div>

        <Field id="bd-nome" label={isPF ? t({ pt: 'Nome completo', en: 'Full name' }) : t({ pt: 'Razão social', en: 'Company name' })} error={errs.nome}>
          <input
            id="bd-nome"
            className={inputCls}
            value={nome}
            maxLength={80}
            onChange={(e) => setNome(e.target.value)}
            aria-invalid={errs.nome ? true : undefined}
            aria-describedby={desc('bd-nome', !!errs.nome)}
          />
        </Field>

        <Field id="bd-doc" label={docLabel} error={errs.doc} hint={docHint}>
          <div className="flex gap-2">
            <input
              id="bd-doc"
              className={`${inputCls} font-mono`}
              inputMode="numeric"
              value={doc}
              placeholder={isPF ? '000.000.000-00' : '00.000.000/0000-00'}
              onChange={(e) => setDoc(isPF ? maskCpf(e.target.value) : maskCnpj(e.target.value))}
              aria-invalid={errs.doc ? true : undefined}
              aria-describedby="bd-doc-msg"
            />
            <button type="button" onClick={generate} className={`${btnGhost} shrink-0`}>
              {isPF ? t({ pt: 'Gerar CPF válido', en: 'Generate valid CPF' }) : t({ pt: 'Gerar CNPJ válido', en: 'Generate valid CNPJ' })}
            </button>
          </div>
        </Field>

        {isPF && (
          <Field
            id="bd-nasc"
            label={t({ pt: 'Data de nascimento', en: 'Date of birth' })}
            error={errs.nasc}
            hint={t({ pt: 'Maioridade: 18 anos ou mais.', en: 'Age of majority: 18 or older.' })}
          >
            <input
              id="bd-nasc"
              type="date"
              className={inputCls}
              value={nasc}
              max={todayIso()}
              onChange={(e) => setNasc(e.target.value)}
              aria-invalid={errs.nasc ? true : undefined}
              aria-describedby="bd-nasc-msg"
            />
          </Field>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-slate2-400">{isPF ? 'POST /usuarios/pf' : 'POST /usuarios/pj'}</span>
          <button type="submit" className={btnPrimary} style={{ background: ACCENT }}>
            {t({ pt: 'Cadastrar', en: 'Register' })}
          </button>
        </div>
        <p role="status" className="min-h-[1.25rem] text-sm text-emerald-300">
          {ok}
        </p>
        <p className="text-xs leading-relaxed text-slate2-400">
          {t({
            pt: 'Números gerados são inventados e passam apenas na validação matemática.',
            en: 'Generated numbers are made up and only pass the mathematical check.',
          })}
        </p>
      </form>

      <section className="min-w-0" aria-label={t({ pt: 'Clientes cadastrados', en: 'Registered clients' })}>
        <h4 className="mb-3 text-sm font-semibold text-white">
          {t({ pt: 'Clientes cadastrados', en: 'Registered clients' })} <span className="font-normal text-slate2-400">({contas.length})</span>
        </h4>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
            <caption className="sr-only">{t({ pt: 'Clientes cadastrados', en: 'Registered clients' })}</caption>
            <thead>
              <tr className="border-b border-white/10 bg-navy-800/60 text-xs text-slate2-400">
                <th scope="col" className="px-3 py-2.5 font-medium">{t({ pt: 'Tipo', en: 'Type' })}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{t({ pt: 'Nome', en: 'Name' })}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{t({ pt: 'Documento', en: 'Document' })}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{t({ pt: 'Conta', en: 'Account' })}</th>
              </tr>
            </thead>
            <tbody>
              {contas.map((c) => (
                <tr key={c.id} className="border-b border-white/5 text-ice-200 last:border-0 hover:bg-white/[0.03]">
                  <td className="px-3 py-2.5">
                    <span className="rounded-md border border-white/15 px-1.5 py-0.5 text-xs text-ice-300">{c.tipo}</span>
                  </td>
                  <td className="px-3 py-2.5 font-medium text-white">{c.nome}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs">{c.tipo === 'PF' ? maskCpf(c.doc) : maskCnpj(c.doc)}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs text-slate2-400">
                    {c.agencia}/{c.numero}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
