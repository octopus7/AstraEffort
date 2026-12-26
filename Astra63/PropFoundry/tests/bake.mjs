import {processAsset} from '../pipeline/jobs.mjs';
import {readFileSync as read,mkdirSync,copyFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import {findAsset,relativeDir} from '../paths.mjs';
for(const id of process.argv.slice(2)){
 const p=findAsset(id);
 const dest=resolve('.local','bake-test',p.id);
 mkdirSync(dest,{recursive:true});
 // Test-only input. Never called by the production queue. No generation or published conversions.
 await processAsset(p,dest,s=>console.log(p.id,s),async()=>copyFileSync(relativeDir(p.id)+'/preview.png',join(dest,'generated.png')));
 const r=JSON.parse(read(join(dest,'uv.json')));
 assert.equal(r.overlaps,0);assert(r.islands>0&&r.coveredPixels>0);
 console.log(p.id,r.triangles,r.islands,r.resolution,r.coveredPixels);
}

