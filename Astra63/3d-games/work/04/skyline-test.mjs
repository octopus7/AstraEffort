// Reconstruct the previous north/east window batches from their seeds.
// Only count the parts that changed. Station, promenade, edge lamps and signs are common.
import {Group,MeshBasicMaterial} from 'three'
import {withSeed,random,range,pick,panel,box,flush} from './mesh.js'
import {tower} from './skyline.js'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
function count(region,updated){
  let n=0,layout=[]
  const shape=(x,y,z,w,h,d,c,k)=>{
    n++;layout.push([x,y,z,w,h,d])
    if(updated)tower(x,y,z,w,h,d,c,k)
    else box(x,y+h*.5,z,w,h,d,0x172943,.4,7)
  }
  if(region==='canal')withSeed(40236,()=>{
    for(let row=0;row<2;row++)for(let i=-11;i<=11;i++){
      let x=i*6.176+(row?2.45:0),z=-50-row*12-range(.4,5.02)
      if(Math.abs(x-.42)<5.69)continue
      const w=range(4.1,7.3),h=row?range(13.66,38):range(5.5,16.1)
      random()
      shape(x,0,z,w,h,6.3,pick([0x64ffff,0x7722fe,0xff3366,0xffbb66]),i+row*13)
      for(let y=h-1.28;y>.22;y-=1.436)for(let j=-2;j<=2;j++)if(random()>=.51){
        random();random()
        if(!updated)panel(x+w*.157*j,y,z+3.18,w*.117,.561,-1,.8,0xffff99,7)
      }
      if(!row)random()
    }
  })
  else withSeed(572104,()=>{
    for(let j=-8;j<=9;j++){
      let u=j*5.742,z=range(-12.061,-9.565),h=range(6.6,30.4)
      if(Math.abs(u)<12.21)h*=.39
      random();random()
      shape(u,-12.76,z,updated?5.726:5.79,h,4.92,0x77ffef,j)
      for(let i=0;i<h/1.83;i++)for(let k=-2;k<=2;k++)if(range(0,1)>=.441){
        random();random()
        if(!updated)box(u+k*1.013,h-12.76-.982-i*1.694,z+2.483,.626,.781,.029,0x67b6eb,.5,7)
      }
    }
  })
  const g=flush(new Group(),new MeshBasicMaterial()).geometry
  let faces=0,vertices=g.attributes.position.count
  for(let j=0;j<vertices;j++){
    const type=g.attributes.maps.getZ(j)
    if(type<0)faces+=.25
    for(let v of ['position','normal','maps','surface'])assert(Number.isFinite(g.attributes[v].getX(j)))
  }
  if(updated)assert.equal(faces,4*n)
  return {n,faces,vertices,triangles:g.index.count/3}
}
const report={}
for(const name of ['canal','wheel'])report[name]={before:count(name,false),after:count(name,true)}
for(const mode of ['before','after']){
  const sum={}
  for(let s of ['n','faces','vertices','triangles'])sum[s]=report.canal[mode][s]+report.wheel[mode][s]
  report[mode]=sum
}
console.log(report)
await writeFile('skyline-020.json',JSON.stringify(report,null,2))

