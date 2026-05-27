import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--brand-bg)",
        surface: "var(--brand-surface)",
        "surface-soft": "var(--brand-bg-soft)",
        "surface-muted": "var(--brand-surface-muted)",
        border: "var(--border)",
        "border-soft": "var(--border-soft)",
        "border-strong": "var(--border-strong)",
        text: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          inverse: "var(--text-inverse)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          hover: "var(--accent-hover)",
          soft: "var(--accent-soft)",
          muted: "var(--accent-muted)",
        },
        dark: {
          DEFAULT: "var(--dark)",
          soft: "var(--dark-soft)",
          card: "var(--dark-card)",
          border: "var(--dark-border)",
        },
        success: {
          bg: "var(--success-bg)",
          text: "var(--success-text)",
        },
        danger: "var(--danger)",
        greenCard: {
          DEFAULT: "var(--green-card)",
          soft: "var(--green-card-soft)",
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        xs: "var(--radius-xs)",
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
      },
      boxShadow: {
        soft: "var(--shadow-soft)",
        card: "var(--shadow-card)",
        sidebar: "var(--shadow-sidebar)",
      },
    },
  },
  plugins: [],
};

export default config;
