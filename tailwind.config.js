/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    fontFamily: {
      sans: ["Inter", "system-ui", "sans-serif"]
    },
    extend: {
      colors: {
        primary: "#0B63FF",
        accent: "#0BB07B",
        danger: "#FF4D4F",
        bg: "#F6F8FB",
        surface: "#FFFFFF",
        muted: "#6B7280",
        heading: "#0F172A",
        border: "#E6E9EE"
      }
    }
  },
  plugins: [],
}
