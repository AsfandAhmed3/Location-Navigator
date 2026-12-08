/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#050a14',
          surface: '#0b1222',
          card: '#101a30',
          border: '#1d2b48',
          cyan: '#06b6d4',
          blue: '#3b82f6',
        },
      },
      animation: {
        'spin-slow': 'spin 6s linear infinite',
      },
    },
  },
  plugins: [],
};
