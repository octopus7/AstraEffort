import { defineConfig } from 'vite'
import { readFileSync, existsSync } from 'node:fs'

// The front page and the application must remain separate entry points.
// In dev show the last packaged download estimate when available.
export default defineConfig({
  plugins:[{
    name:'local-download-estimate',
    apply:'serve',
    transformIndexHtml(html) {
      if(!html.includes('data-mb') || !existsSync('dist/index.html'))return html
      const last=readFileSync('dist/index.html','utf8').match(/<span data-mb>[\d.]+<\/span>/)
      return last ? html.replace(/<span data-mb>[\d.]+<\/span>/,last[0]) : html
    }
  }],
  build:{
    rollupOptions:{
      input:{cover:'index.html',play:'play/index.html'},
      output:{
        manualChunks(id) {
          if(id.endsWith('/build/three.core.js'))return 'three-core'
          if(id.endsWith('/build/three.module.js'))return 'three-webgl'
        }
      }
    }
  }
})
