/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        indigo: {
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5',
        },
        cyan: {
          400: '#22D3EE',
          500: '#06B6D4',
        },
        slate: {
          750: '#1E2535',
          850: '#141824',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        shimmer:  'shimmer 1.5s linear infinite',
        fadeIn:   'fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) both',
        scaleIn:  'scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      keyframes: {
        shimmer: {
          from: { transform: 'translateX(-100%)' },
          to:   { transform: 'translateX(100%)' },
        },
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.95) translateY(8px)' },
          to:   { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
      backgroundImage: {
        'gradient-indigo-cyan': 'linear-gradient(135deg, #6366F1 0%, #22D3EE 100%)',
      },
    },
  },
  plugins: [],
}
