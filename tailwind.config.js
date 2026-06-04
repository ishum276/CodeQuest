/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        serif:   ['"Crimson Text"', 'Georgia', 'serif'],
        display: ['Cinzel', 'Georgia', 'serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'SF Mono', 'Menlo', 'monospace'],
      },
      colors: {
        galaxy: {
          bg:    '#050a1a',
          deep:  '#030712',
          card:  '#0d1225',
        },
        stone: {
          900: '#0a0806',
          800: '#140f0a',
          700: '#1f1710',
          600: '#2c2117',
          vein: '#8B5E3C',
        },
        torch: '#f5a623',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow':       'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          from: { boxShadow: '0 0 10px rgba(139,92,246,0.3)' },
          to:   { boxShadow: '0 0 25px rgba(139,92,246,0.6), 0 0 50px rgba(139,92,246,0.2)' },
        },
      },
    },
  },
  plugins: [],
}
