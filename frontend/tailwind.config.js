/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      maxWidth: {
        container: "1280px",
      },
      fontFamily: {
        serif: ['"BBH Bogle"', 'sans-serif'],
        display: ['"BBH Bogle"', 'sans-serif'],
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fefbf2',
          100: '#fef7e2',
          200: '#fef1ca',
          300: '#fce6a5',
          400: '#f8d671',
          500: '#efc444',
          600: '#dcae26',
          700: '#b9921c',
          800: '#997a1b',
          900: '#7f661d',
          950: '#45360a',
        },
        vyugam: {
          orange: '#c89a10',
          blue: '#111111',
          navy: '#111111',
          accent: '#c89a10',
          gold: '#c89a10',
          emerald: '#c89a10',
          rose: '#c89a10'
        }
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'marquee': 'marquee var(--duration, 40s) linear infinite',
        'marquee-slow': 'marquee 80s linear infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(calc(-100% - var(--gap, 1rem)))' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
