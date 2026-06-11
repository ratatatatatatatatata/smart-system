import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f3f6f5",
          100: "#e3eae8",
          200: "#c5d4d0",
          700: "#2e4742",
          800: "#1f332f",
          900: "#152422",
          950: "#0c1715",
        },
        brand: {
          50: "#eefbf4",
          100: "#d6f5e3",
          200: "#b0e9cb",
          300: "#7cd7ac",
          400: "#46bd88",
          500: "#23a26d",
          600: "#168257",
          700: "#126848",
          800: "#11533b",
          900: "#0f4432",
        },
        amber2: "#d9a441",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(12,23,21,0.06), 0 4px 16px rgba(12,23,21,0.05)",
      },
    },
  },
  plugins: [],
};
export default config;
