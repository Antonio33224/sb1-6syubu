import type { Config } from 'tailwindcss';
import { palette } from './src/lib/theme';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: palette.ink, 2: palette.ink2 },
        panel: { DEFAULT: palette.panel, 2: palette.panel2 },
        line: palette.line,
        bone: palette.bone,
        soft: palette.soft,
        mute: palette.mute,
        brand: {
          DEFAULT: palette.brand,
          vivid: palette.brandVivid,
          bright: palette.brandBright,
          deep: palette.brandDeep,
          soft: palette.brandSoft,
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        nav: '0.14em',
        wide2: '0.22em',
      },
      borderRadius: {
        card: '20px',
        field: '14px',
      },
      maxWidth: {
        site: '1320px',
      },
      boxShadow: {
        card: '0 1px 0 rgba(255,255,255,0.04) inset, 0 20px 40px -24px rgba(0,0,0,0.8)',
        glow: '0 10px 40px -10px rgba(121,0,255,0.55)',
        'glow-lg': '0 20px 70px -20px rgba(146,0,255,0.6)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        pop: {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.25)' },
          '100%': { transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fade-in 0.5s ease both',
        pop: 'pop 0.35s cubic-bezier(0.22,1,0.36,1)',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
