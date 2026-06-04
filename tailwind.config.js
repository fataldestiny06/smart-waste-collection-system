/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#000000', // Pure black background
          800: '#111111', // Panels
          700: '#222222', // Borders/dividers
        },
        accent: {
          blue: '#38bdf8', // Neon blue analytics
          red: '#f87171', // Red emergency alerts
          green: '#4ade80', // Green successful collections
          orange: '#fb923c', // Being relaxed / warnings
        }
      }
    },
  },
  plugins: [],
}
