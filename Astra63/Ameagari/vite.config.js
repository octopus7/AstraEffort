import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'

// The inline welcome screen and the scene are independent entries. Linking the
// latter from a data attribute keeps it out of the browser's preload scanner.
export default defineConfig({
  build: {
    modulePreload: false,
    rollupOptions: {
      input: { index: 'index.html', scene: 'src/main.js' },
      preserveEntrySignatures: 'strict'
    }
  },
  plugins: [{
    name: 'ameagari-welcome',
    transformIndexHtml(html, { bundle }) {
      const chunks = Object.values(bundle ?? {}).filter(file => file.type === 'chunk')
      const scene = chunks.find(chunk => chunk.isEntry && chunk.name === 'scene')
      if (bundle && !scene) throw Error('Missing scene entry')
      // All HDR and surface files are requested during the first walk. Count
      // uncompressed bytes in decimal MB, without issuing client HEAD requests.
      let bytes = 0
      for (const name of readdirSync('public', { recursive: true })) {
        const file = statSync(join('public', name))
        if (file.isFile()) bytes += file.size
      }
      for (const chunk of chunks) bytes += Buffer.byteLength(chunk.code)
      return html
        .replace('__SCENE_URL__', scene ? './' + scene.fileName : './src/main.js')
        .replace('__SCENE_MB__', String(Math.round(bytes / 1e6)))
        .replace('__POSTER__', readFileSync('src/alley.webp', 'base64'))
    }
  }]
})
