import { useEffect, useRef, useState } from 'react'
import { rand } from '@/shared/lib/seed'
import type { IrrStatus, Reading } from './data'

export interface LogLine {
  id: number
  text: string
  kind: 'ok' | 'err' | 'cmd' | 'dim'
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
const r1 = (n: number) => Math.round(n * 10) / 10
const clock = () => new Date().toLocaleTimeString('pt-BR')

/**
 * Simula o loop do script Python no Raspberry Pi: a cada ~2 s lê o DHT22 e faz
 * POST em receive_dados (de vez em quando o sensor falha e tenta de novo).
 * Também registra no log as mudanças de `comands.status`.
 */
export function useSim(base: Reading[], irr: IrrStatus) {
  const [live, setLive] = useState<Reading[]>([])
  const [log, setLog] = useState<LogLine[]>([
    { id: 0, text: '$ python3 emi_sensor.py', kind: 'dim' },
  ])
  const nextId = useRef(1)
  const last = useRef<Reading>(base[base.length - 1])
  const n = useRef(0)
  const irrRef = useRef<IrrStatus>(irr)
  const prevIrr = useRef<IrrStatus>('idle')

  const push = (lines: Omit<LogLine, 'id'>[]) =>
    setLog((l) => [...l, ...lines.map((x) => ({ ...x, id: nextId.current++ }))].slice(-14))

  useEffect(() => {
    irrRef.current = irr
    if (prevIrr.current === irr) return
    prevIrr.current = irr
    const c = clock()
    if (irr === 'pendente') {
      push([{ text: `${c} POST /rest/v1/comands 201  {"status":"pendente"}`, kind: 'cmd' }])
    } else if (irr === 'executando') {
      push([
        { text: `${c} GET /rest/v1/comands?status=eq.pendente 200`, kind: 'cmd' },
        { text: `${c} PATCH /rest/v1/comands 204  {"status":"executando"}`, kind: 'cmd' },
      ])
    } else if (irr === 'concluído') {
      push([{ text: `${c} PATCH /rest/v1/comands 204  {"status":"concluído"}`, kind: 'cmd' }])
    }
  }, [irr])

  useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return
      n.current += 1
      const r = rand(9000 + n.current)
      const c = clock()
      if (n.current > 1 && r.next() < 0.14) {
        push([
          { text: `${c} RuntimeError: DHT sensor not found, retrying`, kind: 'err' },
        ])
        return
      }
      const prev = last.current
      const watering = irrRef.current === 'executando'
      const next: Reading = {
        id: prev.id + 1,
        ts: Date.now(),
        temp: r1(clamp(prev.temp + r.float(-0.4, 0.4), 15, 36)),
        hum: r1(clamp(prev.hum + r.float(-0.8, 0.8) + (watering ? 1.2 : 0), 25, 95)),
      }
      last.current = next
      setLive((l) => [...l, next])
      push([
        { text: `${c} POST /rest/v1/receive_dados 201`, kind: 'ok' },
        { text: `{"temperatura":${next.temp},"umidade":${next.hum}}`, kind: 'dim' },
      ])
    }, 2000)
    return () => clearInterval(id)
  }, [])

  return { live, log }
}
