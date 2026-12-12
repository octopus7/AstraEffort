import * as T from 'three'
import { at, boards, clamp, depots, engineOffset, flow, height, length, point, railDist, seed } from './line.js'
import { board, Craft, tint } from './craft.js'
import { stubble } from './earth.js'
import { buildRiver } from './river.js'
import { mesas } from './horizon.js'
import {growTree,finishTrees} from './trees.js'
const pi=Math.PI, r=seed(175), choose=a=>a[Math.floor(r()*a.length)]
const greens=[0x557828,0x758d2a,0x4f722e,0x78913c,0xa5a837,0x9a9e2d,0x658531]
export function tree(b,x,y,z,s=1,pine=false,far=false) {
  growTree(b,x,y,z,s,pine,r,far)
}
export function grass(b,x,y,z,s,c=0xb5ac44) {
  for(let j=0;j<4;j++){
    const xx=x+(r()-.5)*s, zz=z+(r()-.5)*s,h=(.3+.67*r())*s
    const dx=(r()-.5)*s*.35,dz=(r()-.5)*s*.35
    b.tri([xx-dx,y,zz-dz],[xx+dx,y,zz+dz],[xx+(r()-.5)*s*.5,y+h,zz+(r()-.5)*s*.6],0x706e22,c,0xe8c453)
  }
}
// Keep the continuous prairie mesh for smooth normals, UVs and the route survey.
// Arrange adjacent patches in alternating rows so visible runs share a draw.
export function groundRanges(g){
  const {widthSegments:w,heightSegments:h}=g.parameters,p=g.attributes.position
  const indices=g.index.array,old=indices.slice(),cells=[],ranges=[]
  const clip=new T.Frustum(),m=new T.Matrix4()
  const dw=28,dh=26,stride=dw*dh*6
  let next=0
  for(let y=0;y<h;y+=dh)for(let i=0;i<w;i+=dw){
    const x=y/dh%2?w-dw-i:i
    const lo=y*(w+1)+x,hi=lo+dh*(w+1)+dw
    const box=new T.Box3()
    // The outer corners give XZ exactly. Read the height extremes once.
    let bottom=Infinity,top=-Infinity
    for(let j=0;j<=dh;j++){
      const a=lo+j*(w+1)
      for(let k=a;k<=a+dw;k++){
        bottom=Math.min(bottom,p.getY(k));top=Math.max(top,p.getY(k))
      }
      if(j===dh)break
      const offset=6*((y+j)*w+x)
      indices.set(old.subarray(offset,offset+6*dw),next)
      next+=6*dw
    }
    box.min.set(p.getX(lo),bottom,p.getZ(lo))
    box.max.set(p.getX(hi),top,p.getZ(hi))
    cells.push(box.expandByScalar(.001))
    ranges.push({start:0,count:0,materialIndex:0})
  }
  return camera=>{
    camera.updateMatrixWorld()
    clip.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const groups=g.groups
    groups.length=0
    let run
    for(let i=0;i<cells.length;i++){
      if(!clip.intersectsBox(cells[i])){run=null;continue}
      if(!run){
        run=ranges[groups.length]
        run.start=i*stride;run.count=0;groups.push(run)
      }
      run.count+=stride
    }
  }
}
export function landscape(scene) {
  const geo=new T.PlaneGeometry(1050,920,448,390).rotateX(-pi/2).translate(0,0,-116),pos=geo.attributes.position
  const cols=new Float32Array(pos.count*3), gold=new T.Color(0xe6af52),green=new T.Color(0x79ac39), straw=new T.Color(0xd6aa64)
  const grassColor=new T.Color(),dirt=new T.Color(0x98704d),bank=new T.Color(0xe5bb79)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),y=height(x,z)
    pos.setY(i,y)
    const variation=Math.sin(x*.126+Math.cos(z*.24)*.86)+Math.cos(.152*z)+Math.sin(.064*x-.053*z)*1.6+Math.sin(x*.305+.44*z)*.45
    const dry=clamp(.48+.142*variation+r()*.13,0,1)
    grassColor.copy(green).lerp(gold,dry).lerp(straw,T.MathUtils.smoothstep(y,4,11)*.64)
    grassColor.lerp(dirt,1-T.MathUtils.smoothstep(railDist(x,z),.8,3.75))
    grassColor.lerp(bank,1-T.MathUtils.smoothstep(Math.abs(x-flow(z)),10,15))
    grassColor.multiplyScalar(1.055+r()*.22).toArray(cols,i*3)
  }
  geo.setAttribute('color',new T.BufferAttribute(cols,3));geo.computeVertexNormals()
  const visibleGround=groundRanges(geo)
  const ground=new T.Mesh(geo,[new T.MeshLambertMaterial({vertexColors:true,map:stubble()})])
  ground.receiveShadow=true;scene.add(ground)
  const river=buildRiver(scene,geo)
  const gravel=new Craft()
  for(let i=0;i<980;i++){
    const z=r()*440-345,x=flow(z)+(i%2?1:-1)*(11+r()*3.87)
    const s=.056+r()*.29
    gravel.ball(x,height(x,z),z,s,s*.68,s*(.71+r()),choose([0xa78866,0xf0bf77,0x966652,0xd4a272]))
  }
  gravel.finish(scene,false)
  mesas(scene)
  for(let u=-4;u<4;u++)for(let v=-6;v<2;v++){
    const b=new Craft(),tufts=new Craft()
    for(let n=0;n<155;n++) {
      const x=(u+r())*66,z=(v+r())*66, d=railDist(x,z)
      if(depots.some(p=>Math.hypot(p.x-x,p.z-z)<42)||d<4||Math.abs(x-flow(z))<12)continue
      const y=height(x,z), pine=z<-140
      const foreground=railDist(x*1.014,(z+116)*1.014-116)>d
      if(r()<(pine?.24:.09)+.12*Math.sin(x*.09+z*.04)+.08*Math.cos(z*.21)){
        const scale=.65+r()*.82
        const clearance=Math.max(.16,(d*.28-y+.23)/(pine?8.6:8.25))
        tree(b,x,y-.26,z,foreground?Math.min(scale,clearance):scale,pine,d>40)
      }
      else if(r()<.15)b.ball(x,y,z,1.1+r()*2,.35+r()*1.7,1+r(),choose([0x987b54,0xb98c5c,0x927248,0xcb995b]),r()*3)
      else if(r()<.4)b.ball(x,y,z,1.75,.65,1.2,choose(greens),r()*3)
      if(d<28) for(let k=0;k<6;k++){
        const xx=x+r()*4,zz=z+r()*4
        grass(tufts,xx,height(xx,zz)-.05,zz,.5+r()*.9)
      }
    }
    finishTrees(b,scene);b.finish(scene);tufts.finish(scene,false)
  }
  return (time,camera)=>{river(time);visibleGround(camera)}
}
function ironBridge(b,p,q,step,i) {
  const oxide=0xb43c22,shade=0x672b1c,edge=0xd86730
  for(const side of [-1,1]){
    const a=point(p,0,1.57*side),c=point(q,0,1.57*side)
    for(const y of [.52,-.33,-2.42]){
      b.beam(a.x,y,a.z,c.x,y,c.z,y>0?.088:.29,y>0?oxide:shade)
      if(y<0)b.beam(a.x,y+.18,a.z,c.x,y+.18,c.z,.124,edge)
    }
    b.box(a.x,.13,a.z,.086,.81,.086,oxide,p.yaw)
    const d=point(p,0,-1.57*side)
    b.beam(a.x,-.49,a.z,d.x,-.49,d.z,.25,shade)
    if(i%3===0){
      const e=point(at(i*step+step*3),0,1.57*side)
      b.beam(a.x,-.38,a.z,e.x,-2.42,e.z,.213,oxide)
      b.beam(e.x,-.38,e.z,a.x,-2.42,a.z,.22,oxide)
      b.box(a.x,-1.38,a.z,.26,2.1,.26,oxide,p.yaw)
      for(const y of [-2.22,-.57]){
        b.box(a.x,y,a.z,.56,.53,.29,oxide,p.yaw)
        const n=point(p,0,1.743*side)
        b.ball(n.x,y,n.z,.109,.109,.109,0xdf9b56)
      }
    }
  }
  if(i%11===0){
    b.box(p.x,-2.79,p.z,2.3,.39,4.66,0x654438,p.yaw)
    for(let j=0;j<6;j++)b.box(p.x,-3.26-j*.54,p.z,1.84+j*.107,.523,3.96+j*.138,j%2?0x9c7857:0xb09576,p.yaw)
  }
}
export function railroad(scene) {
  // A cast-iron whistle post and a white cross mark each stretch of line.
  const posts=new Craft()
  for(const {start,end} of boards)for(const s of [start,end]){
    const p=at(s+engineOffset),a=point(p,0,-2.85),{x,z}=a
    posts.box(x,1.92,z,.22,5.1,.22,0x452f22,p.yaw)
    for(let i=0;i<3;i++)posts.box(x,.56+i*.9,z,.24,.48,.24,0xfce6b1,p.yaw)
    if(s===start){
      posts.box(x,4.33,z,2.12,2.19,.24,0x493121,p.yaw)
      const c=point(p,0,-2.71)
      board(scene,c.x,4.33,c.z,2,2.07,'W','#ffca4b','#2b2821',p.yaw)
    }else{
      for(const a of [-1,1])posts.box(x,4.1,z,3.05,.51,.26,0xfff4db,p.yaw,0,a*.7)
      posts.tube(x,4.1,z,.23,.23,.42,0xad3821,10,pi/2,0,p.yaw)
    }
  }
  posts.finish(scene)
  const count=Math.ceil(length/.92),step=length/count
  const materials=[0x694432,0x624232,0x6e4631,0x744b39,0x583824]
  let b=new Craft(), gravel=new Craft()
  for(let i=0;i<count;i++){
    const s=i*step,p=at(s),q=at(s+step),onBridge=Math.abs(flow(p.z)-p.x)<16
    if(i%50===0){b.finish(scene);gravel.finish(scene,false)}
    if(!onBridge){
      gravel.box(p.x,-.426,p.z,step+.1,.39,3.16,0x857466,p.yaw)
      for(let j=0;j<7;j++){
        const a=point(p,(r()-.5)*step,(r()>.5?1:-1)*(1.13+r()*.63))
        gravel.ball(a.x,-.29-r()*.12,a.z,.2,.12,.17,choose([0x927960,0x827268,0xa99b85,0x675344]),r()*3)
      }
    } else if(p.z < -130) {
      ironBridge(b,p,q,step,i)
    } else {
      for(const side of [-1,1]) {
        const a=point(p,0,side*.96)
        b.box(a.x,-.55,a.z,step+.14,.64,.43,0x60412b,p.yaw)
        if(i%4===0){
          const c=point(p,step*4,side*.96),d=point(p,0,-side*.96)
          b.box(a.x,-3.75,a.z,.46,6.65,.46,0x653f2b,p.yaw)
          b.beam(a.x,-.68,a.z,c.x,-3.36,c.z,.22,0x865438)
          b.beam(a.x,-3.36,a.z,c.x,-.68,c.z,.23,0x895536)
          b.beam(a.x,-2.81,a.z,d.x,-.85,d.z,.2,0x503724)
        }
      }
    }
    b.box(p.x,-.183,p.z,.265,.19,onBridge?3.45:2.42,choose(materials),p.yaw)
    for(const side of [-1,1]) {
      const a=point(p,0,side*.62),c=point(q,0,side*.62)
      b.beam(a.x,-.064,a.z,c.x,-.064,c.z,.117,0x4a3c32)
      b.beam(a.x,0,a.z,c.x,0,c.z,.088,0xa79b87)
    }
    if(i%19===0&&!onBridge) {
      const a=point(p,0,-4.85)
      if(!depots.some(d=>Math.hypot(d.x-a.x,d.z-a.z)<26)){
        const h=height(a.x,a.z)
        b.tube(a.x,h+3.52,a.z,.11,.2,7.37,0x65402b,7)
        b.box(a.x,h+6.65,a.z,.16,.21,2.64,0x72432b,p.yaw)
        for(const side of [-1,1]) {
          const c=point(p,0,-4.85+side*1.12)
          b.tube(c.x,h+6.83,c.z,.094,.11,.25,0x8aaca0,6)
          const e=point(at(s+step*19),0,-4.85+side*1.12),hh=height(e.x,e.z)
          if(!depots.some(d=>Math.hypot(d.x-e.x,d.z-e.z)<26)&&hh>-.6){
            const cx=(e.x+c.x)/2,cz=(e.z+c.z)/2,cy=(h+hh)/2+6.17
            b.beam(c.x,h+6.88,c.z,cx,cy,cz,.032,0x372f29)
            b.beam(cx,cy,cz,e.x,hh+6.88,e.z,.032,0x372f29)
          }
        }
      }
    }
  }
  b.finish(scene);gravel.finish(scene,false)
}
