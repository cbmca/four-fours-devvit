/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/client/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        navy: '#0F1117',
        amber: '#F5A623',
        surface: '#1E2130',
        border: '#2A2F45',
      },
    },
  },
  plugins: [],
};
