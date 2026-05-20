/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bistro: {
          bg: "#0a0a0a",
          surface: "#141414",
          card: "#1a1a1a",
          border: "#2a2a2a",
          gold: "#D4A853",
          "gold-light": "#E8C470",
          accent: "#C17F32",
          text: "#F5F0E8",
          muted: "#8A8A8A",
          red: "#E85D5D",
          green: "#5DC970",
        },
      },
    },
  },
  plugins: [],
};
