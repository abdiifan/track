/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Mirrors the CSS custom properties defined in src/index.css, which
        // are themselves lifted straight from the old app's style.css dark
        // theme — same palette, just piped through Tailwind so components
        // can use bg-surface, text-muted, border-border, etc.
        bg: "var(--bg)",
        surface: "var(--surface)",
        surface2: "var(--surface2)",
        surface3: "var(--surface3)",
        border: "var(--border)",
        border2: "var(--border2)",
        text: "var(--text)",
        muted: "var(--muted)",
        dim: "var(--dim)",

        blue: "var(--blue)",
        green: "var(--green)",
        amber: "var(--amber)",
        red: "var(--red)",
        purple: "var(--purple)",

        // Kept as aliases so any existing brand/ok/warn/danger usage still
        // resolves to the same colors as the old palette.
        brand: {
          DEFAULT: "var(--blue)",
          dark: "#2e70a8",
        },
        ok: "var(--green)",
        warn: "var(--amber)",
        danger: "var(--red)",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        sm: "6px",
        md: "10px",
        lg: "14px",
      },
      boxShadow: {
        "kpi-hover": "0 12px 36px rgba(0,0,0,0.6)",
      },
    },
  },
  plugins: [],
};
