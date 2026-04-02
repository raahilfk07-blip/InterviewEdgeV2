import type { Config } from 'tailwindcss'

/**
 * Interview Standard — premium palette: deep navy, slate, off-white,
 * restrained steel blue accent. No cliché finance green/gold.
 */
const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './hooks/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#F4F6F9',
        foreground: '#0F172A',
        muted: '#E8EDF2',
        'muted-fg': '#64748B',
        border: '#D1D9E3',
        card: '#FFFFFF',
        surface: '#EEF2F6',
        bg: '#F4F6F9',

        /** Deep navy — primary brand, headings, primary actions */
        accent: '#1A2F45',
        'accent-fg': '#F8FAFC',

        /** Steel blue — links, focus, highlights, selected states */
        steel: '#5B7A9C',
        'steel-light': '#7A94AF',
        'steel-muted': '#94A3B8',

        primary: '#1A2F45',
        'primary-light': '#2D4A63',

        ring: '#5B7A9C',

        /** Semantic — muted, non-neon */
        secondary: '#64748B',
        tertiary: '#64748B',
        quaternary: '#5B7A9C',

        success: '#4A6B6E',
        warning: '#8B7355',
        danger: '#A85A62',

        /** Dark “studio” session UI */
        studio: '#080C14',
        'studio-elevated': '#0C121C',
      },
      fontFamily: {
        sans: ['var(--font-body)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        heading: ['var(--font-heading)', 'Outfit', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sm: '8px',
        md: '16px',
        lg: '24px',
        blob: '2rem 2rem 2rem 0.25rem',
      },
      boxShadow: {
        pop: '4px 4px 0px 0px #0F172A',
        'pop-hover': '6px 6px 0px 0px #0F172A',
        'pop-active': '2px 2px 0px 0px #0F172A',
        'pop-accent': '4px 4px 0px 0px #5B7A9C',
        'pop-steel': '4px 4px 0px 0px #5B7A9C',
        soft: '8px 8px 0px 0px #D1D9E3',
      },
      animation: {
        wiggle: 'wiggle 0.4s ease-in-out',
        'pop-in': 'popIn 0.4s cubic-bezier(0.34,1.56,0.64,1)',
        'bounce-in': 'bounceIn 0.5s cubic-bezier(0.34,1.56,0.64,1)',
        float: 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'recording-pulse': 'recordingPulse 1.5s ease-in-out infinite',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(3deg)' },
          '75%': { transform: 'rotate(-3deg)' },
        },
        popIn: {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.95)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        recordingPulse: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(168, 90, 98, 0.45)' },
          '50%': { boxShadow: '0 0 0 12px rgba(168, 90, 98, 0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
