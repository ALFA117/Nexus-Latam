import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'nexus-dark':    '#0B0D11',
        'nexus-mid':     '#101318',
        'nexus-surface': '#14181E',
        'nexus-cyan':    '#6E8EFB',
        'nexus-amber':   '#D9A957',
        'nexus-purple':  '#A7B0C0',
        'nexus-green':   '#4CB98A',
      },
      fontFamily: {
        sans:     ['var(--font-sans)', 'IBM Plex Sans', 'system-ui', 'sans-serif'],
        mono:     ['var(--font-mono)', 'IBM Plex Mono', 'monospace'],
        display:  ['var(--font-display)', 'Newsreader', 'Georgia', 'serif'],
        orbitron: ['var(--font-sans)', 'IBM Plex Sans', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 20s linear infinite',
        'float':     'float 4s ease-in-out infinite',
        'pulse-cyan': 'pulse-cyan 2s ease-in-out infinite',
      },
      backgroundImage: {
        'grid-cyan': `linear-gradient(rgba(232,234,238,0.025) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(232,234,238,0.025) 1px, transparent 1px)`,
      },
      backgroundSize: {
        'grid': '48px 48px',
      },
    },
  },
  plugins: [],
};

export default config;
