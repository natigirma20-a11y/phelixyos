import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyan: {
          50: '#E0F7FF',
          100: '#B3F0FF',
          200: '#80EAFF',
          300: '#4DE3FF',
          400: '#00E5FF',
          500: '#00C4E0',
          600: '#009DB5',
          700: '#00758A',
          800: '#004E60',
          900: '#002A35',
        },
        surface: {
          deep: '#0a192f',
          DEFAULT: '#0f1f3d',
          card: '#1a2d4a',
          glass: 'rgba(0, 229, 255, 0.06)',
        },
        text: {
          primary: '#E8F0FE',
          secondary: '#B0C4DE',
          muted: '#667799',
        },
        background: '#0a192f',
        foreground: '#E8F0FE',
        border: 'rgba(0, 229, 255, 0.1)',
        muted: {
          DEFAULT: '#0A1628',
          foreground: '#667799',
        },
      },
      borderRadius: {
        DEFAULT: '0.75rem',
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 8s linear infinite',
        'pulse-cyan': 'pulse-cyan 2s ease-in-out infinite',
        'float': 'float 20s ease-in-out infinite',
        'fade-spin': 'fade-spin 1.2s linear infinite',
      },
      keyframes: {
        'pulse-cyan': {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'fade-spin': {
          '0%': { opacity: '1' },
          '100%': { opacity: '0.15' },
        },
      },
    },
  },
  plugins: [],
}

export default config
