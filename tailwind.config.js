/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'kk-orange': '#F7941D',
        'kk-orange-dark': '#E07F10',
        'kk-dark': '#2D2D2D',
        'kk-gray': '#4A4A4A',
        'kk-light': '#F5F5F5',
      },
    },
  },
  plugins: [],
}
