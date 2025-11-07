if (process.env.VERCEL) {
  if (!process.env.LIGHTNINGCSS_WASM) {
    process.env.LIGHTNINGCSS_WASM = '1'
  }
  process.env.TAILWIND_DISABLE_LIGHTNINGCSS = '1'
}

module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}

