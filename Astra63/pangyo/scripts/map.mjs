// Convert the earlier Pangyo planning export (metres east / north) to X east, Z south.
// Only simplified geometry, heights where mapped, and landmark identifiers are kept.
import fs from 'node:fs'
const source = JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
const map = {source:'© OpenStreetMap contributors, ODbL 1.0, 2026-12-15 • https://www.openstreetmap.org/copyright',buildings:[],roads:[],water:[],bridges:[],parks:[],closed:[]}
const ids = {290198546:'hanwha',453505510:'neowiz',453505511:'nexon',477325887:'wemade',694434545:'nc',659687063:'kakao',659687065:'tech',1087134310:'kraft',1087134311:'alpha',437195299:'store'}
function compact(coords,loop){
 const out=[]
 for(const [e,n] of coords){
  const [x,z]=[Math.round(e*2)/2,-Math.round(n*2)/2]
  if(out.length<2||Math.hypot(out.at(-2)-x,out.at(-1)-z)>0.9)out.push(x,z)
 }
 if(loop&&out.length>=4&&Math.hypot(out[0]-out.at(-2),out[1]-out.at(-1))<1)out.length-=2
 return out
}
const widths={primary:19,secondary:17,tertiary:14,unclassified:9,residential:9,trunk:18,primary_link:9,secondary_link:7,service:5,pedestrian:5,footway:3,cycleway:3}
for(const {id,kind,val,bbox:[x,n,x2,n2],coords,levels,tunnel,bridge} of source){
 if(kind==='building'&&val!=='roof'&&![1468711684,478539437,478539439].includes(id)){
  const p=compact(coords,true)
  if(p.length>=6)map.buildings.push([ids[id]||'',levels||0,val==='apartments'?1:0,p])
 }else if(kind==='landuse'&&val==='residential'&&x>0)map.closed.push(compact(coords,true))
 else if(kind==='natural'&&val==='water')map.water.push(compact(coords,true))
 else if(kind==='leisure'&&val==='park')map.parks.push(compact(coords,true))
 else if(kind==='highway'&&widths[val]&&!tunnel){
  const p=compact(coords,false)
  if(p.length<4)continue
  if(bridge)map.bridges.push([widths[val],p])
  map.roads.push([widths[val],p])
 }
}
// Fictional shared plaza and connecting streets for the playable level.
map.roads.push([15,[-165,0,125,0]],[16,[-32,110,-32,-163]],[15,[-165,-160,125,-160]])
fs.writeFileSync(new URL('../src/city.json',import.meta.url),JSON.stringify(map))
console.log(Object.fromEntries(Object.entries(map).slice(1).map(([k,v])=>[k,v.length])))
