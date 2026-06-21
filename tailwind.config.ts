import type { Config } from "tailwindcss";

const config = {
  theme: {
    extend: {
      colors: {
        "portal-ink": "#111827",
        "portal-mist": "#f8fafc",
        "portal-card": "#ffffff",
        "portal-blue": "#2563eb",
        "portal-cyan": "#06b6d4",
        "portal-muted": "#64748b",
        "portal-line": "#dbeafe",
      },
    },
  },
} satisfies Config;

export default config;
