/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#FAF8F5",
        card: "#FFFFFF",
        primary: "#4A7C59",     // Sage Green
        secondary: "#D97736",   // Warm Terracotta
        textPrimary: "#2D312E", // Deep Charcoal
        textSecondary: "#6C726D", // Muted Slate
        danger: "#C05C54",      // Muted Rust
      }
    },
  },
  plugins: [],
}
