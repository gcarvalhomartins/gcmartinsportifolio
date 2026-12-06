import type { SVGProps } from 'react'

const paths = {
  home: <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1v-8Z" />,
  chart: <path d="M4 20V4M4 16l5-5 4 3 7-8M20 20H4" />,
  thermo: (
    <>
      <path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0Z" />
      <path d="M12 9v7" />
    </>
  ),
  drop: <path d="M12 3s6 6.2 6 11a6 6 0 0 1-12 0c0-4.8 6-11 6-11Z" />,
  refresh: <path d="M20 5v5h-5M4 19v-5h5M18.3 10A7 7 0 0 0 6 7.5L4 10M5.7 14A7 7 0 0 0 18 16.5l2-2.5" />,
  alert: <path d="M12 4 2.5 20h19L12 4ZM12 10v4.5M12 17.5v.01" />,
  left: <path d="m14 6-6 6 6 6" />,
  right: <path d="m10 6 6 6-6 6" />,
  sprout: <path d="M12 21v-9M12 12c0-4 2.5-6 7-6 0 4-2.5 6-7 6ZM12 15c0-3-2-5-6-5 0 3 2 5 6 5Z" />,
} as const

export type GlyphName = keyof typeof paths

export function Glyph({ name, size = 18, ...rest }: { name: GlyphName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...rest}
    >
      {paths[name]}
    </svg>
  )
}
