import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        card: "var(--cd)",
        ink: "var(--ink)",
        muted: "var(--mu)",
        primary: "var(--pr)",
        "primary-ink": "var(--pi)",
        accent: "var(--ac)",
      },
      borderRadius: {
        xl: "16px",
        lg: "12px",
      },
    },
  },
  plugins: [],
};
export default config;
