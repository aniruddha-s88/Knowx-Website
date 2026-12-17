/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    fontFamily: { display: ['Sora', 'system-ui', 'sans-serif'], sans: ['DM Sans', 'system-ui', 'sans-serif'] },
    colors: { ink: '#0A0F1E', card: '#111833', line: '#1f2a4d', amber: { 400: '#FFB020', 500: '#F59E0B' }, sky: { 300: '#7fdcff' } }
  } },
  plugins: []
}
