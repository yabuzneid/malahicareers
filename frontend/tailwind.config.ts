import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue:          '#2D4495',
          'blue-dark':   '#1e3070',
          'blue-light':  '#EEF1FA',
          green:         '#36A680',
          'green-light': '#E8F5F1',
          yellow:        '#F8B81A',
          'yellow-light':'#FEF7E0',
        },
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        ele: 'var(--radius)',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans:   ['Montserrat', 'Tajawal', 'sans-serif'],
        arabic: ['Tajawal', 'Montserrat', 'sans-serif'],
      },
      boxShadow: {
        card:       '0 2px 12px 0 rgba(45,68,149,0.08)',
        'card-hover':'0 4px 24px 0 rgba(45,68,149,0.14)',
      },
    },
  },
  plugins: [],
}

export default config
