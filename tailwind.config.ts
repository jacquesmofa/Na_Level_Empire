import type { Config } from 'tailwindcss';

/**
 * Brand tokens ("Golden hour", Dec 2026). Colours are taken from the client's logo: light gold to bronze,
 * on warm ivory instead of black. Use these names in components instead of hex values.
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FBF7EF', // page background
        sand: '#F4ECDD', // alternate light band
        linen: '#E7DAC2', // hairlines and borders
        ink: '#2B211A', // text
        bark: '#3B2C20', // the only dark surface: film band, footer
        umber: '#4B3929', // cards on bark
        gold: {
          DEFAULT: '#C8922A', // accents, buttons
          light: '#E9BD68', // gold text on bark
          bronze: '#9A6630', // ends of the logo's gradient
          ink: '#80551C', // gold text on light backgrounds (AA)
        },
        cream: '#FDFCF0', // text on bark
        rec: '#CF3B2A', // recording light, only next to live/camera details
      },
      fontFamily: {
        display: ["'Bebas Neue'", 'sans-serif'], // big headlines and numbers
        heading: ["'Syne'", 'sans-serif'], // labels, buttons, card titles
        body: ["'DM Sans'", 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
