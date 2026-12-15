import * as T from 'three'
import {ground, river, road, clear} from './land.js'
import {addStones} from './floraStones.js'

const tau = Math.PI * 2
function dice(seed) {
  let a=seed|0
  return () => ((a=Math.imul(a,1664525)+1013904223|0)>>>0)/4294967296
}
const v=(x,y,z)=>new T.Vector3(x,y,z)
const radial=(a,h,r)=>v(Math.cos(a)*r,h,Math.sin(a)*r)

// Painted cutouts in a shared atlas. Leaves stay attached to the parent
// twig, while iteration order alternates shaded and sun-facing clusters.
function paint() {
  const c=document.createElement('canvas')
  c.width=2048; c.height=1024
  const ctx=c.getContext('2d'), r=dice(84620)
  function line(x,y,X,Y,w,color) {
    ctx.strokeStyle=color;ctx.lineWidth=w
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
  }
  function leaf(x,y,dx,dy,w,col) {
    const s=w/(Math.hypot(dx,dy)||1)
    ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y)
    ctx.quadraticCurveTo(x+dx*.4-dy*s,y+dy*.4+dx*s,x+dx,y+dy)
    ctx.quadraticCurveTo(x+dx*.4+dy*s,y+dy*.4-dx*s,x,y);ctx.fill()
  }
  for(let i=0;i<8;i++) {
    ctx.save();ctx.translate(i%4*512,Math.floor(i/4)*512)
    ctx.beginPath();ctx.rect(5,5,502,502);ctx.clip()
    if(i===0 || i===1) {
      const palette=['#6c783b','#7e9042','#9b9e4e','#b9bc59','#d0c86d','#ead882']
      if(i===0) {
        // Long cottonwood sprays, multiple forks with round leaves.
        function spray(x,y,a,len,depth) {
          const X=x+len*Math.sin(a),Y=y-len*Math.cos(a)
          line(x,y,X,Y,1+depth*1.5,'#544532')
          if(depth) {
            for(let f=-1;f<=1;f++) spray(X,Y,.67*a+f*(.45+.57*r()),len*(.56+r()*.27),depth-1)
          } else {
            for(let j=0;j<25;j++) {
              const b=r()*tau,dist=46*r(),sx=X+Math.sin(b)*dist,sy=Y+Math.cos(b)*dist
              const w=(.7+r()*.6)*26
              leaf(sx,sy,w*Math.sin(b),w*Math.cos(b),w*.79,palette[Math.floor(r()*4)+(j>15?2:0)])
            }
          }
        }
        spray(255,508,.03,128,3)
        spray(255,475,-.77,125,2)
        spray(255,463,.83,129,2)
      } else {
        // Willow fronds hang from a common edge.
        for(let j=0;j<30;j++){
          let x=256,y=510
          const bend=r()*439-218,l=170+r()*312
          for(let k=1;k<=21;k++){
            const s=k/21,X=256+bend*(1-(1-s)**3)+r()*8,Y=510-s*l
            line(x,y,X,Y,2.2-s,'#676335')
            for(let f of [-1,1]) leaf(X,Y,f*(5+r()*26),-16-r()*32,7+r()*5,palette[Math.floor(r()*5)])
            x=X;y=Y
          }
        }
      }
    } else if(i===2 || i===3) {
      const color=['#23362c','#2e4031','#3d4f38','#526244','#627146','#858355']
      function pine(x,y,X,Y,n,w) {
        line(x,y,X,Y,w,'#403b2f')
        for(let k=0;k<n;k++) {
          const s=k/n,f=(k%2)*2-1,sx=x+(X-x)*s,sy=y+(Y-y)*s
          const length=(.32+r()*.63)*(1-s*.76)
          const ex=sx+f*length*(Y-y)*.36+(X-x)*.2,ey=sy-f*length*(X-x)*.36+(Y-y)*.16-8
          line(sx,sy,ex,ey,w*.6,'#3e482f')
          for(let l=0;l<23;l++) {
            const t=r(),a=tau*r(),d=6+r()*(i===2?38:11)
            leaf(sx+(ex-sx)*t,sy+(ey-sy)*t,d*Math.sin(a),d*Math.cos(a)-7,i===2?11:5,color[Math.min(5,Math.floor(4*r()+2*t))])
          }
        }
      }
      if(i===2) pine(255,510,255,58,82,9)
      else {
        // Two ridge silhouettes occupy half a tile each. Keep enough sky
        // above the leader so the top does not hit the atlas gutter.
        for(let style=0;style<2;style++){
          ctx.save()
          ctx.translate(style*256,0);ctx.scale(.5,1)
          const top=style?27:38, base=style?423:362, count=style?47:36
          line(251,506,257,top,15,'#423d35')
          for(let j=0;j<count;j++){
            const h=j/count,side=1-j%2*2
            const spread=(style?189:212)*Math.pow(1-h,style?.79:.53)
            const y=base-(base-top-14)*h
            const width=spread*(.48+.47*r())
            pine(255,y,255+side*width,y+(style?16:-14)*(1-h)-r()*9,13,5)
          }
          line(257,top+35,257,top-7,7,'#455239')
          ctx.restore()
        }
      }
    } else {
      const reed=i===5, flower=i===6
      const palette=reed?['#71732d','#919041','#adb25b','#c0af56']:
        i===7?['#b59550','#ceb06e','#f3da9e','#c1a65a']:['#94813a','#b19b46','#dcbb6d','#cbaa53']
      for(let j=0;j<126;j++){
        const x=134+r()*244,a=(x-256)*.79+(r()-.5)*74,
          l=(.28+r()*.72)*(1-Math.abs(x-256)/265)*(flower?254:430),
          xx=x+a, yy=512-l
        const g=ctx.createLinearGradient(0,510,0,yy)
        g.addColorStop(0,reed?'#473f25':'#705831');g.addColorStop(1,palette[Math.floor(r()*4)])
        ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,512)
        ctx.quadraticCurveTo(x,yy+25,xx,yy)
        ctx.quadraticCurveTo(x+(reed?12:8),yy+44,x+(reed?10:6),512);ctx.fill()
      }
      for(let j=0;j<(reed?5:flower?21:i===4?11:17);j++) {
        const x=128+r()*256,dx=(x-256)*.46+(r()-.5)*52,y=82+r()*155+.56*Math.abs(x-256),xx=x+dx
        line(x,508,xx,y,3.4,flower?'#839249':'#b09c52')
        if(flower){
          for(let n=0;n<18;n++) {
            const a=tau*r(),d=r()*24
            leaf(xx+d*Math.cos(a),y+d*Math.sin(a),11*Math.sin(a),11*Math.cos(a),12,j%4?'#fff2cd':'#ffc249')
          }
        }else if(reed)line(xx,y,xx+dx*.12,y-54,12,'#72502b')
        else for(let n=0;n<12;n++) leaf(xx+dx*n*.01,y-n*4,(1-n%2*2)*(12-n*.7),-16,4,i===4?'#cbb576':'#dfc691')
      }
    }
    ctx.restore()
  }
  // Bark texels for the limb rings, separated from the leaves by a gutter.
  ctx.clearRect(0,0,57,512)
  ctx.fillStyle='#d8cbbf';ctx.fillRect(0,0,42,512)
  for(let j=0;j<320;j++){
    const x=r()*42,y=r()*520
    line(x,y,x+r()*4-2,y+r()*60,.5+r()*.9,r()<.45?'#f3e8d7':'#948370')
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}

