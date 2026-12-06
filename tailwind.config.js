/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060B16',
          900: '#0A1220',
          800: '#0F1A30',
          700: '#162447',
          600: '#1E3160',
          500: '#2A4380',
        },
        ice: {
          50: '#F6F8FB',
          100: '#EBF1F9',
          200: '#D8E2F0',
          300: '#B9C8DD',
        },
        slate2: {
          400: '#8A99B3',
          500: '#5B6B86',
          600: '#43526B',
        },
        // neon: acento ciano e azul-elétrico, como o brilho de um letreiro
        accent: {
          DEFAULT: '#3DE3FF',
          strong: '#4C86FF',
        },
      },
      fontFamily: {
        sans: ['"Manrope Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      maxWidth: {
        page: '70rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'page-in': {
          '0%': { opacity: '0', transform: 'translateY(18px) scale(.995)', filter: 'blur(6px)' },
          '100%': { opacity: '1', transform: 'none', filter: 'none' },
        },
        'route-bar': {
          '0%': { transform: 'scaleX(0)', opacity: '1' },
          '70%': { transform: 'scaleX(1)', opacity: '1' },
          '100%': { transform: 'scaleX(1)', opacity: '0' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(.2,.7,.2,1) both',
        float: 'float 6s ease-in-out infinite',
        'page-in': 'page-in .55s cubic-bezier(.2,.7,.2,1) backwards',
        'route-bar': 'route-bar .75s cubic-bezier(.4,0,.2,1) both',
      },
    },
  },
  plugins: [],
}
