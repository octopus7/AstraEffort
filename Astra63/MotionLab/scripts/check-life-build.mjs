/** Build the current gallery locally without touching the release directory.
 * Run from MotionLab with node --import tsx scripts/check-life-build.mjs. */
import { build } from 'vite'
import { resolve } from 'node:path'
import config from '../vite.config.ts'

await build({
  ...config,configFile:false,cacheDir:resolve('.qa/life/vite-cache'),
  build:{...config.build,outDir:resolve('.qa/life/combined'),emptyOutDir:false},
})
