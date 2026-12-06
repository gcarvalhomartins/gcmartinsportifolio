import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { useI18n } from '@/shared/i18n'
import { Icon, ProgressBar } from '@/shared/ui'
import {
  COUPONS,
  GREEN,
  INITIAL_COLLECTIONS,
  MATERIALS,
  brl,
  centsFor,
  couponCode,
  fmtKg,
  type Collection,
  type MaterialId,
} from './data'
import { Logo } from './Logo'

type Screen = 'login' | 'home' | 'coupons'

const MAX_KG = 50

function Ticket({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 8V6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2a2 2 0 0 0 0-4v0a2 2 0 0 0 0-4Z" />
      <path d="M14 5v3M14 11v2M14 16v3" />
    </svg>
  )
}

function Login({ onEnter }: { onEnter: () => void }) {
  const { t } = useI18n()
  const btn =
    'flex w-full items-center justify-center rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-white/10'
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-5 pb-6 text-center">
      <Logo size={52} />
      <div>
        <h3 className="text-lg font-semibold text-white">{t({ pt: 'Recicle e ganhe cashback', en: 'Recycle and earn cashback' })}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate2-400">
          {t({ pt: 'Cada quilo reciclado vira saldo para usar em parceiros.', en: 'Every recycled kilo becomes balance to spend at partners.' })}
        </p>
      </div>
      <div className="flex w-full flex-col gap-2.5">
        <button type="button" className={btn} onClick={onEnter}>
          {t({ pt: 'Continuar com Google', en: 'Continue with Google' })}
        </button>
        <button type="button" className={btn} onClick={onEnter}>
          {t({ pt: 'Continuar com Apple', en: 'Continue with Apple' })}
        </button>
      </div>
      <p className="text-[10px] text-slate2-400">Supabase Auth · {t({ pt: 'demonstração, sem login real', en: 'demo, no real sign-in' })}</p>
    </div>
  )
}

function BalanceCard({ grams, cents }: { grams: number; cents: number }) {
  const { t } = useI18n()
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10">
      <div className="bg-navy-900 p-3">
        <p className="text-[11px] text-slate2-400">{t({ pt: 'Reciclados', en: 'Recycled' })}</p>
        <p className="mt-1 text-xl font-semibold tabular-nums text-white">{fmtKg(grams)}</p>
      </div>
      <div className="bg-navy-900 p-3">
        <p className="text-[11px] text-slate2-400">{t({ pt: 'Cashback', en: 'Cashback' })}</p>
        <p className="mt-1 text-xl font-semibold tabular-nums" style={{ color: GREEN }}>
          {brl(cents)}
        </p>
      </div>
    </div>
  )
}

function parseKg(raw: string): { grams: number } | { error: string } {
  const v = raw.trim()
  if (!v) return { error: 'empty' }
  if (!/^\d+([.,]\d{1,2})?$/.test(v)) return { error: 'invalid' }
  const kg = Number(v.replace(',', '.'))
  if (kg <= 0) return { error: 'zero' }
  if (kg > MAX_KG) return { error: 'max' }
  return { grams: Math.round(kg * 1000) }
}

