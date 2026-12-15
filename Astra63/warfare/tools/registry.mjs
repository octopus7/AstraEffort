import {readdirSync} from 'node:fs';
import {catalog} from '../src/catalog.js';
export const entries = readdirSync('src/models').filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3));
const missing=catalog.map(m=>m.id).filter(id=>!entries.includes(id));
if(missing.length && !process.argv.includes('--partial')) throw Error('Missing '+missing.join(', '));
const registry = entries.map(id=>"import "+id+" from './models/"+id+".js';").join('\n')+
  '\nexport default {'+entries.join(',')+'}';
export const plugins=[{name:'asset-registry',setup(b){
  b.onResolve({filter:/^model-registry$/},()=>({path:'registry',namespace:'catalog'}));
  b.onLoad({filter:/.*/,namespace:'catalog'},()=>({contents:registry, resolveDir:process.cwd()+'/src'}));
}}];

