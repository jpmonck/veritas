if (process.env.VERCEL) {
  if (!process.env.CSS_TRANSFORMER_WASM) {
    process.env.CSS_TRANSFORMER_WASM = '1'
  }
  process.env.TAILWIND_DISABLE_LIGHTNINGCSS = '1'
}

module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}