function Home({
  grams,
  balance,
  collections,
  onRegister,
}: {
  grams: number
  balance: number
  collections: Collection[]
  onRegister: (material: MaterialId, grams: number) => void
}) {
  const { t } = useI18n()
  const uid = useId()
  const [material, setMaterial] = useState<MaterialId>('pet')
  const [kg, setKg] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)

  useEffect(() => {
    if (!ok) return
    const id = setTimeout(() => setOk(null), 2800)
    return () => clearTimeout(id)
  }, [ok])

  const errors: Record<string, string> = {
    empty: t({ pt: 'Informe a quantidade em kg.', en: 'Enter the amount in kg.' }),
    invalid: t({ pt: 'Use um número, ex.: 2,5.', en: 'Use a number, e.g. 2.5.' }),
    zero: t({ pt: 'A quantidade deve ser maior que zero.', en: 'Amount must be greater than zero.' }),
    max: t({ pt: `Máximo de ${MAX_KG} kg por coleta.`, en: `Maximum ${MAX_KG} kg per collection.` }),
  }

  const parsed = parseKg(kg)
  const preview = 'grams' in parsed ? centsFor(material, parsed.grams) : null

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const p = parseKg(kg)
    if ('error' in p) {
      setError(p.error)
      setOk(null)
      return
    }
    setError(null)
    onRegister(material, p.grams)
    setOk(`+${brl(centsFor(material, p.grams))}`)
    setKg('')
  }

  const matName = (id: MaterialId) => {
    const m = MATERIALS.find((x) => x.id === id)
    return m ? t(m.name) : id
  }
  const when = (d: number) =>
    d === 0
      ? t({ pt: 'agora', en: 'just now' })
      : d === 1
        ? t({ pt: 'ontem', en: 'yesterday' })
        : t({ pt: `há ${d} dias`, en: `${d} days ago` })

  return (
    <div className="flex flex-col gap-3.5 px-3 pb-3">
      <div className="flex items-center justify-between pt-1">
        <Logo size={22} />
        <span className="text-[11px] text-slate2-400">{t({ pt: 'Olá!', en: 'Hi!' })}</span>
      </div>
      <BalanceCard grams={grams} cents={balance} />

      <form onSubmit={submit} noValidate className="flex flex-col gap-2.5">
        <fieldset>
          <legend className="mb-1.5 flex w-full items-baseline justify-between text-xs font-semibold text-ice-200">
            {t({ pt: 'Preço por kg', en: 'Price per kg' })}
            <span className="text-[10px] font-normal text-slate2-400">{t({ pt: 'valores ilustrativos', en: 'illustrative values' })}</span>
          </legend>
          <div className="flex flex-col gap-1">
            {MATERIALS.map((m) => (
              <label key={m.id} className="block cursor-pointer">
                <input
                  type="radio"
                  name={`${uid}-mat`}
                  value={m.id}
                  checked={material === m.id}
                  onChange={() => setMaterial(m.id)}
                  className="peer sr-only"
                />
                <span
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-ice-200 transition-colors duration-150 hover:bg-white/10 peer-checked:border-[#34D399] peer-checked:bg-[#34D399]/10 peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#34D399]"
                >
                  <i className="h-2 w-2 rounded-full" style={{ background: m.dot }} />
                  {t(m.name)}
                  <span className="ml-auto font-medium tabular-nums">{brl(m.cents)}/kg</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor={`${uid}-kg`} className="mb-1 block text-xs font-semibold text-ice-200">
            {t({ pt: 'Quantidade (kg)', en: 'Amount (kg)' })}
          </label>
          <input
            id={`${uid}-kg`}
            inputMode="decimal"
            autoComplete="off"
            placeholder="2,5"
            value={kg}
            onChange={(e) => {
              setKg(e.target.value)
              if (error) setError(null)
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${uid}-err` : undefined}
            className={`w-full rounded-xl border bg-navy-950 px-3 py-2 text-sm text-white placeholder:text-slate2-500 ${
              error ? 'border-red-400/70' : 'border-white/15'
            }`}
          />
          {error && (
            <p id={`${uid}-err`} role="alert" className="mt-1 text-[11px] text-red-300">
              {errors[error]}
            </p>
          )}
          {!error && preview !== null && (
            <p className="mt-1 text-[11px] text-slate2-400">
              {matName(material)} · ≈ {brl(preview)}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full rounded-full px-4 py-2.5 text-sm font-semibold text-navy-950 transition-opacity duration-150 hover:opacity-90"
          style={{ background: GREEN }}
        >
          {t({ pt: 'Registrar coleta', en: 'Log collection' })}
        </button>
        <p role="status" className="min-h-[1rem] text-center text-[11px]" style={{ color: GREEN }}>
          {ok ? `${t({ pt: 'Coleta registrada', en: 'Collection logged' })} ${ok}` : ''}
        </p>
      </form>

      <div>
        <h4 className="mb-1.5 text-xs font-semibold text-ice-200">{t({ pt: 'Coletas recentes', en: 'Recent collections' })}</h4>
        <ul className="flex flex-col gap-1.5">
          {collections.slice(0, 5).map((c) => (
            <li key={c.id} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px]">
              <i className="h-2 w-2 shrink-0 rounded-full" style={{ background: MATERIALS.find((m) => m.id === c.material)?.dot }} />
              <span className="min-w-0 truncate text-white">
                {matName(c.material)} · {fmtKg(c.grams)}
              </span>
              <span className="ml-auto shrink-0 font-medium tabular-nums" style={{ color: GREEN }}>
                +{brl(c.cents)}
              </span>
              <span className="w-14 shrink-0 text-right text-slate2-400">{when(c.daysAgo)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Coupons({
  balance,
  codes,
  onRedeem,
}: {
  balance: number
  codes: Record<number, string>
  onRedeem: (id: number, cents: number) => void
}) {
  const { t } = useI18n()
  return (
    <div className="flex flex-col gap-3 px-3 pb-3">
      <div className="flex items-center justify-between pt-1">
        <h3 className="text-base font-semibold text-white">{t({ pt: 'Cupons', en: 'Coupons' })}</h3>
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium tabular-nums" style={{ color: GREEN }}>
          {brl(balance)}
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {COUPONS.map((c) => {
          const can = balance >= c.cents
          const code = codes[c.id]
          return (
            <li key={c.id} className="rounded-2xl border border-white/10 bg-white/5 p-3">
              <div className="flex items-start gap-2.5">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-navy-950"
                  style={{ background: c.hue }}
                  aria-hidden
                >
                  {c.partner[0]}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">{c.partner}</p>
                  <p className="text-xs text-ice-300">{t(c.title)}</p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tabular-nums text-white">{brl(c.cents)}</span>
                <button
                  type="button"
                  disabled={!can}
                  onClick={() => onRedeem(c.id, c.cents)}
                  className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-navy-950 transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate2-400 disabled:hover:opacity-100"
                  style={can ? { background: GREEN } : undefined}
                >
                  {can ? t({ pt: 'Resgatar', en: 'Redeem' }) : t({ pt: 'Saldo insuficiente', en: 'Not enough balance' })}
                </button>
              </div>
              {!can && (
                <div className="mt-2">
                  <ProgressBar value={balance} max={c.cents} color={GREEN} height={4} />
                  <p className="mt-1 text-[10px] text-slate2-400">
                    {t({ pt: `Faltam ${brl(c.cents - balance)}`, en: `${brl(c.cents - balance)} to go` })}
                  </p>
                </div>
              )}
              {code && (
                <p className="mt-2 rounded-lg border border-dashed px-2 py-1 text-center font-mono text-[11px] text-white" style={{ borderColor: `${GREEN}80` }}>
                  {t({ pt: 'Seu código', en: 'Your code' })}: {code}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function AwpyApp() {
  const { t } = useI18n()
  const [screen, setScreen] = useState<Screen>('login')
  const [collections, setCollections] = useState<Collection[]>(INITIAL_COLLECTIONS)
  const [spent, setSpent] = useState(0)
  const [codes, setCodes] = useState<Record<number, string>>({})
  const [redeems, setRedeems] = useState(0)

  const grams = collections.reduce((a, c) => a + c.grams, 0)
  const balance = collections.reduce((a, c) => a + c.cents, 0) - spent

  const register = (material: MaterialId, g: number) =>
    setCollections((l) => [{ id: Math.max(0, ...l.map((x) => x.id)) + 1, material, grams: g, cents: centsFor(material, g), daysAgo: 0 }, ...l])

  const redeem = (id: number, cents: number) => {
    if (balance < cents) return
    setSpent((s) => s + cents)
    setCodes((c) => ({ ...c, [id]: couponCode(redeems + 1) }))
    setRedeems((n) => n + 1)
  }

  const tabs: { id: Screen; label: string; icon: ReactNode }[] = [
    { id: 'login', label: t({ pt: 'Entrar', en: 'Sign in' }), icon: <Icon name="arrowRight" size={17} /> },
    { id: 'home', label: t({ pt: 'Início', en: 'Home' }), icon: <Icon name="leaf" size={17} /> },
    { id: 'coupons', label: t({ pt: 'Cupons', en: 'Coupons' }), icon: <Ticket size={17} /> },
  ]

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
        {screen === 'login' && <Login onEnter={() => setScreen('home')} />}
        {screen === 'home' && <Home grams={grams} balance={balance} collections={collections} onRegister={register} />}
        {screen === 'coupons' && <Coupons balance={balance} codes={codes} onRedeem={redeem} />}
      </div>
      <nav className="grid grid-cols-3 border-t border-white/10 bg-navy-950 px-2 py-1.5" aria-label={t({ pt: 'Navegação do app', en: 'App navigation' })}>
        {tabs.map((x) => {
          const on = screen === x.id
          return (
            <button
              key={x.id}
              type="button"
              aria-current={on ? 'page' : undefined}
              onClick={() => setScreen(x.id)}
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-medium transition-colors duration-150 ${
                on ? 'text-white' : 'text-slate2-400 hover:text-ice-200'
              }`}
            >
              <span
                className="flex h-6 w-12 items-center justify-center rounded-full transition-colors duration-150"
                style={on ? { background: `${GREEN}33`, color: GREEN } : undefined}
              >
                {x.icon}
              </span>
              {x.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
