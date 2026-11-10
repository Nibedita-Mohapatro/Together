import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cozy: {
          rose: '#EBA7C5',
          'rose-light': '#F7D6E4',
          'rose-dark': '#C9779B',
          lavender: '#B8A7F5',
          'lavender-light': '#DDD5FB',
          'lavender-dark': '#8D75DF',
          cream: '#FFF8ED',
          'cream-dark': '#F4E7D0',
          sage: '#9ACDB4',
          'sage-light': '#CEE7DA',
          'sage-dark': '#69A387',
          dark: '#352D35',
          'dark-muted': '#6B5E6B',
          bg: '#FFFAF7',
          card: '#FFFFFF',
        },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        display: ['system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgba(53, 45, 53, 0.05)',
        'cozy-sm': '0 2px 8px -2px rgba(53, 45, 53, 0.05), 0 4px 16px -4px rgba(235, 167, 197, 0.15)',
        cozy: '0 8px 30px -4px rgba(53, 45, 53, 0.06), 0 4px 20px -2px rgba(184, 167, 245, 0.12)',
        'cozy-lg': '0 16px 40px -6px rgba(53, 45, 53, 0.08), 0 8px 30px -4px rgba(235, 167, 197, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
