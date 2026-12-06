/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // paleta por variáveis CSS (ver globals.css): escuro por padrão, claro com data-theme="light"
        white: 'rgb(var(--c-ink) / <alpha-value>)', // "tinta": branco no escuro, azul-marinho no claro
        snow: '#ffffff', // branco fixo (texto sobre cores sólidas)
        navy: {
          950: 'rgb(var(--navy-950) / <alpha-value>)',
          900: 'rgb(var(--navy-900) / <alpha-value>)',
          800: 'rgb(var(--navy-800) / <alpha-value>)',
          700: 'rgb(var(--navy-700) / <alpha-value>)',
          600: 'rgb(var(--navy-600) / <alpha-value>)',
          500: 'rgb(var(--navy-500) / <alpha-value>)',
        },
        ice: {
          50: 'rgb(var(--ice-50) / <alpha-value>)',
          100: 'rgb(var(--ice-100) / <alpha-value>)',
          200: 'rgb(var(--ice-200) / <alpha-value>)',
          300: 'rgb(var(--ice-300) / <alpha-value>)',
        },
        slate2: {
          400: 'rgb(var(--slate2-400) / <alpha-value>)',
          500: 'rgb(var(--slate2-500) / <alpha-value>)',
          600: 'rgb(var(--slate2-600) / <alpha-value>)',
        },
        // neon: acento ciano e azul-elétrico, como o brilho de um letreiro
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          strong: 'rgb(var(--accent-strong) / <alpha-value>)',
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
