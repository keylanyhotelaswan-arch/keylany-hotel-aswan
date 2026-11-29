import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#091B2E",
          900: "#0F2942",
          800: "#163859",
          700: "#1E4B75",
          600: "#2B6091",
        },
        charcoal: {
          900: "#1E293B",
          700: "#334155",
          500: "#64748B",
        },
        gold: {
          50: "#FDF9EC",
          100: "#F8ECCB",
          200: "#EED691",
          300: "#E2BF5D",
          400: "#D5AC3A",
          500: "#C59B27",
          600: "#A37D1A",
          700: "#806012",
        },
        sand: {
          50: "#FAFAFA",
          100: "#F4EDE0",
          200: "#E8DCC7",
          300: "#D6C4A4",
          400: "#BCA37A",
        },
        terracotta: {
          50: "#FDF3EE",
          100: "#FAE2D6",
          500: "#B84A27",
          600: "#993B1D",
          700: "#7A2D15",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        arabic: ["var(--font-arabic)", "var(--font-sans)", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(15, 30, 54, 0.08)",
        elevated: "0 16px 40px -12px rgba(15, 30, 54, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
