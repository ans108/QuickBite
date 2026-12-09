/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        qb: {
          blue: '#0078AE',
          'blue-hover': '#006290',
          'blue-light': '#E6F3FA',
          sky: '#0088CC',
          red: '#E31837',
          'red-hover': '#C1122D',
          dark: '#1A1A1A',
          surface: '#F8F9FA',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(17, 24, 39, 0.06)',
        'card-hover': '0 8px 24px rgba(0, 120, 174, 0.12)',
      },
    },
  },
  plugins: [],
};
