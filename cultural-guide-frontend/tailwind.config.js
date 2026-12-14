/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
      "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      // Palette del pitch deck: blu notte come marchio, ciano come unico accento
      colors: {
        navy: { DEFAULT: '#181b3a', light: '#2a2e5c' },
        accent: { DEFAULT: '#5ee7f0', light: '#8ceff5' },
      },
    },
  },
  plugins: [],
}
