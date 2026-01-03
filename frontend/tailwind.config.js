/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        unbounded: ['Unbounded', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
      },
      borderRadius: {
        lg: "0px",
        md: "0px",
        sm: "0px",
      },
      colors: {
        background: "#050505",
        foreground: "#EDEDED",
        card: {
          DEFAULT: "#0A0A0A",
          foreground: "#EDEDED",
        },
        popover: {
          DEFAULT: "#0A0A0A",
          foreground: "#EDEDED",
        },
        primary: {
          DEFAULT: "#CCFF00",
          foreground: "#000000",
        },
        secondary: {
          DEFAULT: "#FF0099",
          foreground: "#FFFFFF",
        },
        accent: {
          DEFAULT: "#00FFFF",
          foreground: "#000000",
        },
        muted: {
          DEFAULT: "#171717",
          foreground: "#888888",
        },
        destructive: {
          DEFAULT: "#FF3333",
          foreground: "#FFFFFF",
        },
        border: "#262626",
        input: "#171717",
        ring: "#CCFF00",
      },
      boxShadow: {
        'brutal': '4px 4px 0px 0px #262626',
        'brutal-hover': '6px 6px 0px 0px #CCFF00',
        'brutal-active': '2px 2px 0px 0px #CCFF00',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}