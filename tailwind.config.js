/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          950: "#002614",
          900: "#00381E",
          800: "#00512C",
          700: "#086338",
          600: "#11844B",
          100: "#DCEADF",
          50: "#F4F7F3",
        },
        espresso: "#111A14",
        amberbrew: "#D98A2B",
      },
      fontFamily: {
        display: ['"Oswald"', "sans-serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
