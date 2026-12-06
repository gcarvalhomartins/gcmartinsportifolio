import { useEffect, useMemo, useState } from 'react'
import { DemoPanel } from '@/shared/ui'
import { buildReadings } from './data'
import { FitPhone } from './FitPhone'
import { Hardware } from './Hardware'
import { EmiApp, IRR_TOTAL, type Irrigation } from './Phone'
import { useSim } from './useSim'

/** Demo da EMI: celular (app Expo) + painel do lado do hardware (Raspberry Pi → Supabase). */
export default function Demo() {
  const [base] = useState(() => buildReadings(Date.now()))
  const [irr, setIrr] = useState<Irrigation>({ status: 'idle', left: IRR_TOTAL })
  const [seen, setSeen] = useState(0)
  const { live, log } = useSim(base, irr.status)

  // Ciclo de irrigação: pendente → executando (contagem de 60 s, 2× mais rápida) → concluído.
  useEffect(() => {
    if (irr.status === 'pendente') {
      const id = setTimeout(() => setIrr({ status: 'executando', left: IRR_TOTAL }), 1800)
      return () => clearTimeout(id)
    }
    if (irr.status === 'executando') {
      const id = setInterval(() => {
        setIrr((s) => (s.left <= 1 ? { status: 'concluído', left: 0 } : { ...s, left: s.left - 1 }))
      }, 500)
      return () => clearInterval(id)
    }
    if (irr.status === 'concluído') {
      const id = setTimeout(() => setIrr({ status: 'idle', left: IRR_TOTAL }), 4000)
      return () => clearTimeout(id)
    }
  }, [irr.status])

  const all = useMemo(() => [...base, ...live], [base, live])
  const snapshot = useMemo(() => all.slice(0, base.length + seen), [all, base.length, seen])

  return (
    <DemoPanel>
      <div className="grid items-start gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
        <FitPhone>
          <EmiApp
            all={all}
            snapshot={snapshot}
            irr={irr}
            onRefresh={() => setSeen(live.length)}
            onIrrigate={() => setIrr({ status: 'pendente', left: IRR_TOTAL })}
          />
        </FitPhone>
        <Hardware log={log} irr={irr.status} left={irr.left} />
      </div>
    </DemoPanel>
  )
}
