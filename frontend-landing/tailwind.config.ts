import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        slateInk: "#0F172A",
        nexBlue: "#3B82F6",
        nexGreen: "#10B981",
        surface: "#FFFFFF",
        page: "#F8FAFC"
      },
      boxShadow: {
        lift: "0 18px 60px rgba(15, 23, 42, 0.12)"
      },
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"]
      },
      keyframes: {
        flow: {
          "0%": { strokeDashoffset: "36" },
          "100%": { strokeDashoffset: "0" }
        },
        pulseSoft: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(16, 185, 129, 0.34)" },
          "50%": { boxShadow: "0 0 0 12px rgba(16, 185, 129, 0)" }
        }
      },
      animation: {
        flow: "flow 1.8s linear infinite",
        pulseSoft: "pulseSoft 2.4s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
