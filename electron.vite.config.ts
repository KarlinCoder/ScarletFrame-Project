import { join, resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { existsSync, mkdirSync, copyFileSync } from 'fs'

function copyBinaries() {
  return {
    name: 'copy-binaries',
    closeBundle() {
      const outDir = join(__dirname, 'out')
      const resourcesDir = join(outDir, 'resources')
      const binSrc = join(__dirname, 'resources', 'bin')
      const binDest = join(resourcesDir, 'bin')

      if (!existsSync(resourcesDir)) mkdirSync(resourcesDir, { recursive: true })
      if (!existsSync(binDest)) mkdirSync(binDest, { recursive: true })
      ;['ffmpeg.exe', 'ffprobe.exe'].forEach((file) => {
        const src = join(binSrc, file)
        const dest = join(binDest, file)
        if (existsSync(src)) {
          copyFileSync(src, dest)
          console.log(`✅ Copiado: ${file} -> ${dest}`)
        } else {
          console.warn(`⚠️  No encontrado: ${src}`)
        }
      })
    }
  }
}

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin(), copyBinaries()]
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src')
      }
    }
  }
})
