// Offline relief patterns for EXPRESS. Use the same installed Besley 800
// outlines as the cab transfers. No font parser or triangulator ships.
import {readFileSync,writeFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import {strict as assert} from 'node:assert'
import {ShapeUtils,Vector2} from 'three'

const font=readFileSync(new URL('node_modules/@fontsource/besley/files/besley-latin-800-normal.woff',import.meta.url))
const tables={}
for(let i=0;i<font.readUInt16BE(12);i++){
  const p=44+20*i,key=font.toString('ascii',p,p+4),start=font.readUInt32BE(p+4),size=font.readUInt32BE(p+8)
  const bytes=font.subarray(start,start+size)
  tables[key]=size<font.readUInt32BE(p+12)?inflateSync(bytes):bytes
}
const {cmap,loca,head,glyf}=tables
const map=cmap.subarray(cmap.readUInt32BE(8)),segments=map.readUInt16BE(6)/2
assert.equal(map.readUInt16BE(0),4)
assert.equal(head.readInt16BE(50),0)
function outline(letter){
  const ch=letter.charCodeAt(0)
  let i=0
  while(ch>map.readUInt16BE(14+2*i))i++
  const k=16+2*i+2*segments,start=map.readUInt16BE(k),delta=map.readInt16BE(k+2*segments)
  const addr=k+4*segments,off=map.readUInt16BE(addr)
  assert(ch>=start)
  const glyph=((off?map.readUInt16BE(addr+off+2*(ch-start)):ch)+delta)&65535
  const g=glyf.subarray(loca.readUInt16BE(2*glyph)*2,loca.readUInt16BE(2*glyph+2)*2)
  const n=g.readInt16BE(0)
  assert(n>0)
  const ends=Array.from({length:n},(_,i)=>g.readUInt16BE(10+2*i)+1)
  let p=12+2*n+g.readUInt16BE(10+n*2)
  const flags=[]
  while(flags.length<ends.at(-1)){
    const flag=g[p++],count=flag&8?g[p++]+1:1
    for(let j=0;j<count;j++)flags.push(flag)
  }
  const axis=(short,same)=>{
    let pos=0
    return flags.map(f=>{
      if(f&short)pos+=g[p++]*(f&same?1:-1)
      else if(!(f&same)){pos+=g.readInt16BE(p);p+=2}
      return pos
    })
  }
  const x=axis(2,16),y=axis(4,32)
  const raw=x.map((v,i)=>({point:new Vector2(v,y[i]),on:flags[i]&1}))
  return ends.map((end,j)=>{
    const run=raw.slice(ends[j-1]||0,end),points=[]
    // A pair of consecutive quadratic handles implies a midpoint on the contour.
    const center=(a,b)=>a.clone().lerp(b,.5)
    const split=(a,b,c)=>{
      const m=center(a,b),n=center(b,c),half=center(m,n)
      if(half.distanceTo(center(a,c))<6){points.push(c);return}
      split(a,m,half);split(half,n,c)
    }
    for(let i=0;i<run.length;i++){
      const a=run[i],b=run[(i+1)%run.length],c=run[(i+2)%run.length]
      if(a.on)points.push(a.point)
      if(!b.on)split(a.on?a.point:center(a.point,b.point),b.point,c.on?c.point:center(b.point,c.point))
    }
    // Every on-curve endpoint of a quadratic is also the next start.
    return points.filter((a,i)=>!a.equals(points[(i+1)%points.length]))
  }).sort((a,b)=>Math.abs(ShapeUtils.area(b))-Math.abs(ShapeUtils.area(a)))
}

const unique=[...'EXPRS'],word=[...'EXPRESS'].map(c=>unique.indexOf(c))
const shapes=unique.map(outline)
const extent=rows=>[Math.min(...rows),Math.max(...rows)]
const [bottom,top]=extent(shapes.flat(2).map(p=>p.y))
const widths=shapes.map(shape=>extent(shape.flat().map(p=>p.x)))
const sx=1056/word.reduce((n,id)=>n+widths[id][1]-widths[id][0],0),sy=240/(top-bottom)
const data=shapes.map((shape,id)=>{
  const rows=shape.map((contour,i)=>{
    const row=contour.map(p=>new Vector2(Math.round((p.x-widths[id][0])*sx),Math.round((p.y-bottom)*sy)))
    if(ShapeUtils.isClockWise(row)!==!!i)row.reverse()
    // Sub-pixel serifs frequently repeat a point. Remove the most
    // redundant point first so a shallow arc does not collapse to a line.
    while(row.length>3){
      let best=Infinity,index=0
      for(let j=0;j<row.length;j++){
        const a=row[(j+row.length-1)%row.length],b=row[j],c=row[(j+1)%row.length]
        const distance=Math.abs(b.clone().sub(a).cross(c.clone().sub(a)))/a.distanceTo(c)
        if(distance<best){best=distance;index=j}
      }
      if(best>1.2)break
      row.splice(index,1)
    }
    return row
  })
  const faces=ShapeUtils.triangulateShape(rows[0],rows.slice(1)),points=rows.flat()
  const area=rows.reduce((n,r)=>n+ShapeUtils.area(r),0)
  let covered=0
  for(const face of faces){
    const [a,b,c]=face.map(i=>points[i]),cross=b.clone().sub(a).cross(c.clone().sub(a))
    assert(cross>0)
    covered+=cross/2
  }
  assert.equal(covered,area)
  const packed=[rows.length,...rows.map(r=>r.length),...points.flatMap(p=>[p.x,p.y]),...faces.flat()]
  assert(packed.every(n=>n>=0&&n<=255))
  console.log(unique[id],rows.map(a=>a.length),faces.length,covered,Math.max(...points.map(p=>p.x)))
  return Buffer.from(packed).toString('base64')
})
const file=new URL('src/letters.js',import.meta.url)
const text='// Generated with node foundry.mjs --write from Besley 800 (SIL OFL 1.1).\nexport const letters='+JSON.stringify(data,null,2)+'\n'
if(process.argv.includes('--write'))writeFileSync(file,text)
else assert.equal(readFileSync(file,'utf8').replaceAll('\r\n','\n'),text)
