import containerQueries from '@tailwindcss/container-queries';
import type { Config } from 'tailwindcss';

const rgb = (token: string) => `rgb(var(--${token}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: rgb('ink'),
        surface: rgb('surface'),
        raised: rgb('raised'),
        rule: rgb('rule'),
        paper: rgb('paper'),
        muted: rgb('muted'),
        faint: rgb('faint'),
        accent: rgb('accent'),
        'accent-deep': rgb('accent-deep'),
        overtime: rgb('overtime'),
        track: rgb('track'),
        dot: rgb('dot'),
        tint: rgb('tint'),
        well: rgb('well'),
        stone: rgb('stone'),
        grid: rgb('grid'),
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [containerQueries],
} satisfies Config;
