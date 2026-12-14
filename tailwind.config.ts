import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        softgreen: "#a8d5ba",
        "soft-green-light": "#d4e8e2",
        "soft-green-dark": "#6cad9a",
      },
    },
  },
  plugins: [],
  // Enable @apply via core utilities
  corePlugins: {
    ...(require("tailwindcss/defaultConfig").corePlugins ?? {}),
  },
  // Safelist classes that might be generated dynamically
  safelist: [
    {
      pattern:
        /-(primary|secondary|sm|md|lg|fresh|expiring|urgent|expired)-/,
    },
    {
      pattern:
        /bg-(white|gray-100|gray-200|gray-300|gray-400|gray-50|gray-600|gray-700|gray-800|gray-900|green-100|green-500|yellow-100|yellow-500|orange-100|orange-500|red-100|red-500)/,
    },
  ],
}

export default config
