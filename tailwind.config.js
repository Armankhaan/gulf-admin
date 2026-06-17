import { heroui } from "@heroui/react";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/react/node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: { 
    extend: {
      colors: {
        admin: {
          bg: "#0f172a", // Slate 900
          card: "#1e293b", // Slate 800
          border: "rgba(255, 255, 255, 0.05)",
        }
      }
    } 
  },
  darkMode: "class",
  plugins: [
    heroui({
      themes: {
        light: {
          colors: {
            background: "#f8fafc", // Slate 50
            foreground: "#0f172a", // Slate 900
            primary: {
              DEFAULT: "#6366f1", // Indigo 500
              foreground: "#ffffff",
            },
            content1: "#ffffff",
            content2: "#f1f5f9",
            divider: "rgba(15, 23, 42, 0.08)",
          },
        },
        dark: {
          colors: {
            background: "#0f172a", // Slate 900
            foreground: "#f1f5f9", // Slate 100
            primary: {
              DEFAULT: "#6366f1",
              foreground: "#ffffff",
            },
            focus: "#6366f1",
            content1: "#1e293b",
            content2: "#334155",
            content3: "#475569",
            divider: "rgba(255, 255, 255, 0.08)",
          },
        },
      },
    }),
  ],
};
