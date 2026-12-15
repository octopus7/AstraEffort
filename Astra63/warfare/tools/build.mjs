import {build} from 'esbuild';
import {mkdirSync,copyFileSync,existsSync} from 'node:fs';
import {plugins,entries} from './registry.mjs';

mkdirSync('public',{recursive:true});
copyFileSync('node_modules/three/LICENSE','public/THREE-LICENSE.txt');
const entryPoints={viewer:'src/viewer.js'};
if(existsSync('src/game/main.js')) entryPoints.game='src/game/main.js';
await build({entryPoints,outdir:'public',bundle:true,minify:true,
  target:'es2020',legalComments:'eof',plugins,format:'iife',logLevel:'info'});
console.log('Models bundled',entries.length);

