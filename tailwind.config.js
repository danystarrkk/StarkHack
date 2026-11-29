/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./scripts/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#3da861",
        nord0: "#2e3440",
        nord1: "#3b4252",
        nord2: "#434c5e",
        nord3: "#4c566a",
        nord4: "#d8dee9",
        nord5: "#e5e9f0",
        nord6: "#eceff4",
        nord7: "#8fbcbb",
        nord8: "#88c0d0",
        nord9: "#81a1c1",
        nord10: "#5e81ac",
        nord11: "#bf616a",
        nord12: "#d08770",
        nord13: "#ebcb8b",
        nord14: "#a3be8c",
        nord15: "#b48ead",
        "deep-bg": "#13151a",
        "deep-card": "#1c212b",
        "deep-search": "#0d0f14",
      },
      fontFamily: {
        mono: ["JetBrains Mono", "monospace"],
        sans: ["Inter", "sans-serif"],
      },
      // Escala mínima de elevación unificada (elegance pass): la consumirán
      // todas las tarjetas y overlays en pasadas posteriores.
      // Pase mate: sobre interfaz oscura una sombra NEGRA es invisible, así que
      // la elevación se lee con halos BLANCOS de alfa muy bajo (tenues, solo
      // para que las tarjetas se noten del fondo).
      boxShadow: {
        // card: reposo — halo blanco casi imperceptible; profundidad sutil
        // por defecto en cada tarjeta.
        card: "0 1px 2px rgba(255,255,255,0.04), 0 8px 24px -12px rgba(255,255,255,0.08)",
        // card-hover: elevada — halo más alto y más ancho; usarse junto con
        // -translate-y en hover.
        "card-hover":
          "0 2px 4px rgba(255,255,255,0.05), 0 16px 40px -16px rgba(255,255,255,0.11)",
        // elevated: overlays (modal de terminal, dropdowns) — la más grande.
        elevated:
          "0 4px 8px rgba(255,255,255,0.06), 0 24px 56px -16px rgba(255,255,255,0.13)",
        // glow-accent: halo cian MUY contenido para elementos interactivos de
        // acento/primarios — cian mate (paleta desaturada) y alfa bajo para que
        // no lea como fosforescencia.
        "glow-accent":
          "0 0 8px rgba(96,167,191,0.10), 0 0 24px -8px rgba(96,167,191,0.15)",
        // Sombras stock de Tailwind redefinidas: sus valores por defecto son
        // negros y sobre interfaz oscura no se leen (pase mate). Misma
        // estructura, alfa en blanco.
        sm: "0 1px 3px 0 rgba(255,255,255,0.05), 0 1px 2px -1px rgba(255,255,255,0.05)",
        inner: "inset 0 2px 4px 0 rgba(255,255,255,0.04)",
        "2xl": "0 25px 50px -12px rgba(255,255,255,0.16)",
      },
      // Curva elegante única para la pasada de elegancia (transiciones).
      transitionTimingFunction: {
        elegant: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      // Duraciones extra para esa misma pasada (duration-350 / duration-450).
      transitionDuration: {
        350: "350ms",
        450: "450ms",
      },
    },
  },
  plugins: [],
};