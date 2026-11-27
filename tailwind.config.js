/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["Bricolage Grotesque", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      colors: {
        primary: "#8538F5",
        vibrant: "#FF7828",
        bright: "#FFD93D",
        deep: "#32105E",
        background: "#130D20",
        card: "#21172F",
        white: "#FFFFFF",
        muted: "#B8A6D9",
      },
    },
  },
  plugins: [],
}