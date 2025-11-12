import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        "wa-green": "#075e54",
        "wa-light": "#25d366",
        "wa-dark": "#0b141a",
        "wa-gray": "#202c33"
      }
    }
  },
  plugins: []
};

export default config;
