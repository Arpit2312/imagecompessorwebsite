/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#6C63FF',
        secondary: '#FF6584',
        'bg-dark': '#0D0D14',
        'bg-card': '#16161F',
        'bg-card-hover': '#1E1E2E',
        'text-primary': '#F0EFFF',
        'text-muted': '#8B8AA0',
        success: '#4ADE80',
        border: 'rgba(108,99,255,0.2)',
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
