import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        wisp: {
          bg: "#F7F6FB",
          primary: "#7C5CFF",
          primaryHover: "#6C4FD1",
          heading: "#1A1A2E",
          secondary: "#6B7280",
          timestamp: "#5B6EF5",
          success: "#22C55E",
          card: "#FFFFFF",
          border: "#E5E3F0",
          highlight: "#F0EBFF",
          pill: "#F3F0FF",
        },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
