import type { Config } from "tailwindcss";

const config = {
  theme: {
    extend: {
      colors: {
        "portal-background": "#020617",
        "portal-background-highlight": "#091a30",
        "portal-card": "#020718",
        "portal-card-border": "#1b1f2f",
        "portal-input": "#111626",
        "portal-input-active": "#191e2d",
        "portal-input-border": "#2c3140",
        "portal-primary": "#39bef8",
        "portal-primary-focus": "#338dbb",
        "portal-ink": "#f8fafc",
        "portal-muted": "#94a3b8",
        "portal-placeholder": "#565864",
        "portal-warning-background": "#1b1a1b",
        "portal-warning-border": "#594b22",
        "portal-warning-text": "#d6d16e",
        "portal-yellow": "#facc15",
        "portal-yellow-focus": "#eab308",
      },
    },
  },
} satisfies Config;

export default config;
