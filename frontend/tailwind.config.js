/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f2ff',
          100: '#ece6fd',
          200: '#d8cbfb',
          300: '#bca4f6',
          400: '#9c78ef',
          500: '#7b4ee5',
          600: '#6437d1',
          700: '#5029a8',
          800: '#422288',
          900: '#351c6e',
          950: '#211048',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
