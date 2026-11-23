export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        studio: 'var(--bg-studio)',
        cream: 'var(--bg-cream)',
        card: 'var(--bg-card)',
        'soft-border': 'var(--border-soft)',
        ink: 'var(--text-main)',
        'ink-muted': 'var(--text-muted)',
        'hud-blue': 'var(--blue-hud)',
        'hud-blue-b': 'var(--blue-hud-b)',
        'deep-blue': 'var(--blue-deep)',
        'sky-pastel': 'var(--blue-light)',
        'sky-pastel-b': 'var(--blue-light-b)',
        'mint-active': 'var(--green-active)',
        'mint-active-b': 'var(--green-active-b)',
        mint: 'var(--mint)',
        'mint-b': 'var(--mint-b)',
        amber: 'var(--orange-gold)',
        'amber-b': 'var(--orange-gold-b)',
        lilac: 'var(--lilac)',
        'lilac-b': 'var(--lilac-b)',
        pink: 'var(--pink)',
        'pink-b': 'var(--pink-b)',
        yellow: 'var(--yellow)',
        'yellow-b': 'var(--yellow-b)'
      },
      fontFamily: {
        ui: ['var(--font-ui)']
      }
    }
  },
  plugins: []
};
