/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#0D1117',
        surface: {
          DEFAULT: '#161B22',
          elevated: '#1C2333',
        },
        border: '#30363D',
        primary: '#E6EDF3',
        secondary: '#8B949E',
        accent: {
          blue: '#58A6FF',
          purple: '#BC8CFF',
        },
        status: {
          critical: '#F85149',
          high: '#F85149',
          warning: '#D29922',
          medium: '#D29922',
          success: '#3FB950',
          low: '#3FB950',
          info: '#BC8CFF',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}
