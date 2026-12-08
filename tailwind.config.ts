/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#07040A',
          900: '#100712',
          850: '#170B19',
          800: '#221024',
        },
        ocai: {
          plum: '#4B122E',
          burgundy: '#6A1940',
          crimson: '#881337',
          emerald: '#0B3529',
          ivory: '#FAF7F2',
          saffron: '#E8A317',
        },
        gold: {
          100: '#FAF3DC',
          200: '#F5DF96',
          300: '#F3C64F',
          400: '#E8A317',
          500: '#D4AF37',
          600: '#A67C13',
        },
        champagne: '#FAF7F2',
        bronze: '#B87333',
      },
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        gold: '0 0 38px -10px rgba(232, 163, 23, 0.42)',
        plum: '0 0 48px -12px rgba(106, 25, 64, 0.65)',
        glass: '0 24px 60px -15px rgba(0, 0, 0, 0.85)',
      },
      animation: {
        'pulse-slow': 'pulse 5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        shimmer: 'shimmer 3.5s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
