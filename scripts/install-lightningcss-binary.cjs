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
  if (process.env.SKIP_LIGHTNINGCSS_COPY === '1') {
    return
  }

  const isLinuxX64 = PLATFORM === 'linux' && ARCH === 'x64'
  if (!isLinuxX64) {
    return
  }

  const src = resolve('vendor', 'lightningcss-linux-x64-gnu')
  const dest = resolve('node_modules', 'lightningcss-linux-x64-gnu')

  if (!(await exists(src))) {
    console.warn('[lightningcss] vendor binary not found, skipping copy')
    return
  }

  if (await exists(dest)) {
    return
  }

  await copyDirectory(src, dest)
  console.log('[lightningcss] Copied linux-x64 binary into node_modules')
}

main().catch((err) => {
  console.warn('[lightningcss] Failed to copy binary:', err)
})

