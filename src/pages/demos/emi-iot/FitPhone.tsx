import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { PhoneFrame } from '@/shared/ui'

/** PhoneFrame que encolhe para caber em telas estreitas (360 px). */
export function FitPhone({ children, max = 300 }: { children: ReactNode; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(max)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setW(Math.max(260, Math.min(max, Math.floor(el.clientWidth))))
    fit()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [max])
  return (
    <div ref={ref} className="w-full min-w-0">
      <PhoneFrame width={w}>{children}</PhoneFrame>
    </div>
  )
}
