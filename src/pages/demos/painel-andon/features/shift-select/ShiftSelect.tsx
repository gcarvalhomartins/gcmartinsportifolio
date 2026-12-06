import { useI18n } from '@/shared/i18n'
import type { Shift } from '../../entities/machine/model'

const SHIFTS: Shift[] = [1, 2, 3]

/** Camada features (FSD): seleção de turno. */
export function ShiftSelect({ value, onChange }: { value: Shift; onChange: (s: Shift) => void }) {
  const { t } = useI18n()
  return (
    <div role="group" aria-label={t({ pt: 'Turno', en: 'Shift' })} className="inline-flex items-center gap-2">
      <span className="text-xs text-slate2-400">{t({ pt: 'Turno', en: 'Shift' })}</span>
      <div className="inline-flex rounded-lg border border-white/10 p-0.5">
        {SHIFTS.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={value === s}
            onClick={() => onChange(s)}
            className={`min-w-9 rounded-md px-3 py-1 text-sm transition-colors duration-150 ${
              value === s ? 'bg-amber-300 font-semibold text-navy-950' : 'text-ice-200 hover:bg-white/10'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}
