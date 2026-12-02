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
        fir: { DEFAULT: "rgb(var(--c-fir) / <alpha-value>)", hover: "rgb(var(--c-fir-hover) / <alpha-value>)" },
        fjord: { DEFAULT: "rgb(var(--c-fjord) / <alpha-value>)", deep: "rgb(var(--c-fjord-deep) / <alpha-value>)" },
        celadon: { DEFAULT: "rgb(var(--c-celadon) / <alpha-value>)", soft: "rgb(var(--c-celadon-soft) / <alpha-value>)", muted: "rgb(var(--c-celadon-muted) / <alpha-value>)" },
        sage: "rgb(var(--c-sage) / <alpha-value>)",
        lagoon: "rgb(var(--c-lagoon) / <alpha-value>)",
        bone: { DEFAULT: "rgb(var(--c-bone) / <alpha-value>)", soft: "rgb(var(--c-bone-soft) / <alpha-value>)" },
        paper: "rgb(var(--c-paper) / <alpha-value>)",
        surface: "rgb(var(--c-surface) / <alpha-value>)",
        ink: { DEFAULT: "rgb(var(--c-ink) / <alpha-value>)", soft: "rgb(var(--c-ink-soft) / <alpha-value>)", muted: "rgb(var(--c-ink-muted) / <alpha-value>)", subtle: "rgb(var(--c-ink-subtle) / <alpha-value>)" },
        line: "rgb(var(--c-line) / <alpha-value>)",
        success: "rgb(var(--c-success) / <alpha-value>)",
        danger: "rgb(var(--c-danger) / <alpha-value>)",
        border: "color-mix(in oklab, var(--border) calc(<alpha-value> * 100%), transparent)",
        input: "color-mix(in oklab, var(--input) calc(<alpha-value> * 100%), transparent)",
        ring: "color-mix(in oklab, var(--ring) calc(<alpha-value> * 100%), transparent)",
        background: "color-mix(in oklab, var(--background) calc(<alpha-value> * 100%), transparent)",
        foreground: "color-mix(in oklab, var(--foreground) calc(<alpha-value> * 100%), transparent)",
        primary: {
          DEFAULT: "color-mix(in oklab, var(--primary) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in oklab, var(--primary-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        secondary: {
          DEFAULT: "color-mix(in oklab, var(--secondary) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in oklab, var(--secondary-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        destructive: {
          DEFAULT: "color-mix(in oklab, var(--destructive) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in oklab, var(--destructive-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        muted: {
          DEFAULT: "color-mix(in oklab, var(--muted) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in oklab, var(--muted-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        accent: {
          DEFAULT: "color-mix(in oklab, var(--accent) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in oklab, var(--accent-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        popover: {
          DEFAULT: "color-mix(in oklab, var(--popover) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in oklab, var(--popover-foreground) calc(<alpha-value> * 100%), transparent)",
        },
        card: {
          DEFAULT: "color-mix(in oklab, var(--card) calc(<alpha-value> * 100%), transparent)",
          foreground: "color-mix(in oklab, var(--card-foreground) calc(<alpha-value> * 100%), transparent)",
        },
      },
      borderRadius: {
        lg: "color-mix(in oklab, var(--radius) calc(<alpha-value> * 100%), transparent)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
}