class Branches {
  pos=[];normal=[];uv=[];colors=[];index=[];flex=[]
  point(p,n,c,u,v,f) {
    this.pos.push(...p);this.normal.push(...n);this.colors.push(...c);this.uv.push(u,v);this.flex.push(f)
  }
  limb(p,q,a,b,rnd,sides=4) {
    const axis=q.clone().sub(p).normalize(),up=Math.abs(axis.y)>.85?v(1,0,0):v(0,1,0)
    const base=axis.clone().cross(up).normalize(),right=axis.clone().cross(base).normalize()
    const k=this.pos.length/3
    for(let i=0;i<sides;i++) {
      let angle=tau*i/sides,n=base.clone().multiplyScalar(Math.cos(angle)).addScaledVector(right,Math.sin(angle))
      const color=new T.Color('#766451').multiplyScalar(.6+rnd()*.81)
      this.point(p.clone().addScaledVector(n,a),n,color,i%2?.016:.002,.99,0)
      this.point(q.clone().addScaledVector(n,b),n,color,i%2?.016:.002,.51,0)
      const j=k+2*i,h=k+2*((i+1)%sides)
      this.index.push(j,h,h+1,j,h+1,j+1)
    }
  }
  card(type,p,q,angle,w,normal,tint,flex) {
    const k=this.pos.length/3
    const axis=radial(angle,0,w*.5)
    for(let j of [0,1])for(let sign of [-1,1]){
      const pt=(j?q:p).clone().addScaledVector(axis,sign*(type>=4&&!j?.71:1))
      const c=tint.clone().multiplyScalar(j?1:type>=4?.34:.57)
      const u=type===0?.565+.424*sign:type===3?3.25+.237*sign:(type%4)+.5+.489*sign
      this.point(pt,normal,c,u/4,1-(Math.floor(type/4)+.99-j*.98)/2,j*flex)
    }
    this.index.push(k,k+1,k+2,k+2,k+1,k+3)
  }
  geometry(){
    const g=new T.BufferGeometry()
    for(let [key,values,size] of [['position',this.pos,3],['normal',this.normal,3],['color',this.colors,3],['uv',this.uv,2],['flex',this.flex,1]]) g.setAttribute(key,new T.Float32BufferAttribute(values,size))
    g.setIndex(this.index)
    return g
  }
}

