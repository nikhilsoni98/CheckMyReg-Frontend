/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          50: '#fdf5f3',
          100: '#fae8e4',
          200: '#f4cfc7',
          300: '#e8aba0',
          400: '#d47868',
          500: '#b64f3e',
          600: '#943525',
          700: '#762415',
          800: '#5e1d11',
          900: '#49160d',
        },
        bronze: {
          500: '#9a5435',
          600: '#844428',
          700: '#6e371f',
        },
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Noto Sans',
          'Liberation Sans',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
