import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {gates,length,road} from './physics'
import {bends} from './markers'
import {shadeBase} from './shadowfield'
import {furniture,ink,alloy,orange,bone,lime} from './roadside'
import {paint} from './finish'
import {earthGL,sunUniforms} from './solar'
import {oreGL,oreUniform} from './ore'

// Printed panels are visible in the vehicle's probe, so the dielectric
// response uses the sky/soil approximation instead of sampling the probe.
function printed(w,h,draw){
  return new T.ShaderMaterial({
    uniforms:{art:{value:paint(w,h,draw)},cloth:{value:w===128?1:0},...sunUniforms,...oreUniform},
    // Keep the printed layer in front of its backing even when a few
    // millimetres of physical spacing project to less than a depth step.
    side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-.25,
    vertexShader:oreGL+`
      varying vec2 st;
      varying vec3 pos,direction;
      void main(){
        pos=position;st=uv;direction=normal;
        oreLight=spill(pos,normal);
        // Match the steel's transform order at kilometre-scale positions.
        vec4 eye=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:earthGL+`
      uniform sampler2D art;
      uniform float cloth;
      varying vec2 st;
      varying vec3 pos,direction,oreLight;
      void main(){
        vec4 ink=texture2D(art,st);
        if(ink.a<.18)discard;
        vec3 n=normalize(direction)*(gl_FrontFacing?1.:-1.);
        vec3 v=normalize(cameraPosition-pos);
        vec3 lit=sunlightAt(pos+.21*keyLight);
        float transmitted=cloth*max(0.,-dot(n,keyLight));
        vec3 pigment=sRGBTransferOETF(ink).rgb;
        vec3 bounce=oreLight+vec3(1.54,.85,.53)*transmitted*lit;
        vec3 c=mineral(pigment,n,v,mix(.44,.81,cloth),lit,1.,bounce);
        // Keep bright inks legible in deep shade. Only fabric passes
        // warm light from behind. Blue sky catches the laminated faces.
        float bright=smoothstep(.09,.64,ink.g);
        float grazing=pow(1.-clamp(dot(n,v),0.,1.),4.);
        c=mix(c,pigment,bright*(.73-.45*cloth));
        // Preserve the yellow-green safety pigment against warm red haze.
        c.g+=.066*(1.-cloth)*bright*max(pigment.g-pigment.b,0.);
        c=mix(c,vec3(.61,.56,.77),(.036+.45*grazing)*(1.-cloth));
        gl_FragColor=vec4(hazeAt(c,v,length(cameraPosition-pos)),1.);
      }`
  })
}

const sign=printed(512,224,(g,w,h)=>{
  g.beginPath();g.roundRect(0,0,w,h,13);g.clip()
  const base=g.createLinearGradient(0,0,0,h)
  base.addColorStop(0,'#3e3850');base.addColorStop(.16,'#211d31');base.addColorStop(1,'#120f20')
  g.fillStyle=base;g.fillRect(0,0,w,h)
  g.strokeStyle='#8d8492';g.lineWidth=3
  g.beginPath();g.roundRect(3,3,w-6,h-6,11);g.stroke()
  const paint=g.createLinearGradient(0,12,0,h)
  paint.addColorStop(0,'#f3ff7e');paint.addColorStop(.32,'#deff33');paint.addColorStop(1,'#c6ec20')
  g.fillStyle=paint
  for(const x of [25,171,317]){
    g.beginPath();g.moveTo(x,21);g.lineTo(x+89,21);g.lineTo(x+169,112)
    g.lineTo(x+89,203);g.lineTo(x,203);g.lineTo(x+77,112);g.closePath();g.fill()
  }
  // A fine punched border with metal washers and recessed fasteners.
  for(const x of [15,w-15])for(const y of [16,h-16]){
    for(const [r,tone] of [[8,'#110f22'],[5.75,'#ded8c9'],[3,'#534350']]){
      g.fillStyle=tone
      g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()
    }
  }
})
sign.side=T.FrontSide
const sail=mirrored=>printed(128,512,(g,w,h)=>{
  g.fillStyle='#1b152c';g.fillRect(0,0,w,h)
  g.fillStyle='#ddff30';g.fillRect(0,0,w,86);g.fillRect(0,h-116,w,116)
  if(mirrored){g.translate(w,0);g.scale(-1,1)}
  g.translate(88,355);g.rotate(-Math.PI/2)
  g.fillStyle='#fcf8ec';g.font='italic 1000 68px Arial';g.fillText('ORBIT',0,0)
})
const flags=[sail(true),sail(false)]
function banner(finish,number){
  return printed(2048,192,(g,w,h)=>{
    g.fillStyle=finish?'#dfff32':'#181329';g.fillRect(0,0,w,h)
    const base=finish?'#1c1530':'#dfff32'
    g.fillStyle=base;g.fillRect(0,0,w,6);g.fillRect(0,h-6,w,6)
    g.textAlign='center';g.textBaseline='middle'
    g.font='italic 1000 183px Arial'
    g.fillStyle=finish?'#171227':'#fff9ee'
    g.save();g.translate(w/2,h/2+10);g.scale(finish?1.33:1.01,.94)
    g.fillText(finish?'FINISH':'SPLIT  0'+number,0,0);g.restore()
    g.fillStyle=base
    for(let side=0;side<2;side++){
      if(finish){
        for(let i=0;i<9;i++)for(let j=0;j<4;j++)if((i+j)%2===0)g.fillRect(i*48,j*48,48,48)
      }else{
        for(let i=0;i<4;i++){
          const x=70+86*i
          g.fillStyle=i%2?'#fcf7e6':'#dfff32'
          g.beginPath();g.moveTo(x,28);g.lineTo(x+53,28);g.lineTo(x+141,h-28);g.lineTo(x+88,h-28);g.closePath();g.fill()
        }
      }
      g.translate(w,0);g.scale(-1,1)
    }
  })
}
// Cut the actual outline and bow fabric away from the pole. The printed
// side and the shadow pass share this same tensioned, stationary surface.
function pennant(flip,z){
  const g=new T.PlaneGeometry(1,1,10,16)
  const {uv,position}=g.attributes
  for(let i=0;i<uv.count;i++){
    const u=flip?1-uv.getX(i):uv.getX(i)
    const lo=u*94/512,hi=1-(1-u)*58/512,v=lo+(hi-lo)*uv.getY(i)
    const q=u*(.17+.066*Math.sin(8*v+z*.7)+.115*Math.sin(8.9*u-4*v+z))
    position.setXYZ(i,(flip?-1:1)*(u*(1-.07*u)-.5),v-.5-.02*u*u,q)
    uv.setY(i,v)
  }
  g.computeVertexNormals()
  return g.toNonIndexed()
}
const panel=new T.PlaneGeometry(1,1).toNonIndexed()
export function courseFurniture(parent,start){
  const {build,box,rail,bollard,board,flag,section}=furniture()
  const layers=new Map()
  const local=s=>s>=start&&s<start+100
  function face(mat,x,y,z,w,h,yaw,flip=false){
    const shape=(flags.includes(mat)?pennant(flip,z):panel.clone()).scale(w,h,1).rotateY(yaw).translate(x,y,z)
    if(flip){
      const uv=shape.getAttribute('uv')
      for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
    }
    if(!layers.has(mat))layers.set(mat,[])
    layers.get(mat).push(shape)
  }
  const arrow=(x,y,z,yaw,flip)=>face(sign,x,y,z,3.79,1.66,yaw,flip)
  for(const b of bends){
    if(b.to<start||b.from>=start+100)continue
    for(const s of b.arrows)if(local(s))board(s,b.dir,arrow)
    const n=Math.ceil((b.to-b.from)/3.2),step=(b.to-b.from)/n
    const enabled=i=>i>=0&&i<n&&gates.every(g=>Math.abs(g-(b.from+i*step))>=3.2)
    for(let i=0;i<n;i++){
      const s=b.from+i*step
      if(local(s)&&enabled(i))rail(s,b.from+(i+1)*step,-b.dir,i%2?bone:orange,!enabled(i-1),!enabled(i+1))
    }
  }
  for(let s=start;s<start+100;s+=10){
    if(gates.includes(s))continue
    for(const d of [-1,1]){
      if(bends.some(b=>-b.dir===d&&s>=b.from-1&&s<=b.to+1))continue
      bollard(s,10.99*d)
    }
  }
  if(gates.includes(start)){
    const finish=start===length
    const accent=finish?bone:lime
    const middle=road(start)
    for(const d of [-11.58,11.58]){
      shadeBase(start,d,2,2,.61)
    }
    const offset=(d,y,z,w,h,depth,tone,tilt=0)=>{
      const p=road(start,d)
      box(tone,p.x-z*Math.sin(p.a),p.y+y,p.z+z*Math.cos(p.a),w,h,depth,-p.a,tilt)
    }
    section(start)
    offset(0,6.55,0,24.15,2.31,1.02,ink)
    offset(0,7.718,0,23.12,.137,.93,accent)
    offset(0,5.36,0,21.6,.112,.76,accent)
    // Aluminium Warren truss above the timing bridge. Its open web
    // casts the same silhouette on the track as in the main pass.
    offset(0,8.51,0,23.52,.152,.41,alloy)
    offset(0,7.814,0,23.5,.123,.46,alloy)
    for(let j=0;j<18;j++)offset((j-8.5)*1.28,8.17,0,1.49,.092,.128,ink,j%2?-.497:.497)
    face(banner(finish,gates.indexOf(start)+1),middle.x-.526*Math.sin(middle.a),middle.y+6.55,
      middle.z+.526*Math.cos(middle.a),23.77,2.23,-middle.a)
    for(const side of [-1,1]){
      section(start)
      offset(side*11.58,3.36,0,1,7.27,1.013,ink)
      offset(side*11.58,8.094,0,.31,.942,.56,ink)
      offset(side*11.58,8.48,0,.635,.256,.614,orange)
      for(const x of [-.42,.42])offset(side*11.58+x,3.5,.51,.105,3.89,.163,alloy)
      offset(side*11.58,.79,0,1.305,2.05,1.52,alloy)
      offset(side*11.58,3.38,.551,.52,3.35,.18,accent)
      offset(side*11.58,4.36,.518,.938,.14,.31,alloy)
      offset(side*10.4,4.79,0,.564,2.54,.71,ink,side*.84)
      offset(side*10.4,4.79,.37,.117,2.37,.08,accent,side*.84)
      for(const y of [.511,1.172,7.71])offset(side*11.58,y,0,1.38,.185,1.57,finish?lime:orange)
      for(const lead of [14,27]){
        const s=start-lead
        if(bends.some(b=>-b.dir===side&&b.arrows.some(t=>Math.abs(t-s)<13)))continue
        const [x,y,z]=flag(s,side),a=road(s).a
        face(flags[side<0?0:1],x+side*Math.cos(a)*.558,y+3.5,z+side*Math.sin(a)*.558,1.105,4.465,-a,side<0)
      }
    }
  }
  const frame=build()
  if(frame.geometry.index.count)parent.add(frame)
  for(const [mat,items] of layers){
    const sheet=new T.Mesh(mergeGeometries(items),mat)
    // Only the printed faces enter the probe. The supporting metal
    // reads the probe and must stay out of the capture to avoid feedback.
    sheet.layers.enable(1)
    parent.add(sheet)
  }
}
