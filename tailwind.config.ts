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
        ink: "#2c2a26",
        mist: "#8a8680",
        paper: "#f4f1eb",
        stone: "#e8e4dc",
        whisper: "#6b6560",
      },
      fontFamily: {
        serif: ["Georgia", "Hiragino Mincho ProN", "Yu Mincho", "serif"],
        sans: [
          "Hiragino Sans",
          "Yu Gothic",
          "Meiryo",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
