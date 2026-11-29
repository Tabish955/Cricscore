import type { Config } from 'tailwindcss'

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        slate: { 400: '#596b80', 500: '#596b80' },
        pine: {
          950: '#12263f',
          900: '#19344f',
          800: '#213e59',
          700: '#2d516e',
          600: '#395f7b',
          100: '#e8edf3',
          50: '#f2f5f9',
        },
        paper: '#f3f5f8',
        card: '#ffffff',
        edge: '#dce2e9',
        ink: '#182b43',
        brass: {
          DEFAULT: '#bd302d',
          deep: '#982421',
          light: '#ffb2a7',
        },
        live: '#ac2725',
        liveSoft: '#ffffff',
      },
      fontFamily: {
        display: ['"Barlow Condensed"', '"Archivo Variable"', 'sans-serif'],
        sans: ['"Archivo Variable"', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        verdict: ['0.95rem', { lineHeight: '1.35' }],
      },
      boxShadow: {
        card: '0 1px 2px rgba(18,38,63,0.04)',
        lift: '0 4px 16px rgba(18,38,63,0.09)',
      },
    },
  },
  plugins: [],
} satisfies Config