function tree(kind) {
  const r=dice(65934+kind*395),b=new Branches(),willow=kind===1,pine=kind===2
  const height=pine?15:willow?7:10
  const leaves=willow?0xc9e4c1:kind===3?0xffc075:0xfff6ca
  let p=v(0,-.45,0)
  for(let i=0;i<6;i++){
    const a=i*tau/6
    b.limb(v(0,.51,0),radial(a,-.18,.75+r()*.4),.21,.06,r)
  }
  for(let i=0;i<10;i++) {
    const h=i/10
    const q=p.clone().add(v((r()-.5)*(pine?.08:.34),height*.10,(r()-.5)*(pine?.08:.34)))
    b.limb(p,q,.32*(1-h)+.02,.32*(.9-h)+.023,r,9)
    if(i>=(willow?2:3))for(let j=0;j<(pine?4:3);j++) {
      const theta=i*2.40+j*tau/(pine?4:3)+r()*.54
      const from=p.clone().lerp(q,r())
      const reach=(pine?3.7*(1-h)+.22:(willow?4.1:3.7)*Math.sqrt(1-h)+.32)*(.63+r()*.57)
      const to=from.clone().add(radial(theta,pine?.25-r()*.82:.3+r()*1.27,reach))
      const elbow=from.clone().lerp(to,.52).add(v(.28*r(),(willow?.53:-.29)*r(),-.19*r()))
      b.limb(from,elbow,pine?.069:.137,pine?.048:.081,r)
      b.limb(elbow,to,pine?.05:.087,.018,r)
      for(let f=-1;f<=1;f++) {
        const origin=f===0?to:elbow, angle=theta+f*(.48+.65*r())
        const tip=origin.clone().add(radial(angle,pine?.14+r()*.51:.44+r()*1.13,.46+r()*(pine?.46:1.02)))
        b.limb(origin,tip,.041,.01,r,3)
        const tint=new T.Color(leaves).multiplyScalar((.53+h*.55)*(.60+r()*.63))
        const n=radial(angle,.86,.47)
        for(let m=0;m<2;m++){
          const pt=willow && m===1?tip:origin
          const end=tip.clone().add(radial(angle+(m-.5)*1.3,willow&&m===1?-1.36-r()*2.3:pine?.26+r()*.55:.67+r()*1.78,pine?.63:1.13))
          b.card(willow&&m===1?1:pine?2:0,pt,end,angle+1.34+m*.6,pine?2.09:2.67+r()*1.16,n,tint,.13)
        }
      }
    }
    p=q
  }
  return b.geometry()
}

