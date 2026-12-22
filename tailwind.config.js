/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        obsidian: {
          950: '#0b0c10',
          900: '#101219',
          850: '#151822',
          800: '#1b1f2c',
          700: '#252b3b',
          600: '#323a4f',
        },
        coral: {
          400: '#ff8a80',
          500: '#f06a6a',
          600: '#e05252',
        },
        iris: {
          400: '#9c8fff',
          500: '#7c6df2',
          600: '#6454dc',
        },
        mint: {
          400: '#5eead4',
          500: '#2dd4bf',
        },
      },
      boxShadow: {
        card: '0 32px 80px -24px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.06)',
        coralGlow: '0 12px 32px -8px rgba(240, 106, 106, 0.45)',
        irisGlow: '0 0 40px -10px rgba(124, 109, 242, 0.45)',
      },
      backgroundImage: {
        'radial-fade': 'radial-gradient(circle at center, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};
