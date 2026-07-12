import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-montserrat)", "system-ui", "sans-serif"],
      },
      colors: {
        // Brand primary — Sky blue spectrum
        primary: {
          DEFAULT: "#0EA5E9",
          50: "#F0F9FF",
          100: "#E0F2FE",
          200: "#BAE6FD",
          300: "#7DD3FC",
          400: "#38BDF8",
          500: "#0EA5E9",
          600: "#0284C7",
          700: "#0369A1",
          800: "#075985",
          900: "#0C4A6E",
        },
        // Executive Dark background
        bg: {
          DEFAULT: "#0A0F1E",
          surface: "#111827",
          elevated: "#1E293B",
          hover: "#334155",
        },
        // Text hierarchy
        fg: {
          DEFAULT: "#F8FAFC",
          muted: "#CBD5E1",
          subtle: "#94A3B8",
        },
        // Governance risk colors (from Constitutional Layer)
        risk: {
          green: "#10B981",   // Controlled Stability
          yellow: "#F59E0B",  // Warning
          orange: "#F97316",  // Destabilization Risk
          red: "#EF4444",     // Structural Instability
        },
        border: {
          DEFAULT: "rgba(148, 163, 184, 0.12)",
          hover: "rgba(148, 163, 184, 0.25)",
        },
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.25rem",
      },
      backgroundImage: {
        "glass-gradient":
          "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)",
        "executive-gradient":
          "linear-gradient(180deg, #0A0F1E 0%, #111827 50%, #0A0F1E 100%)",
        "primary-glow":
          "radial-gradient(ellipse at top, rgba(14, 165, 233, 0.15) 0%, transparent 50%)",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.37)",
        glow: "0 0 30px rgba(14, 165, 233, 0.3)",
        "glow-lg": "0 0 60px rgba(14, 165, 233, 0.4)",
      },
      backdropBlur: {
        xs: "2px",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.4s ease-out",
        "glow-pulse": "glowPulse 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(14, 165, 233, 0.2)" },
          "50%": { boxShadow: "0 0 40px rgba(14, 165, 233, 0.4)" },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
