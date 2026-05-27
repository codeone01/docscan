import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#F8FAFC",
        paper: "#E8EEF8",
        muted: "#94A3B8",
        void: "#061018",
        deep: "#0B1722",
        panel: "#101F2E",
        elevated: "#14293B",
        line: "rgba(226, 232, 240, 0.13)",
        azure: "#38BDF8",
        teal: "#2DD4BF",
        amber: "#FBBF24",
        coral: "#FB7185",
        green: "#4ADE80"
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"]
      },
      boxShadow: {
        scan: "0 0 70px rgba(56, 189, 248, 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
