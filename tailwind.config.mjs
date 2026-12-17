/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      // The single definition of the brand palette. src/styles/global.css
      // exposes these values as CSS custom properties through theme(), so a
      // color is changed here and nowhere else.
      colors: {
        'tp-base': '#070a0c',
        'tp-ink': '#f5f8f9',
        'tp-paper': '#0e1316',
        'tp-charcoal': '#090e10',
        'tp-accent': '#47f2cd',
        'tp-signal-value': '#EDE085',
        'tp-warn': '#F5A623',
        'tp-danger': '#E5484D',
        'tp-mute': '#a6b1b9',
        'tp-rule': '#242c30',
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