function farTree(){
  const b=new Branches()
  for(let a of [0,Math.PI/2])b.card(3,v(0,-1.16,0),v(0,16,0),a,9,v(0,1,0),new T.Color(0xf5efdc),.1)
  return b.geometry()
}

function foliage(map,clock,grass) {
  const mat=new T.MeshLambertMaterial({map,color:0xffffff,alphaTest:grass?.35:.39,vertexColors:true,side:T.DoubleSide})
  mat.shadowSide=T.DoubleSide
  mat.customProgramCacheKey=()=>grass?'mc:meadow':'mc:trees'
  mat.onBeforeCompile=s=>{
    s.uniforms.flora=clock
    s.vertexShader='uniform vec4 flora; attribute float flex;\n'+s.vertexShader
    if(grass)s.vertexShader='attribute float species;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv.x+=species*.25;')
    else s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      if (uv.x>.75 && uv.y>.5 && instanceMatrix[0].x<0.) vMapUv.x+=.125;
    `)
    s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 origin=instanceMatrix[3].xz;
      vec2 offset=origin-flora.zw;
      float rain=flora.y;
      float t=flora.x;
      float gust=sin(origin.x*.31+origin.y*.21+t*1.7)+.52*sin(origin.y*1.12+t*2.8);
      ${grass?`
        float contact=1.-smoothstep(.1,1.38,length(offset));
        float sway=(.15+.24*rain)*gust;
        transformed.y*=1.-.21*rain-.57*contact;
        transformed.y-=smoothstep(45.,68.,length(offset));
        transformed.xz+=flex*(vec2(sway,.22*sway)+offset*contact*.95)*mat2(instanceMatrix[0].xz,instanceMatrix[2].xz);
      `:`
        transformed.x+=flex*gust*(.71+rain);
        transformed.y+=flex*.38*gust;
      `}
    `)
    s.fragmentShader='uniform vec4 flora;\n'+s.fragmentShader
      .replace('#include <alphatest_fragment>',`
        // Fade leaves crossing the camera's near field using ordered coverage.
        float keep=smoothstep(1.85,3.85,vViewPosition.z);
        float stipple=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        if(keep<1.&&keep<=stipple)discard;
        #include <alphatest_fragment>`)
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;')
      .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb *= 1. - flora.y * .22;')
  }
  return mat
}

function batch(scene,g,material,max,shadow) {
  const m=new T.InstancedMesh(g,material,max)
  m.castShadow=shadow;m.receiveShadow=true;m.count=0
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(m)
  return m
}
function finish(m) {
  m.instanceMatrix.needsUpdate=true
  if(m.instanceColor)m.instanceColor.needsUpdate=true
  m.computeBoundingSphere()
}

// Small weeds root at the raised boardwalk and either side of the logs.
// A zero return keeps the yards, entrances and waterwheel channel open.
function yard(x,z) {
  const ax=Math.abs(x)
  if(z>=89&&z<=180&&ax<55) {
    if(ax>5.68&&ax<6.59&&z>98&&z<178)return .13+.17*(ax-5.68)
    if(ax>22||z<98||z>178)return .72
  }
  if(z<-157&&z>-206&&x>-29&&x<17){
    if(x<-22||x>7||z<-195||z>-167)return .88
    if(z>-179&&(x<-19||x>-2||(x>-13&&x<-10)))return .43
  }
  return 0
}

