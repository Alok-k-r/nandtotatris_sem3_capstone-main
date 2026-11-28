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
        bench: {
          DEFAULT: "var(--bg-bench)",
          well: "var(--bg-well)",
          panel: "var(--bg-panel)",
          raised: "var(--bg-raised)",
        },
        console: {
          DEFAULT: "var(--bg-console)",
          elevated: "var(--bg-console-elevated)",
          border: "var(--border-console)",
        },
        ink: {
          DEFAULT: "var(--ink-primary)",
          secondary: "var(--ink-secondary)",
          muted: "var(--ink-muted)",
        },
        line: {
          DEFAULT: "var(--border-hairline)",
          strong: "var(--border-strong)",
        },
        signal: {
          orange: "var(--signal-orange)",
          "orange-hover": "var(--signal-orange-hover)",
          cobalt: "var(--signal-cobalt)",
          emerald: "var(--signal-emerald)",
          amber: "var(--signal-amber)",
          rose: "var(--signal-rose)",
        },
      },
      fontFamily: {
        display: ["Space Grotesk", "system-ui", "sans-serif"],
        sans: ["DM Sans", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["IBM Plex Mono", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        instrument: "0 1px 0 rgba(18, 19, 22, 0.08), 0 8px 24px -12px rgba(18, 19, 22, 0.12)",
        keycap: "0 2px 0 #121316",
        "keycap-sm": "0 1px 0 #121316",
        recessed: "inset 0 1px 3px rgba(18, 19, 22, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
