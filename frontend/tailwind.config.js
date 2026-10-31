/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Space Grotesk", "Inter", "ui-sans-serif", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
      colors: {
        paper: "rgb(var(--paper) / <alpha-value>)",
        "paper-2": "rgb(var(--paper-2) / <alpha-value>)",
        "paper-3": "rgb(var(--paper-3) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        "ink-2": "rgb(var(--ink-2) / <alpha-value>)",
        "ink-3": "rgb(var(--ink-3) / <alpha-value>)",
        signal: "rgb(var(--signal) / <alpha-value>)",
        "signal-dark": "rgb(var(--signal-dark) / <alpha-value>)",
      },
      borderRadius: { DEFAULT: "9px", sm: "6px", md: "9px", lg: "13px", xl: "17px", "2xl": "22px", full: "9999px" },
      boxShadow: {
        panel: "var(--panel-shadow)",
        glow: "0 0 30px rgba(75, 110, 210, .12)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(110deg, #526FCB, #6389D9)",
      },
    },
  },
  plugins: [],
};