// Cells contain fixed-seed tufts. Recycle the off-screen tiles as the rider
// travels so the amount of grass in memory doesn't scale with valley size.
function meadow(scene,map,clock) {
  const mat=foliage(map,clock,true)
  const b=new Branches(),capacity=545
  for(let a of [0,Math.PI*.43])b.card(4,v(0,-.16,0),v(0,1,0),a,1.56,v(0,1,0),new T.Color(0xffffff),1)
  const tiles=new Map(),size=16,recycle=[],m=new T.Matrix4(),color=new T.Color()
  const scale=new T.Vector3()
  function fill(i,j) {
    const r=dice(Math.imul(i,22134589)^Math.imul(j,3274561)^256331)
    const obj=recycle.pop()||batch(scene,b.geometry().setAttribute('species',
      new T.InstancedBufferAttribute(new Float32Array(capacity),1)),mat,capacity,false)
    const species=obj.geometry.getAttribute('species')
    obj.count=0
    for(let k=0;k<capacity;k++) {
      const x=(i+r())*size,z=(j+r())*size,d=Math.abs(z-river(x))
      if(d<3.73||Math.abs(x-30)<4.65)continue
      const verge=clear(x,z)?yard(x,z):1
      if(!verge || (verge===.72&&r()<.66))continue
      const edge=Math.min(1,Math.max(0,(road(x,z)-3)*.65))
      if(edge<r())continue
      const reed=d<6.7+.75*Math.sin(x*1.4),drift=Math.sin(x*.46+Math.sin(z*.43)*2.4)+Math.cos(z*.92+x*.65)+Math.sin(z*.24-x*.08)
      if(reed&&r()>.72+.4*Math.sin(x*.73+z*.33))continue
      if(!reed&&r()>.68+.27*drift)continue
      const hue=Math.sin(x*.15+z*.12)+Math.sin(.47*x-.26*z)
      const type=reed?1:r()<.16&&drift>1?2:hue>.34?3:0
      const h=verge*(.35+.65*edge)*(reed?.43+r()*.83:(.33+r()*.49)*(.93+drift*.12))
      const w=(.68+r()*.78)*Math.sqrt(verge)
      m.makeRotationY(r()*tau);m.scale(scale.set(w,h,w));m.setPosition(x,ground(x,z)-.02,z)
      color.setHex(reed?0xf5f5dd:hue<-.66?0xb3deca:0xfff5df).multiplyScalar(.52+.48*r())
      species.setX(obj.count,type)
      obj.setMatrixAt(obj.count,m);obj.setColorAt(obj.count++,color)
    }
    species.needsUpdate=true;obj.visible=obj.count>0
    finish(obj)
    return obj
  }
  let last=''
  return (x,z)=>{
    const cx=Math.round(x/size),cz=Math.round(z/size),id=cx+','+cz
    if(last===id)return
    last=id
    const wanted=new Set()
    for(let i=cx-5;i<cx+5;i++)for(let j=cz-5;j<cz+5;j++)
      if(Math.hypot(i+.5-cx,j+.5-cz)<5.4)wanted.add(i+','+j)
    for(const [key,tile] of tiles)if(!wanted.has(key)){
      tile.visible=false;recycle.push(tile)
      tiles.delete(key)
    }
    for(const key of wanted)if(!tiles.has(key))tiles.set(key,fill(...key.split(',').map(Number)))
  }
}

