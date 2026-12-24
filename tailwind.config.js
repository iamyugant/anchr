/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "color-mix(in srgb, var(--canvas) calc(<alpha-value> * 100%), transparent)",
        surface: "color-mix(in srgb, var(--surface) calc(<alpha-value> * 100%), transparent)",
        sunken: "color-mix(in srgb, var(--sunken) calc(<alpha-value> * 100%), transparent)",
        ink: { DEFAULT: "color-mix(in srgb, var(--ink) calc(<alpha-value> * 100%), transparent)", 2: "color-mix(in srgb, var(--ink-2) calc(<alpha-value> * 100%), transparent)" },
        line: "color-mix(in srgb, var(--line) calc(<alpha-value> * 100%), transparent)",
        brand: { DEFAULT: "color-mix(in srgb, var(--brand) calc(<alpha-value> * 100%), transparent)", deep: "color-mix(in srgb, var(--brand-deep) calc(<alpha-value> * 100%), transparent)", night: "color-mix(in srgb, var(--brand-night) calc(<alpha-value> * 100%), transparent)" },
        mint: "color-mix(in srgb, var(--mint) calc(<alpha-value> * 100%), transparent)",
        warn: "color-mix(in srgb, var(--warn) calc(<alpha-value> * 100%), transparent)",
        pos: "color-mix(in srgb, var(--pos) calc(<alpha-value> * 100%), transparent)",
        neg: "color-mix(in srgb, var(--neg) calc(<alpha-value> * 100%), transparent)",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
}