if (process.env.VERCEL) {
  if (!process.env.CSS_TRANSFORMER_WASM) {
    process.env.CSS_TRANSFORMER_WASM = '1'
  }
  process.env.TAILWIND_DISABLE_LIGHTNINGCSS = '1'
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // eslint config removed - Next.js 16 no longer supports it in next.config.mjs
  // Configure eslint in .eslintrc.json instead
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
