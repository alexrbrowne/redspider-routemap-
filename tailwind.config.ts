import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0b0d10",
        panel: "#15181d",
        edge: "#252a31",
        ink: "#e7eaee",
        muted: "#8b94a1",
        accent: "#ff5a3c",
      },
    },
  },
  plugins: [],
} satisfies Config;
