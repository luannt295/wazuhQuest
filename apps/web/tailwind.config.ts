import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#070b12',
        panel: '#0d1420',
        line: '#1f2d3d',
        accent: '#2dd4bf',
        signal: '#facc15',
        danger: '#fb7185'
      }
    }
  },
  plugins: []
};

export default config;
