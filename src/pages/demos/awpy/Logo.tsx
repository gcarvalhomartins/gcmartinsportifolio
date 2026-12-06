import { GREEN } from './data'

/** Símbolo próprio (folha) + wordmark em texto. Não é o logo oficial. */
export function Logo({ size = 28, text = true }: { size?: number; text?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
        <rect width="24" height="24" rx="7" fill={GREEN} />
        <g
          transform="translate(5 5) scale(.58)"
          fill="none"
          stroke="#070D1A"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19c2-4 5-7 9-9" />
        </g>
      </svg>
      {text && (
        <span className="text-lg font-semibold tracking-tight text-white" style={{ fontSize: size * 0.7 }}>
          Awpy
        </span>
      )}
    </span>
  )
}
