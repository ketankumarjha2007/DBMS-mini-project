import colors from 'tailwindcss/colors';

// Gold scale used wherever a blue-family class still appears
const gold = {
  50: '#fbf7ee',
  100: '#f6ecd5',
  200: '#eedaab',
  300: '#e6c67f',
  400: '#d8b46a',
  500: '#b8924a',
  600: '#8a6a24',
  700: '#72561e',
  800: '#584319',
  900: '#3d2f13',
  950: '#231a0a',
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        campus: {
          bg: '#0c0a09',
          card: '#1b1917',
          border: '#292524',
          muted: '#78716c',
          primary: '#d8b46a',
          primaryHover: '#e6c67f',
          accent: '#a9c48a',
          accentHover: '#93b072',
          lightBg: '#fafaf9',
          lightCard: '#ffffff',
          lightBorder: '#e7e5e4',
        },
        // Bluish greys become warm greys
        zinc: colors.stone,
        slate: colors.stone,
        gray: colors.stone,
        // Blue-family accents become gold
        blue: gold,
        indigo: gold,
        sky: gold,
        violet: gold,
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'Times New Roman', 'serif'],
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease-out',
      },
    },
  },
  plugins: [],
};