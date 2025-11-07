if (process.env.VERCEL && !process.env.LIGHTNINGCSS_WASM) {
  process.env.LIGHTNINGCSS_WASM = '1'
}

module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}

