import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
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
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/typography"),
  ],
  // Enable @apply support via core utilities
  corePlugins: {
    ...(require("tailwindcss/defaultConfig").corePlugins ?? {}),
  },
}

export default config
