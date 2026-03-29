/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#12121f',
        surface: {
          dim: '#12121f',
          lowest: '#0d0d19',
          low: '#1a1a27',
          DEFAULT: '#1f1e2b',
          high: '#292936',
          highest: '#343341',
          variant: '#343341',
          bright: '#383846',
          tint: '#00dddd'
        },
        primary: {
          DEFAULT: '#ffffff',
          fixed: '#00fbfb',
          dim: '#00dddd',
          container: '#00fbfb'
        },
        secondary: {
          DEFAULT: '#ffabf3',
          container: '#fe00fe'
        },
        on: {
          surface: '#e3e0f3',
          surface_variant: '#b9cac9'
        },
        outline: {
          variant: '#3a4a49'
        }
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
