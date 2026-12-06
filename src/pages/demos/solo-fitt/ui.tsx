import type { ReactNode } from 'react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-white/10 bg-white/[0.03] p-4 ${className}`}>{children}</div>
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <Card>
      <p className="text-xs text-slate2-400">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-slate2-400">{hint}</p>}
    </Card>
  )
}

/** Emblema de rank: anel roxo com a letra do rank. */
export function RankBadge({ id, size = 64 }: { id: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={`Rank ${id}`}>
      <defs>
        <linearGradient id={`sf-g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A78BFA" />
          <stop offset="1" stopColor="#6A0DAD" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="#0F1B33" stroke={`url(#sf-g-${id})`} strokeWidth="3" />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#8B5CF6" strokeOpacity="0.25" />
      <text
        x="32"
        y="32"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={id.length > 1 ? 22 : 28}
        fontWeight={700}
        fill="#fff"
      >
        {id}
      </text>
    </svg>
  )
}
