import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111111",
        night: "#191919",
        ivory: "#F2EFE8",
        cream: "#E7E0D3",
        gold: "#B69A65",
        stone: "#858078",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Cormorant Garamond", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Hanken Grotesk", "system-ui", "sans-serif"],
      },
      letterSpacing: { wordmark: "0.38em" },
    },
  },
  plugins: [],
};
export default config;
