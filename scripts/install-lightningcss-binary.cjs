#!/usr/bin/env node

const { mkdir, readdir, stat, copyFile } = require('fs/promises')
const { join, resolve } = require('path')

const PLATFORM = process.platform
const ARCH = process.arch

async function exists(path) {
  try {
    await stat(path)
    return true
  } catch {
    return false
  }
}

const packages = [
  {
    id: 'lightningcss',
    vendorDir: 'lightningcss-linux-x64-gnu',
    destSegments: ['lightningcss-linux-x64-gnu'],
    skipEnv: 'SKIP_LIGHTNINGCSS_COPY',
  },
  {
    id: '@tailwindcss/oxide',
    vendorDir: 'tailwindcss-oxide-linux-x64-gnu',
    destSegments: ['@tailwindcss', 'oxide-linux-x64-gnu'],
    skipEnv: 'SKIP_TAILWINDCSS_OXIDE_COPY',
  },
]

async function copyDirectory(srcDir, destDir) {
  await mkdir(destDir, { recursive: true })
  const entries = await readdir(srcDir, { withFileTypes: true })

  await Promise.all(
    entries.map(async (entry) => {
      const srcPath = join(srcDir, entry.name)
      const destPath = join(destDir, entry.name)

      if (entry.isDirectory()) {
        await copyDirectory(srcPath, destPath)
      } else if (entry.isFile()) {
        await copyFile(srcPath, destPath)
      }
    })
  )
}

async function main() {
  const isLinuxX64 = PLATFORM === 'linux' && ARCH === 'x64'
  if (!isLinuxX64) {
    return
  }

  for (const pkg of packages) {
    if (pkg.skipEnv && process.env[pkg.skipEnv] === '1') {
      continue
    }

    const src = resolve('vendor', pkg.vendorDir)
    const dest = resolve('node_modules', ...pkg.destSegments)

    if (!(await exists(src))) {
      console.warn(`[native-copy] vendor binary for ${pkg.id} not found, skipping`)
      continue
    }

    if (await exists(dest)) {
      continue
    }

    await copyDirectory(src, dest)
    console.log(`[native-copy] Copied linux-x64 binary for ${pkg.id}`)
  }
}

main().catch((err) => {
  console.warn('[native-copy] Failed to copy binaries:', err)
})


