/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#FAFAFA",
        surface: "#FFFFFF",
        "surface-muted": "#F2F2F4",
        line: "#E4E4E7",
        "line-strong": "#D4D4D8",
        ink: "#141416",
        "ink-secondary": "#52525B",
        "ink-muted": "#6B6B74",
        accent: "#B8000B",
        "accent-hover": "#990009",
        "accent-soft": "#FDF2F2",
        "status-ok": "#166534",
        "status-ok-soft": "#F0FDF4",
        "status-warn": "#92400E",
        "status-warn-soft": "#FFFBEB",
        "status-err": "#991B1B",
        "status-err-soft": "#FEF2F2",
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      transitionTimingFunction: {
        settle: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
}