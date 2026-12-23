/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      // The single definition of the brand palette. src/styles/global.css
      // exposes these values as CSS custom properties through theme(), so a
      // color is changed here and nowhere else.
      colors: {
        'tp-base': '#fbfefd',
        'tp-ink': '#09272e',
        'tp-paper': '#effaf8',
        'tp-charcoal': '#e1f5f2',
        'tp-accent': '#006f70',
        'tp-signal-value': '#1ce0d0',
        'tp-warn': '#ff872e',
        'tp-danger': '#E5484D',
        'tp-mute': '#425d63',
        'tp-rule': '#cce4e2',
      },
      fontFamily: {
        sans: [
          '"Geist Variable"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          '"SF Mono"',
          'Menlo',
          'Consolas',
          '"Liberation Mono"',
          'monospace',
        ],
      },
      fontSize: {
        display: ['2.5rem', { lineHeight: '1.2', fontWeight: '700' }],
        h1: ['1.875rem', { lineHeight: '1.2', fontWeight: '700' }],
        h2: ['1.5rem', { lineHeight: '1.2', fontWeight: '700' }],
        h3: ['1.25rem', { lineHeight: '1.2', fontWeight: '600' }],
        body: ['1rem', { lineHeight: '1.5' }],
        small: ['0.875rem', { lineHeight: '1.5' }],
        caption: ['0.75rem', { lineHeight: '1.5' }],
      },
      borderRadius: {
        card: '8px',
        input: '4px',
      },
      maxWidth: {
        prose: '720px',
        'prose-wide': '960px',
      },
    },
  },
  plugins: [],
};
