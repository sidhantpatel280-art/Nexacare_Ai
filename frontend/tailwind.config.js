/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef9f6",
          100: "#d5f0e8",
          400: "#3fb897",
          500: "#1f9d7c",
          600: "#177f65",
          700: "#136554"
        }
      }
    }
  },
  plugins: []
};
