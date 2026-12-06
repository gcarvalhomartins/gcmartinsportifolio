import type { ReactNode } from 'react'

/* Gráficos SVG leves, sem dependências. Todos escalam com a largura do container. */

export function Sparkline({
  values,
  color = '#7CB4FF',
  height = 40,
  fill = true,
}: {
  values: number[]
  color?: string
  height?: number
  fill?: boolean
}) {
  const w = 120
  const h = 32
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pts = values.map((v, i) => [(i / Math.max(values.length - 1, 1)) * w, h - 3 - ((v - min) / span) * (h - 6)])
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={height} preserveAspectRatio="none" aria-hidden>
      {fill && <path d={`${line} L${w},${h} L0,${h} Z`} fill={color} opacity={0.12} />}
      <path d={line} fill="none" stroke={color} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export interface BarDatum {
  label: string
  value: number
  color?: string
}

/** Barras verticais (padrão) ou horizontais. */
export function BarChart({
  data,
  height = 180,
  color = '#7CB4FF',
  horizontal = false,
  format = (n: number) => String(n),
  textColor = '#8A99B3',
  showValues = true,
}: {
  data: BarDatum[]
  height?: number
  color?: string
  horizontal?: boolean
  format?: (n: number) => string
  textColor?: string
  showValues?: boolean
}) {
  const max = Math.max(...data.map((d) => d.value), 1)

  if (horizontal) {
    return (
      <div className="flex flex-col gap-2" role="img" aria-label="bar chart">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-3 text-xs">
            <span className="w-28 shrink-0 truncate" style={{ color: textColor }}>
              {d.label}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${(d.value / max) * 100}%`, background: d.color ?? color }}
              />
            </div>
            {showValues && (
              <span className="w-12 shrink-0 text-right tabular-nums" style={{ color: textColor }}>
                {format(d.value)}
              </span>
            )}
          </div>
        ))}
      </div>
    )
  }

  const W = 400
  const H = height
  const padB = 22
  const padT = 14
  const bw = W / data.length
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="bar chart">
      {data.map((d, i) => {
        const bh = ((H - padB - padT) * d.value) / max
        const x = i * bw + bw * 0.18
        const y = H - padB - bh
        return (
          <g key={d.label}>
            <rect x={x} y={y} width={bw * 0.64} height={bh} rx={3} fill={d.color ?? color} />
            {showValues && (
              <text x={x + bw * 0.32} y={y - 4} textAnchor="middle" fontSize={9} fill={textColor}>
                {format(d.value)}
              </text>
            )}
            <text x={x + bw * 0.32} y={H - 7} textAnchor="middle" fontSize={9} fill={textColor}>
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export interface Series {
  name: string
  color: string
  values: number[]
}

export function LineChart({
  series,
  labels,
  height = 180,
  yMin,
  yMax,
  textColor = '#8A99B3',
  gridColor = 'rgba(255,255,255,0.08)',
}: {
  series: Series[]
  labels?: string[]
  height?: number
  yMin?: number
  yMax?: number
  textColor?: string
  gridColor?: string
}) {
  const W = 400
  const H = height
  const padL = 28
  const padR = 8
  const padT = 10
  const padB = 20
  const all = series.flatMap((s) => s.values)
  const lo = yMin ?? Math.min(...all)
  const hi = yMax ?? Math.max(...all)
  const span = hi - lo || 1
  const n = Math.max(...series.map((s) => s.values.length))
  const x = (i: number) => padL + (i / Math.max(n - 1, 1)) * (W - padL - padR)
  const y = (v: number) => padT + (1 - (v - lo) / span) * (H - padT - padB)
  const ticks = [0, 0.5, 1].map((f) => lo + f * span)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="line chart">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke={gridColor} />
          <text x={padL - 5} y={y(t) + 3} textAnchor="end" fontSize={9} fill={textColor}>
            {Math.round(t)}
          </text>
        </g>
      ))}
      {labels?.map((l, i) =>
        i % Math.ceil(labels.length / 6) === 0 ? (
          <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize={9} fill={textColor}>
            {l}
          </text>
        ) : null,
      )}
      {series.map((s) => (
        <path
          key={s.name}
          d={s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}
          fill="none"
          stroke={s.color}
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}

export interface Slice {
  label: string
  value: number
  color: string
}

export function Donut({
  slices,
  size = 160,
  thickness = 18,
  center,
  trackColor = 'rgba(255,255,255,0.08)',
}: {
  slices: Slice[]
  size?: number
  thickness?: number
  center?: ReactNode
  trackColor?: string
}) {
  const total = slices.reduce((a, s) => a + s.value, 0) || 1
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  let acc = 0
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label="donut chart">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={thickness} />
        {slices.map((s) => {
          const len = (s.value / total) * c
          const el = (
            <circle
              key={s.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={thickness}
              strokeDasharray={`${Math.max(len - 2, 0)} ${c - Math.max(len - 2, 0)}`}
              strokeDashoffset={-acc}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          )
          acc += len
          return el
        })}
      </svg>
      {center && <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>}
    </div>
  )
}

/** Medidor semicircular (ex.: progresso de meta). */
export function Gauge({
  value,
  max,
  size = 220,
  color = '#7CB4FF',
  trackColor = 'rgba(255,255,255,0.1)',
  children,
}: {
  value: number
  max: number
  size?: number
  color?: string
  trackColor?: string
  children?: ReactNode
}) {
  const stroke = 16
  const r = (size - stroke) / 2
  const cx = size / 2
  const cy = size / 2
  const arc = Math.PI * r
  const pct = Math.min(Math.max(value / max, 0), 1)
  const d = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`
  return (
    <div className="relative" style={{ width: size, height: size / 2 + stroke }}>
      <svg viewBox={`0 0 ${size} ${size / 2 + stroke}`} width={size} height={size / 2 + stroke} role="img" aria-label="gauge">
        <path d={d} fill="none" stroke={trackColor} strokeWidth={stroke} strokeLinecap="round" />
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arc * pct} ${arc}`}
          style={{ transition: 'stroke-dasharray .8s ease' }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">{children}</div>
    </div>
  )
}

export function ProgressBar({
  value,
  max = 100,
  color = '#7CB4FF',
  trackColor = 'rgba(255,255,255,0.1)',
  height = 6,
}: {
  value: number
  max?: number
  color?: string
  trackColor?: string
  height?: number
}) {
  return (
    <div className="w-full overflow-hidden rounded-full" style={{ background: trackColor, height }}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }}
      />
    </div>
  )
}
