import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useI18n } from '@/shared/i18n'
import { CANDIDATES, TOTAL_VOTERS, VOTER_TITLES, initials, type Candidate, type VoteCode } from './data'

const FIM_MS = 2200

function Avatar({ c }: { c: Candidate }) {
  return (
    <svg width="76" height="92" viewBox="0 0 76 92" role="img" aria-label={c.name} className="shrink-0 rounded-md">
      <rect width="76" height="92" fill={c.color} />
      <circle cx="38" cy="34" r="14" fill="#fff" opacity="0.18" />
      <path d="M8 92c2-22 14-30 30-30s28 8 30 30z" fill="#fff" opacity="0.18" />
      <text x="38" y="80" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">
        {initials(c.name)}
      </text>
    </svg>
  )
}

function Key({ children, className, onClick, label, disabled }: { children: ReactNode; className: string; onClick: () => void; label?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-disabled={disabled}
      className={`select-none rounded-md font-semibold shadow-[0_2px_0_rgba(0,0,0,0.5)] transition-transform duration-100 active:translate-y-[1px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  )
}

function beep(ref: { current: AudioContext | null }) {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return
  const ctx = (ref.current ??= new AC())
  if (ctx.state === 'suspended') void ctx.resume()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const now = ctx.currentTime
  osc.type = 'square'
  osc.frequency.value = 880
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.1, now + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.35)
}

export function Urna({ current, remaining, onCast }: { current: number | null; remaining: number; onCast: (code: VoteCode) => void }) {
  const { t } = useI18n()
  const [digits, setDigits] = useState('')
  const [blank, setBlank] = useState(false)
  const [ended, setEnded] = useState(false)
  const [sound, setSound] = useState(false)
  const timer = useRef<number>()
  const audio = useRef<AudioContext | null>(null)

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
      void audio.current?.close()
    },
    [],
  )

  const locked = current === null || ended
  const cand = CANDIDATES.find((c) => c.number === digits)
  const wrong = digits.length === 2 && !cand

  const press = (d: string) => {
    if (locked || blank || digits.length >= 2) return
    setDigits(digits + d)
  }
  const pressBlank = () => {
    if (locked || digits.length > 0) return
    setBlank(true)
  }
  const pressFix = () => {
    if (locked) return
    setDigits('')
    setBlank(false)
  }
  const pressOk = () => {
    if (locked) return
    let code: VoteCode
    if (blank) code = 'B'
    else if (digits.length === 2) code = cand ? cand.number : 'N'
    else return
    onCast(code)
    setEnded(true)
    if (sound) beep(audio)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setEnded(false)
      setDigits('')
      setBlank(false)
    }, FIM_MS)
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const onButton = (e.target as HTMLElement).closest('button') !== null
    if (/^[0-9]$/.test(e.key)) press(e.key)
    else if (e.key === 'Enter' && !onButton) pressOk()
    else if (e.key === 'Backspace') pressFix()
    else return
    e.preventDefault()
  }

  const toggleSound = () => {
    const next = !sound
    setSound(next)
    if (next) beep(audio)
  }

  const num = (i: number) => digits[i] ?? ''
  const kBlank = t({ pt: 'BRANCO', en: 'BLANK' })
  const kFix = t({ pt: 'CORRIGE', en: 'FIX' })
  const kOk = t({ pt: 'CONFIRMA', en: 'CONFIRM' })

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate2-400">
        <p>
          {current === null
            ? t({ pt: 'Todos os eleitores já votaram', en: 'All voters have voted' })
            : t({
                pt: `Eleitor atual: título ${VOTER_TITLES[current]} · faltam ${remaining} de ${TOTAL_VOTERS}`,
                en: `Current voter: card ${VOTER_TITLES[current]} · ${remaining} of ${TOTAL_VOTERS} left`,
              })}
        </p>
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={sound}
          className={`rounded-full border px-3 py-1 transition-colors duration-150 ${sound ? 'border-accent/60 text-accent' : 'border-white/15 text-slate2-400 hover:text-ice-200'}`}
        >
          {sound ? t({ pt: 'Som: ligado', en: 'Sound: on' }) : t({ pt: 'Som: desligado', en: 'Sound: off' })}
        </button>
      </div>

      <div
        tabIndex={0}
        onKeyDown={onKey}
        aria-label={t({
          pt: 'Urna eletrônica. Use as teclas 0 a 9, Enter para confirmar e Backspace para corrigir.',
          en: 'Voting machine. Use keys 0 to 9, Enter to confirm and Backspace to correct.',
        })}
        className="grid gap-3 rounded-2xl bg-[#c3c6c0] p-3 shadow-xl shadow-black/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-4 md:grid-cols-[1fr_232px]"
      >
        {/* Tela */}
        <div className="flex min-h-[340px] flex-col rounded-lg border-2 border-[#555a52] bg-[#f4f6f1] p-4 text-[#111] sm:min-h-[380px] sm:p-5" aria-live="polite">
          {current === null ? (
            <div className="m-auto text-center">
              <p className="text-xl font-bold">{t({ pt: 'VOTAÇÃO ENCERRADA', en: 'VOTING CLOSED' })}</p>
              <p className="mt-2 text-sm text-[#333]">
                {t({ pt: 'Use "Zerar urna" na aba Apuração.', en: 'Use "Reset box" in the Tally tab.' })}
              </p>
            </div>
          ) : ended ? (
            <div className="m-auto text-center">
              <p className="text-7xl font-black tracking-widest">{t({ pt: 'FIM', en: 'END' })}</p>
              <p className="mt-3 text-sm text-[#333]">{t({ pt: 'Seu voto foi registrado.', en: 'Your vote was recorded.' })}</p>
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#333]">{t({ pt: 'Seu voto para', en: 'Your vote for' })}</p>
              <p className="text-2xl font-bold sm:text-3xl">{t({ pt: 'Presidente', en: 'President' })}</p>

              {blank ? (
                <p className="m-auto text-center text-3xl font-bold sm:text-4xl">{t({ pt: 'VOTO EM BRANCO', en: 'BLANK VOTE' })}</p>
              ) : (
                <>
                  <div className="mt-4 flex items-center gap-2">
                    <span className="mr-1 text-sm">{t({ pt: 'Número:', en: 'Number:' })}</span>
                    {[0, 1].map((i) => (
                      <span
                        key={i}
                        className={`flex h-12 w-10 items-center justify-center rounded border-2 text-3xl font-bold tabular-nums ${
                          i === digits.length ? 'border-[#111]' : 'border-[#777]'
                        }`}
                      >
                        {num(i)}
                      </span>
                    ))}
                  </div>

                  {cand && (
                    <div className="mt-4 flex items-start gap-4">
                      <dl className="min-w-0 flex-1 text-sm leading-relaxed">
                        <dt className="text-xs text-[#444]">{t({ pt: 'Nome:', en: 'Name:' })}</dt>
                        <dd className="mb-1 text-lg font-bold">{cand.name}</dd>
                        <dt className="text-xs text-[#444]">{t({ pt: 'Partido:', en: 'Party:' })}</dt>
                        <dd className="font-semibold">
                          {cand.party} ({cand.partyShort})
                        </dd>
                      </dl>
                      <Avatar c={cand} />
                    </div>
                  )}

                  {wrong && (
                    <div className="mt-5">
                      <p className="text-xl font-bold">{t({ pt: 'NÚMERO ERRADO', en: 'WRONG NUMBER' })}</p>
                      <p className="text-xl font-bold">{t({ pt: 'VOTO NULO', en: 'NULL VOTE' })}</p>
                    </div>
                  )}
                </>
              )}

              <div className="mt-auto border-t border-[#999] pt-3 text-xs leading-relaxed text-[#222]">
                <p className="font-semibold">{t({ pt: 'Aperte a tecla:', en: 'Press the key:' })}</p>
                <p>
                  <b>{kOk}</b> {t({ pt: 'para confirmar este voto', en: 'to confirm this vote' })}
                </p>
                <p>
                  <b>{kFix}</b> {t({ pt: 'para reiniciar este voto', en: 'to restart this vote' })}
                </p>
                <p>
                  <b>{kBlank}</b> {t({ pt: 'para votar em branco', en: 'to vote blank' })}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Teclado */}
        <div className="rounded-lg bg-[#2d3033] p-3">
          <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c9cdd1]">{t({ pt: 'Urna eletrônica', en: 'Voting machine' })}</p>
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <Key key={d} onClick={() => press(d)} disabled={locked} className="h-11 bg-[#15171a] text-lg text-white hover:bg-[#23262a]">
                {d}
              </Key>
            ))}
            <span aria-hidden />
            <Key onClick={() => press('0')} disabled={locked} className="h-11 bg-[#15171a] text-lg text-white hover:bg-[#23262a]">
              0
            </Key>
            <span aria-hidden />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Key onClick={pressBlank} disabled={locked} className="h-12 bg-[#f4f6f1] text-[11px] uppercase text-black hover:bg-white">
              {kBlank}
            </Key>
            <Key onClick={pressFix} disabled={locked} className="h-12 bg-[#f08a24] text-[11px] uppercase text-black hover:bg-[#f69a3e]">
              {kFix}
            </Key>
            <Key onClick={pressOk} disabled={locked} className="h-12 bg-[#2fa84f] text-[11px] uppercase text-black hover:bg-[#3dbb5f]">
              {kOk}
            </Key>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate2-400">
        {t({
          pt: 'Clique na urna para usar o teclado: 0-9, Enter (confirma) e Backspace (corrige).',
          en: 'Click the machine to use the keyboard: 0-9, Enter (confirm) and Backspace (fix).',
        })}
      </p>
    </div>
  )
}
