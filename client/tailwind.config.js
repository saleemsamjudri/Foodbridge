/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#183D32',
          dark: '#112B23',
          light: '#235244'
        },
        sage: {
          DEFAULT: '#36765B',
          light: '#E7EFE8',
          hover: '#2E644D',
          border: '#D0DEC5'
        },
        cream: {
          DEFAULT: '#F8F7F2',
          light: '#FDFCF9',
          dark: '#EFECE1'
        },
        accent: {
          orange: '#E99A55',
          orangeHover: '#D48641',
          gold: '#D99B26'
        },
        surface: {
          border: '#E7E9E3',
          card: '#FFFFFF',
          secondary: '#F5F6F3'
        },
        ink: {
          DEFAULT: '#202A25',
          muted: '#737B74',
          subtle: '#949E95',
          light: '#FFFFFF'
        }
      },
      fontFamily: {
        heading: ['Manrope', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        serif: ['Lora', 'serif']
      },
      boxShadow: {
        subtle: '0 1px 3px rgba(24, 61, 50, 0.05), 0 1px 2px rgba(24, 61, 50, 0.03)',
        card: '0 4px 12px -2px rgba(24, 61, 50, 0.06), 0 2px 6px -1px rgba(24, 61, 50, 0.04)',
        hover: '0 12px 24px -4px rgba(24, 61, 50, 0.1), 0 4px 10px -2px rgba(24, 61, 50, 0.06)'
      }
    },
  },
  plugins: [],
}
