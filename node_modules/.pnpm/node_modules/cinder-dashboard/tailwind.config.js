/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'cinder-bg': '#1c1a18',
        'cinder-surface': '#252320',
        'cinder-surface-2': '#2e2b28',
        'cinder-border': '#3a3630',
        'cinder-border-hi': '#524c45',
        'cinder-text-1': '#f0e8df',
        'cinder-text-2': '#a89888',
        'cinder-text-3': '#6b5e52',
        'cinder-ember': '#e8622a',
        'cinder-amber': '#d4924a',
        'cinder-sage': '#7aab8a',
        'cinder-indigo': '#7b82d4',
        'cinder-cream': '#f5ede4',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backdropBlur: {
        glass: '24px',
      },
    },
  },
  plugins: [],
};
