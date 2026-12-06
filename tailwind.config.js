/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070D1A',
          900: '#0B1220',
          800: '#0F1B33',
          700: '#162447',
          600: '#1E3160',
          500: '#2A4380',
        },
        ice: {
          50: '#F6F9FD',
          100: '#EBF1F9',
          200: '#D8E2F0',
          300: '#B9C8DD',
        },
        slate2: {
          400: '#8A99B3',
          500: '#5B6B86',
          600: '#43526B',
        },
        accent: {
          DEFAULT: '#7CB4FF',
          strong: '#2F6FDE',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      maxWidth: {
        page: '72rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .6s ease-out both',
      },
    },
  },
  plugins: [],
}