export function createFlora(scene) {
  const clock={value:new T.Vector4(0,0,0,9)},map=paint(),blocks=[]
  const r=dice(246039),mat=foliage(map,clock,false)
  const forest=[0,1,2,3].map(kind=>batch(scene,tree(kind),mat,480,true))
  const far=batch(scene,farTree(),mat,13000,false)
  // The distant forest surrounds the camera at all times. Recomputing a
  // single aggregate sphere for thousands of trunks never culls a draw.
  far.frustumCulled=false
  far.boundingSphere=new T.Sphere(v(0,0,0),800)
  const pines=[],matrix=new T.Matrix4(),occupied=new Set()
  function plant(x,z,kind,scale){
    const y=ground(x,z)-.09
    const key=Math.round(x/4)+','+Math.round(z/4)
    if(occupied.has(key))return
    occupied.add(key)
    const girth=kind===2?.96+.21*Math.sin(x*1.65+z*2.9):1
    matrix.makeRotationY(tau*r());matrix.scale(v(scale*girth,scale,scale*girth));matrix.setPosition(x,y,z)
    if(kind===2){
      const light=.87+.29*Math.sin(x*.63+z*1.18)
      const tint=new T.Color().setRGB(light,light+.03,light+.09*Math.cos(z))
      pines.push([x,z,matrix.clone(),tint])
      if(Math.abs(x)>140||Math.abs(z+12)>218)return
    } else {
      const m=forest[kind]
      if(m.count>=480)return
      m.setMatrixAt(m.count++,matrix)
    }
    const rad=.31*scale
    blocks.push([x-rad,z-rad,x+rad,z+rad,scale*7])
  }
  for(let x=-167;x<167;x+=2.1+r()*4.5)for(let side of [-1,1]){
    const z=river(x)+side*(5.6+r()*8)
    if(clear(x,z)||road(x,z)<4.9||x>-5&&x<25||r()<.36)continue
    plant(x,z,Math.abs(x+36)<27||r()<.22?1:r()<.35?3:0,.63+r()*.69)
  }
  for(let n=0;n<17700;n++) {
    const x=(r()-.5)*810,z=(r()-.5)*920,dx=Math.abs(x),dz=Math.abs(z+11)
    if(clear(x,z)||Math.abs(z-river(x))<11||road(x,z)<5.8)continue
    const grove=Math.sin(x*.073+z*.052)+Math.cos(.057*z-.04*x)+.6*Math.sin(.119*z)
    const outer=dx>100||dz>195
    if(grove<(outer?-.23:1.12)||(!outer&&r()<.47))continue
    const kind=outer||dz>140||r()<.47?2:r()<.69?0:3
    plant(x,z,kind,kind===2?.41+r()*.9:.53+r()*.61)
  }
  // Break up the clearing boundary with uneven belts of older trees and
  // younger windfall. Keep these separate from the seeded gameplay layout.
  const beds=[
    [-10,185,3,4], [9,190,0,4], [-2,202,2,6], [2,220,2,6],
    [-35,-180,2,6], [-49,-189,2,6], [-23,-208,3,3], [16,-191,2,4],
    [-43,-198,3,2], [9,-205,2,5]
  ]
  for(const [cx,cz,kind,n] of beds){
    for(let i=0;i<n;i++){
      const a=r()*tau,reach=i?4+r()*8:0
      const x=cx+reach*Math.cos(a),z=cz+reach*Math.sin(a)
      if(road(x,z)<6.5||Math.abs(x-30)<5)continue
      if(z>0&&z<182||z<0&&z>-196&&x>-29&&x<14)continue
      plant(x,z,kind,i?.37+r()*.44:.88+r()*.26)
    }
  }
  for(const m of forest)finish(m)
  const grass=meadow(scene,map,clock)
  addStones(scene)
  let px=Infinity,pz=Infinity
  function update(dt,{time,wet,x,z}){
    clock.value.set(time,wet,x,z)
    grass(x,z)
    if((x-px)**2+(z-pz)**2<64)return
    px=x;pz=z
    const near=forest[2]
    near.count=far.count=0
    for(const [sx,sz,matrix,tint] of pines){
      const d=(sx-x)**2+(sz-z)**2
      const m=d<75**2&&near.count<480?near:far
      if(d<425**2&&m.count<13000){
        m.setColorAt(m.count,tint)
        m.setMatrixAt(m.count++,matrix)
      }
    }
    finish(near)
    far.instanceMatrix.needsUpdate=true
    if(far.instanceColor)far.instanceColor.needsUpdate=true
  }
  update(0,{time:0,wet:0,x:0,z:9})
  return {blocks,update}
}
