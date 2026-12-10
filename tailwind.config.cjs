/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { obsidian: '#09090B', panel: '#111113', ink: '#F4F4F5', muted: '#A1A1AA', accent: '#74E9E4' },
      fontFamily: { sans: ['Inter', 'Segoe UI', 'Arial', 'sans-serif'], mono: ['Geist Mono', 'Consolas', 'monospace'] },
    },
  },
}

