/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eafaf6",
          100: "#d3f4ec",
          200: "#a9e8da",
          300: "#6fd6c2",
          400: "#2fbfa6",
          500: "#08a88d",
          600: "#029a80",
          700: "#02806a",
          800: "#05665a",
          900: "#05595b",
        },
        ink: "#0b1b33",
      },
    },
  },
  plugins: [],
};
