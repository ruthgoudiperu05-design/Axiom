/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#ec4899',      // bright pink
        primaryHover: '#db2777', // darker pink
        accent: '#fbcfe8',       // very light pink

        // Black and Pink specific backgrounds:
        background: '#0a0a0a',    // near black
        surface: '#171717',       // very dark gray
        surfaceHighlight: '#262626', // slightly lighter
        
        // Text Colors
        textPrimary: '#ffffff',   // white
        textSecondary: '#a3a3a3', // neutral gray
        
        // Semantic
        success: '#10b981',
        danger: '#ef4444',
        warning: '#f59e0b',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace']
      }
    },
  },
  plugins: [],
}
