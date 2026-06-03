import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#132033",
        mint: "#58CC02",
        sky: "#1CB0F6",
        banana: "#FFD43B",
        coral: "#FF6B6B",
        grape: "#CE82FF",
        cream: "#FFF8E8"
      },
      boxShadow: {
        hard: "0 5px 0 #132033",
        soft: "0 16px 36px rgba(19, 32, 51, 0.12)"
      },
      animation: {
        "flame-pulse": "flamePulse 1.4s ease-in-out infinite"
      },
      keyframes: {
        flamePulse: {
          "0%, 100%": { transform: "scale(1)", filter: "drop-shadow(0 0 0 rgba(255, 107, 0, 0))" },
          "50%": { transform: "scale(1.06)", filter: "drop-shadow(0 0 12px rgba(255, 107, 0, 0.6))" }
        }
      }
    }
  },
  plugins: []
};

export default config;
