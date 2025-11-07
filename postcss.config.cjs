if (process.env.VERCEL) {
  process.env.TAILWIND_DISABLE_LIGHTNINGCSS = '1'
}

module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}

