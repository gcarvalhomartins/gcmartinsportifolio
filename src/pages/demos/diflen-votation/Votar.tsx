import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Icon, ProgressBar } from '@/shared/ui'
import { useI18n } from '@/shared/i18n'
import { avatarColor, initials, isEmail, maskPhone, type Candidato, type Categoria } from './data'
import { ACCENT, Field, btnGhost, btnPrimary, inputCls } from './ui'

interface Dados {
  nome: string
  tel: string
  email: string
  gostou: string
  naoGostou: string
}

const emptyDados: Dados = { nome: '', tel: '', email: '', gostou: '', naoGostou: '' }

export function Avatar({ nome, size = 40 }: { nome: string; size?: number }) {
  return (
    <span
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-full font-semibold text-navy-950"
      style={{ width: size, height: size, background: avatarColor(nome), fontSize: size * 0.36 }}
    >
      {initials(nome)}
    </span>
  )
}

function Panel({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-white/10 bg-navy-800/50 p-5">{children}</div>
}

export function Votar({
  cats,
  cands,
  sentCount,
  onSubmit,
  onGoApuracao,
}: {
  cats: Categoria[]
  cands: Candidato[]
  sentCount: number
  onSubmit: (picks: Record<number, number>) => void
  onGoApuracao: () => void
}) {
  const { t } = useI18n()
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [ci, setCi] = useState(0)
  const [dados, setDados] = useState<Dados>(emptyDados)
  const [errs, setErrs] = useState<Partial<Record<'nome' | 'tel' | 'email', string>>>({})
  const [picks, setPicks] = useState<Record<number, number>>({})
  const [sending, setSending] = useState(false)
  const [protocol, setProtocol] = useState('')

  const active = cats.filter((c) => cands.some((x) => x.categoriaId === c.id))
  const idx = Math.min(ci, Math.max(active.length - 1, 0))
  const cat = active[idx]
  const valid = active.filter((c) => {
    const id = picks[c.id]
    return id !== undefined && cands.some((x) => x.id === id && x.categoriaId === c.id)
  })
  const candName = (id: number) => cands.find((x) => x.id === id)?.nome ?? ''

  useEffect(() => {
    if (!sending) return
    const id = setTimeout(() => {
      const clean: Record<number, number> = {}
      for (const c of valid) clean[c.id] = picks[c.id]
      onSubmit(clean)
      setProtocol(`DV-${String(sentCount + 1).padStart(4, '0')}`)
      setSending(false)
      setStep(4)
    }, 700)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sending])

  const setD = (k: keyof Dados, v: string) => setDados((d) => ({ ...d, [k]: v }))

  const next1 = (e: FormEvent) => {
    e.preventDefault()
    const n: typeof errs = {}
    if (dados.nome.trim().length < 3) n.nome = t({ pt: 'Informe seu nome.', en: 'Enter your name.' })
    const digits = dados.tel.replace(/\D/g, '')
    if (digits.length < 10) n.tel = t({ pt: 'Telefone com DDD.', en: 'Phone with area code.' })
    if (!isEmail(dados.email)) n.email = t({ pt: 'E-mail inválido.', en: 'Invalid e-mail.' })
    setErrs(n)
    if (Object.keys(n).length === 0) setStep(2)
  }

  const reset = () => {
    setDados(emptyDados)
    setPicks({})
    setCi(0)
    setErrs({})
    setStep(1)
  }

  const pct = step === 1 ? 0 : step === 2 ? 33.3 + (valid.length / Math.max(active.length, 1)) * 33.3 : step === 3 ? 66.6 : 100
  const labels = [t({ pt: 'Dados', en: 'Details' }), t({ pt: 'Categorias', en: 'Categories' }), t({ pt: 'Revisão', en: 'Review' })]
  const desc = (id: string, has: boolean) => (has ? `${id}-msg` : undefined)

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      {step < 4 && (
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <ol className="flex gap-4">
              {labels.map((l, i) => (
                <li key={l} aria-current={step === i + 1 ? 'step' : undefined} className={step === i + 1 ? 'font-medium text-white' : 'text-slate2-400'}>
                  {i + 1}. {l}
                </li>
              ))}
            </ol>
            <span className="text-slate2-400">
              {t({ pt: 'Passo', en: 'Step' })} {step} / 3
            </span>
          </div>
          <ProgressBar value={pct} color={ACCENT} />
        </div>
      )}

      {step === 1 && (
        <form onSubmit={next1} noValidate>
          <Panel>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field id="dv-nome" label={t({ pt: 'Nome', en: 'Name' })} error={errs.nome}>
                  <input id="dv-nome" className={inputCls} value={dados.nome} maxLength={60} autoComplete="off" onChange={(e) => setD('nome', e.target.value)} aria-invalid={errs.nome ? true : undefined} aria-describedby={desc('dv-nome', !!errs.nome)} />
                </Field>
              </div>
              <Field id="dv-tel" label={t({ pt: 'Telefone', en: 'Phone' })} error={errs.tel}>
                <input id="dv-tel" className={inputCls} inputMode="tel" placeholder="(00) 00000-0000" autoComplete="off" value={dados.tel} onChange={(e) => setD('tel', maskPhone(e.target.value))} aria-invalid={errs.tel ? true : undefined} aria-describedby={desc('dv-tel', !!errs.tel)} />
              </Field>
              <Field id="dv-email" label="E-mail" error={errs.email}>
                <input id="dv-email" type="email" className={inputCls} placeholder="nome@exemplo.com" autoComplete="off" value={dados.email} onChange={(e) => setD('email', e.target.value)} aria-invalid={errs.email ? true : undefined} aria-describedby={desc('dv-email', !!errs.email)} />
              </Field>
              <Field id="dv-gostou" label={t({ pt: 'O que mais gostou', en: 'What you liked most' })}>
                <textarea id="dv-gostou" rows={3} maxLength={280} className={`${inputCls} resize-none`} value={dados.gostou} onChange={(e) => setD('gostou', e.target.value)} />
              </Field>
              <Field id="dv-naogostou" label={t({ pt: 'O que menos gostou', en: 'What you liked least' })}>
                <textarea id="dv-naogostou" rows={3} maxLength={280} className={`${inputCls} resize-none`} value={dados.naoGostou} onChange={(e) => setD('naoGostou', e.target.value)} />
              </Field>
            </div>
            <div className="mt-5 flex justify-end">
              <button type="submit" className={btnPrimary} style={{ background: ACCENT }}>
                {t({ pt: 'Continuar', en: 'Continue' })}
                <Icon name="arrowRight" size={16} />
              </button>
            </div>
          </Panel>
        </form>
      )}

      {step === 2 && (
        <Panel>
          {!cat ? (
            <p className="py-8 text-center text-sm text-slate2-400">{t({ pt: 'Nenhuma categoria com candidatos.', en: 'No categories with candidates.' })}</p>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate2-400">
                  {t({ pt: 'Categoria', en: 'Category' })} {idx + 1} / {active.length}
                </p>
                <p className="text-xs text-slate2-400">
                  {valid.length} / {active.length} {t({ pt: 'votos', en: 'votes' })}
                </p>
              </div>
              <fieldset className="min-w-0">
                <legend className="mb-3 text-lg font-semibold text-white">{t(cat)}</legend>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {cands
                    .filter((x) => x.categoriaId === cat.id)
                    .map((x) => (
                      <label key={x.id} className="relative block cursor-pointer">
                        <input
                          type="radio"
                          name={`cat-${cat.id}`}
                          className="peer sr-only"
                          checked={picks[cat.id] === x.id}
                          onChange={() => setPicks((p) => ({ ...p, [cat.id]: x.id }))}
                        />
                        <span className="flex items-center gap-3 rounded-xl border border-white/10 bg-navy-900 p-3 transition-colors duration-150 hover:border-white/30 peer-checked:border-[#FF7AA8] peer-checked:bg-white/[0.06] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                          <Avatar nome={x.nome} />
                          <span className="min-w-0 flex-1 truncate text-sm font-medium text-white">{x.nome}</span>
                          {picks[cat.id] === x.id && (
                            <span style={{ color: ACCENT }}>
                              <Icon name="check" size={18} />
                            </span>
                          )}
                        </span>
                      </label>
                    ))}
                </div>
              </fieldset>

              <div role="group" aria-label={t({ pt: 'Ir para categoria', en: 'Go to category' })} className="mt-5 flex flex-wrap gap-1.5">
                {active.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCi(i)}
                    aria-label={`${i + 1}: ${t(c)}`}
                    aria-current={i === idx ? 'step' : undefined}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs tabular-nums transition-colors duration-150 focus-visible:outline-accent ${
                      i === idx ? 'border-white bg-white text-navy-950' : valid.includes(c) ? 'border-transparent text-navy-950' : 'border-white/15 text-slate2-400 hover:text-ice-200'
                    }`}
                    style={valid.includes(c) && i !== idx ? { background: ACCENT } : undefined}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between gap-2">
                <button type="button" onClick={() => (idx === 0 ? setStep(1) : setCi(idx - 1))} className={btnGhost}>
                  <Icon name="arrowLeft" size={16} />
                  {t({ pt: 'Voltar', en: 'Back' })}
                </button>
                <button type="button" onClick={() => (idx === active.length - 1 ? setStep(3) : setCi(idx + 1))} className={btnPrimary} style={{ background: ACCENT }}>
                  {idx === active.length - 1 ? t({ pt: 'Revisar', en: 'Review' }) : t({ pt: 'Próxima', en: 'Next' })}
                  <Icon name="arrowRight" size={16} />
                </button>
              </div>
            </>
          )}
        </Panel>
      )}

      {step === 3 && (
        <Panel>
          <h4 className="mb-3 text-lg font-semibold text-white">{t({ pt: 'Revise seu voto', en: 'Review your vote' })}</h4>
          <dl className="mb-4 grid gap-x-6 gap-y-2 border-b border-white/10 pb-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate2-400">{t({ pt: 'Nome', en: 'Name' })}</dt>
              <dd className="text-white">{dados.nome}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate2-400">{t({ pt: 'Telefone', en: 'Phone' })}</dt>
              <dd className="text-white">{dados.tel}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate2-400">E-mail</dt>
              <dd className="break-all text-white">{dados.email}</dd>
            </div>
          </dl>
          <ul className="flex list-none flex-col divide-y divide-white/5">
            {active.map((c, i) => {
              const id = picks[c.id]
              const name = valid.includes(c) ? candName(id) : ''
              return (
                <li key={c.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="text-slate2-400">{t(c)}</span>
                  <span className="flex min-w-0 items-center gap-2">
                    <span className={`truncate ${name ? 'text-white' : 'text-slate2-400'}`}>{name || t({ pt: 'Em branco', en: 'Blank' })}</span>
                    <button type="button" onClick={() => { setCi(i); setStep(2) }} className="shrink-0 rounded-md px-1.5 py-0.5 text-xs text-ice-300 underline hover:text-white focus-visible:outline-accent" aria-label={`${t({ pt: 'Alterar', en: 'Change' })}: ${t(c)}`}>
                      {t({ pt: 'alterar', en: 'change' })}
                    </button>
                  </span>
                </li>
              )
            })}
          </ul>
          {valid.length === 0 && <p className="mt-3 text-xs text-rose-300">{t({ pt: 'Escolha ao menos uma categoria para enviar.', en: 'Pick at least one category to submit.' })}</p>}
          <div className="mt-5 flex items-center justify-between gap-2">
            <button type="button" onClick={() => setStep(2)} className={btnGhost} disabled={sending}>
              <Icon name="arrowLeft" size={16} />
              {t({ pt: 'Voltar', en: 'Back' })}
            </button>
            <button type="button" onClick={() => setSending(true)} disabled={sending || valid.length === 0} className={`${btnPrimary} disabled:cursor-not-allowed disabled:opacity-50`} style={{ background: ACCENT }}>
              {sending ? t({ pt: 'Enviando…', en: 'Sending…' }) : t({ pt: 'Enviar voto', en: 'Submit vote' })}
            </button>
          </div>
        </Panel>
      )}

      {step === 4 && (
        <Panel>
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full text-navy-950" style={{ background: ACCENT }}>
              <Icon name="check" size={24} />
            </span>
            <h4 className="text-xl font-semibold text-white" role="status">
              {t({ pt: 'Voto registrado!', en: 'Vote recorded!' })}
            </h4>
            <p className="max-w-sm text-sm text-ice-300">
              {t({ pt: 'Obrigado por participar. Seu voto já aparece na apuração.', en: 'Thanks for taking part. Your vote already shows in the results.' })}
            </p>
            <pre className="w-full max-w-sm overflow-x-auto rounded-lg border border-white/10 bg-navy-950 p-3 text-left font-mono text-xs leading-relaxed text-ice-200">{`POST /voto → 201 Created\n{ "protocolo": "${protocol}", "categorias": ${valid.length} }`}</pre>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={onGoApuracao} className={btnPrimary} style={{ background: ACCENT }}>
                {t({ pt: 'Ver apuração', en: 'See results' })}
              </button>
              <button type="button" onClick={reset} className={btnGhost}>
                {t({ pt: 'Novo voto', en: 'New vote' })}
              </button>
            </div>
          </div>
        </Panel>
      )}
    </div>
  )
}
