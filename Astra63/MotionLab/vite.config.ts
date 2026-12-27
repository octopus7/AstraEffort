import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'

const licenses = ['three', 'react', 'react-dom', 'scheduler', 'lucide-react', 'zustand',
  'fflate', '@fontsource-variable/cinzel', 'pretendard'].map(name=>{
  const base='node_modules/'+name+'/'
  const path = name==='pretendard' ? 'dist/LICENSE.txt' : 'LICENSE'
  return name+'\n\n'+readFileSync(base+path,'utf8')
}).join('\n\n------------------------------------\n\n')

export default defineConfig({
  base:'./',
  plugins:[react(),{
    name:'bundled-licenses',
    generateBundle(){ this.emitFile({ type:'asset', fileName:'licenses.txt', source:licenses }) }
  },{
    // Avoid module fetches for users previewing an extracted ZIP via file://.
    // The one classic script also works unchanged under static subdirectories.
    name:'portable-static-html',
    apply:'build',
    transformIndexHtml:{
      order:'post',
      handler:html=>html.replace('<script type="module" crossorigin','<script defer')
        .replace('<link rel="stylesheet" crossorigin','<link rel="stylesheet"')
    }
  }],
  server:{ host:'127.0.0.1', port:4186, strictPort:true },
  preview:{ host:'127.0.0.1', port:4187, strictPort:true },
  build:{
    target:'es2022',
    modulePreload:false,
    // One offline script includes Three.js, three languages and the public motions.
    // The release script also checks its size over the wire.
    chunkSizeWarningLimit:2750,
    rollupOptions:{output:{format:'iife',inlineDynamicImports:true}}
  }
})
