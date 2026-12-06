import { Fragment } from 'react'
import { Icon } from '@/shared/ui'
import type { FlowStep } from './types'

/** Diagrama de arquitetura em caixas (HTML/CSS, sem imagem). */
export function FlowDiagram({ steps }: { steps: FlowStep[] }) {
  return (
    <ol className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
      {steps.map((s, i) => (
        <Fragment key={s.label}>
          {i > 0 && (
            <li aria-hidden className="flex justify-center text-slate2-400">
              <Icon name="arrowRight" size={18} className="rotate-90 md:rotate-0" />
            </li>
          )}
          <li className="flex-1 rounded-xl border border-ice-200 bg-white px-4 py-4 text-center">
            <p className="text-sm font-semibold text-navy-900">{s.label}</p>
            {s.sub && <p className="mt-1 font-mono text-xs text-slate2-500">{s.sub}</p>}
          </li>
        </Fragment>
      ))}
    </ol>
  )
}
