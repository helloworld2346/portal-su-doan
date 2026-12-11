/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2596be',
        'primary-dark': '#186885',
        'media-bg': '#134E63',
        'page-bg': '#F4F7F9',
        'card-bg': '#FFFFFF',
        accent: '#F6E05E',
        'accent-dark': '#D6B828',
        ink: '#1A242F',
        'ink-muted': '#4A5B6C',
        'border-subtle': '#DCE4EC',
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'Arial', 'Helvetica', 'sans-serif'],
        serif: ['"Merriweather"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
