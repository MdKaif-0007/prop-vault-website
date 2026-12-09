/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        rausch: {
          DEFAULT: '#ff385c',
          600: '#e00b41',
        },
        hof: '#222222',
        foggy: '#6a6a6a',
        bebe: '#ebebeb',
        deco: '#dddddd',
        faint: '#f7f7f7',
      },
      boxShadow: {
        subtle:
          '0px 0px 0px 1px rgba(0,0,0,0.02), 0px 2px 6px 0px rgba(0,0,0,0.04), 0px 4px 8px 0px rgba(0,0,0,0.10)',
        elevated: '0 8px 28px rgba(0,0,0,0.22)',
        menu: '0 6px 20px rgba(0,0,0,0.16)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite linear',
      },
    },
  },
  plugins: [],
};
