/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ecfdf5',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          900: '#064e3b',
        },
        nav: {
          bg: '#1F2228',
          active: '#F3F4F6',
          activeText: '#4B5563',
          icon: '#DADADB',
        },
        app: {
          dark: '#101010',
        },
      },
    },
  },
  plugins: [],
};
