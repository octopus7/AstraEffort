import * as T from 'three'
import {length} from './physics'

// Each slice matches a 100 m terrain mesh. Four metres of overlap keep the
// mipmaps continuous, and far-away slices never need re-uploading as a set.
const tiles=new Map()
export function shadowField(start){
  let tile=tiles.get(start)
  if(tile)return tile
  const canvas=document.createElement('canvas')
  canvas.width=240;canvas.height=432
  const g=canvas.getContext('2d',{alpha:false})
  g.fillStyle='white';g.fillRect(0,0,240,432);g.fillStyle='black'
  const texture=new T.CanvasTexture(canvas)
  texture.flipY=false
  tile={g,texture}
  tiles.set(start,tile)
  return tile
}
function offset(s,d,draw){
  const k=Math.floor(s/100)*100
  const paint=start=>{
    if(start< -100||start>length+100)return
    const {g,texture}=shadowField(start)
    g.setTransform(5,0,0,4,(24+d)*5,(s-start+4)*4)
    draw(g)
    texture.needsUpdate=true
  }
  paint(k)
  if(s-k<30)paint(k-100)
  if(s-k>70)paint(k+100)
}
export function shadeBase(s,d,w,l,strength=.32){
  offset(s,d,g=>{
    g.globalAlpha=strength*.46
    for(const size of [1,.75,.5]){
      g.beginPath();g.ellipse(0,0,w*size,l*size,0,0,Math.PI*2);g.fill()
    }
  })
}

