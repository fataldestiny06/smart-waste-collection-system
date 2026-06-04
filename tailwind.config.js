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
          900: '#0f172a', // Deep gray background
          800: '#1e293b', // Panels
          700: '#334155', // Borders/dividers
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
