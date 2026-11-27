// Neutral surfaces keep the softer blue accent distinct and readable.
const neutral = {
  50: '#fafafa', 100: '#f5f5f5', 200: '#e5e5e5', 300: '#d4d4d4',
  400: '#a3a3a3', 500: '#737373', 600: '#525252', 700: '#404040',
  800: '#262626', 900: '#171717', 950: '#0a0a0a',
};

// Accent: 40% original blue blended with 60% neutral gray.
const mutedBlue = {
  50: '#f5f7fc',
  100: '#edeff9',
  200: '#d9ddef',
  300: '#c1c7e4',
  400: '#959ac5',
  500: '#6d6ea5',
  600: '#514d8d',
  700: '#413d77',
  800: '#2d2a58',
  900: '#212041',
  950: '#121124',
};

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: mutedBlue,
        gray: neutral,
        blue: mutedBlue,
        indigo: mutedBlue,
        violet: mutedBlue,
        purple: mutedBlue,
        sky: mutedBlue,
        cyan: mutedBlue,
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-in-out',
        'pulse-soft': 'pulseSoft 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
    },
  },
  plugins: [],
}

