/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Pulled from the old style.css palette so the rebuild doesn't
        // visually reset the product mid-migration.
        brand: {
          DEFAULT: "#3a8fd4",
          dark: "#2e70a8",
        },
        ok: "#2e9e5a",
        warn: "#c47f17",
        danger: "#d94040",
      },
    },
  },
  plugins: [],
};
