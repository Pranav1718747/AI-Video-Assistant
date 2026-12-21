import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0B0C0F",
        sidebar: "#08090C",
        surface: "#12141A",
        surfaceElevated: "#181B23",
        borderSubtle: "#232733",
        accent: "#7C5CFF",
        accentCyan: "#22D3EE",
      },
    },
  },
  plugins: [],
};

export default config;
