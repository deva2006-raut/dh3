/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        blush: '#F7C9D4',
        'soft-pink': '#FCE4EC',
        cream: '#FFF8EF',
        lavender: '#DCD4F5',
        'deep-rose': '#B85C78',
        'soft-text': '#6F5965',
        'ink-rose': '#4B3240',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Noto Serif Devanagari"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        handwritten: ['"Dancing Script"', '"Kalam"', 'cursive'],
      },
      boxShadow: {
        'rose-soft': '0 18px 45px -15px rgba(184, 92, 120, 0.22)',
        'rose-glow': '0 0 36px rgba(247, 201, 212, 0.65)',
        'polaroid': '0 20px 40px -14px rgba(111, 89, 101, 0.22), 0 4px 12px rgba(184, 92, 120, 0.08)',
      },
      backgroundImage: {
        'dreamy-gradient': 'linear-gradient(135deg, #FFF8EF 0%, #FCE4EC 48%, #DCD4F5 100%)',
        'blush-radial': 'radial-gradient(circle at top, rgba(247, 201, 212, 0.45), transparent 68%)',
      },
    },
  },
  plugins: [],
};
