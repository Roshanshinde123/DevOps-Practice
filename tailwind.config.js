/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mitaoe: {
          navy: '#172B4D',
          blue: '#52677F',
          sky: '#52677F',
          bronze: '#A68B65',
          tint: '#F7F5F0',
          surface: '#F7F5F0',
          border: '#D8D2C7',
          text: '#343A40',
          muted: '#858585',
          success: '#2F6F5E',
          warning: '#B57B24',
          danger: '#B83A3A',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 10px -3px rgba(23, 43, 77, 0.06), 0 1px 2px rgba(23, 43, 77, 0.04)',
        panel: '0 10px 28px -12px rgba(23, 43, 77, 0.12), 0 2px 6px rgba(23, 43, 77, 0.04)',
        glass: '0 4px 20px -6px rgba(23, 43, 77, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
      },
    },
  },
  plugins: [],
};
