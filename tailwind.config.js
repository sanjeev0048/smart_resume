/** 
 * SmartHR Platform Design System
 * 
 * This Tailwind configuration defines the premium visual identity for our AI-powered 
 * recruitment tool. It focuses on clarity, professional typography (Outfit/Inter), 
 * and a curated Indigo-Slate color palette for high-trust HR interactions.
 */
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      fontFamily: {
        'sans': ['Inter', 'Outfit', 'system-ui', 'sans-serif'],
        'display': ['Outfit', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      colors: {
        'hr-indigo': {
          50: '#f5f7ff',
          100: '#ebf0fe',
          200: '#ced9fd',
          300: '#b1c2fc',
          400: '#7695fa',
          500: '#3b67f8',
          600: '#355de0',
          700: '#2c4dba',
          800: '#233e95',
          900: '#1d327a',
        },
        'hr-slate': {
          50: '#f8fbff',
          100: '#eff4fa',
          200: '#e1e9f0',
          300: '#cfdbe6',
          400: '#b7c7d6',
          500: '#94a9bf',
          600: '#718ca8',
          700: '#536e8b',
          800: '#3a5169',
          900: '#28394a',
        },
        'matching-green': '#10b981',
        'pending-amber': '#f59e0b',
        'urgent-rose': '#f43f5e',
      },
      boxShadow: {
        'premium': '0 20px 50px -12px rgba(15, 23, 42, 0.12)',
        'soft': '0 10px 30px -10px rgba(71, 85, 105, 0.08)',
        'glow': '0 0 20px rgba(59, 130, 246, 0.2)',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'pulse-subtle': 'pulse-subtle 4s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.6s ease-out forwards',
        'in': 'enter 0.6s ease-out forwards',
        'out': 'exit 0.6s ease-in forwards',
        'scan': 'scan 3s linear infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { transform: 'translateY(100%)', opacity: '0' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        enter: {
          '0%': { opacity: 0, transform: 'scale(0.95) translateY(10px)' },
          '100%': { opacity: 1, transform: 'scale(1) translateY(0)' },
        },
        exit: {
          '0%': { opacity: 1, transform: 'scale(1) translateY(0)' },
          '100%': { opacity: 0, transform: 'scale(0.95) translateY(10px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-subtle': {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.9, transform: 'scale(0.99)' },
        },
        'fade-in-up': {
          '0%': { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
  ],
}

