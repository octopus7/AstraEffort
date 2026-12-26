import {readFileSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
export const catalog=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url)));
export const byId=new Map(catalog.map(p=>[p.id,p]));
const file=new URL('./catalog.json',import.meta.url);
let stamp=statSync(file).mtimeMs;
export function refreshCatalog(){
 const modified=statSync(file).mtimeMs;
 if(stamp===modified)return;
 const next=JSON.parse(readFileSync(file));
 const lookup=new Map(next.map(p=>[p.id,p]));
 if(lookup.size!==next.length||new Set(next.map(p=>p.code)).size!==next.length||
    next.some(p=>!/^[A-Za-z]+$/.test(p.folder)||!/^\d+-[\w-]+$/.test(p.id))||
    catalog.some(p=>lookup.get(p.id)?.folder!==p.folder||lookup.get(p.id)?.code!==p.code)){
   throw Error('Live catalog update would change an existing identity or path.');
 }
 catalog.splice(0,catalog.length,...next);
 for(const [id,p] of lookup)byId.set(id,p);
 stamp=modified;
}
if(byId.size!==catalog.length||catalog.some(p=>!/^[A-Za-z]+$/.test(p.folder)||!/^\d+-[\w-]+$/.test(p.id)))throw Error('Invalid or duplicate model path');
export function findAsset(key){
 const text=String(key||'');
 const p=byId.get(text)||catalog.find(x=>x.code===text.toUpperCase());
 if(p)return p;
 const results=catalog.filter(x=>x.id.split('-')[0]===text);
 if(results.length!==1)throw Error('Specify F001 or I001 or a complete model ID');
 return results[0];
}
export const relativeDir=id=>'CodeOnly/'+byId.get(id).folder+'/'+id;
export const folderPath=(root,id)=>resolve(root,byId.get(id).folder,id);
