import * as T from 'three'
import {rng,mix,smooth} from './physics.js'
import {earthGL} from './solar.js'

// Nested volcanic uplands in world metres, enclosing the full course.
// Each crest has two eroded foothills, an upper slope and a back face.
const sections=640,rings=[[530,2240,55],[1210,3060,132],[2470,4500,293]]
const heights=[-.59,.09,.37,.68,1,.47]
export function ranges(grain){
  const vertices=[],strata=[],faces=[],proxy=[]
  const random=rng(74039),lut=Array.from({length:256},()=>random())
  function noise(x,n){
    const k=Math.floor(x*n)
    return mix(lut[k%n],lut[(k+1)%n],smooth(x*n-k))
  }
  for(const [band,[width,depth,tall]] of rings.entries()){
    const base=vertices.length/3
    for(let j=0;j<heights.length;j++)for(let i=0;i<sections;i++){
      const t=i/sections,angle=t*Math.PI*2,x=Math.sin(angle),z=Math.cos(angle)
      const h=heights[j],foot=1-Math.max(h,0)
      const a=t+band*.17+.012*foot+.007*noise(t+band*.19,28)
      const rise=.4*noise(a,17)+.27*noise(a,48)+.2*noise(a,113)+.13*noise(a,227)
      const spur=noise(a+.019*j,69)
      const notch=.085*noise(a,198)+.058*spur
      const radius=.957+.087*(noise(a,21)-.5)+.043*(spur-.5)-.201*foot+(j===5?.225:0)
      const crown=.13+1.31*rise+notch
      const y=(h*crown+.32*foot*(spur-.54))*tall*(1+.31*Math.max(0,z))
      // Extend the foot under the valley to close gaps seen on downhill bends.
      vertices.push(x*width*radius,j?y:-620,-1340-z*depth*radius)
      strata.push(h,band)
      if(!j)continue
      const p=base+(j-1)*sections+i
      const q=base+(j-1)*sections+(i+1)%sections
      faces.push(p,q,p+sections,q,q+sections,p+sections)
      // Use a coarser horizon in the reflection probe.
      if(i%5===0){
        const r=base+(j-1)*sections+(i+5)%sections
        proxy.push(p,r,p+sections,r,r+sections,p+sections)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('strata',new T.Float32BufferAttribute(strata,2))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const low=new T.BufferGeometry()
  for(const [k,attr] of Object.entries(geo.attributes))low.setAttribute(k,attr)
  low.setIndex(proxy)
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{grain:{value:grain}},
    vertexShader:`
      attribute vec2 strata;
      varying vec3 world,slope;
      varying vec2 ridge;
      void main(){
        world=position;slope=normal;ridge=strata;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:earthGL+`
      varying vec3 world,slope;
      varying vec2 ridge;
      uniform sampler2D grain;
      void main(){
        vec3 v=normalize(cameraPosition-world),n=normalize(slope);
        // Keep the same slope through grazing views along the crest.
        float d=distance(world,cameraPosition);
        float scale=1.+1.35*ridge.y;
        vec2 p=vec2(world.x-.64*world.z,world.y)/scale;
        vec3 base=sediment(grain,world.xz/(29.*scale));
        float rock=base.r;
        vec3 cut=sediment(grain,vec2(p.x+.37*p.y, p.y*.3)*.175+rock);
        float ravine=cut.r;
        vec3 shelf=sediment(grain,p*vec2(.047,.23)+ravine*.17);
        float rib=shelf.r,phase=p.y*.48+.066*p.x+rock+rib;
        float bed=sin(phase);
        vec3 dx=vec3(1.,0.,-.64),dy=vec3(0.,1.,0.);
        vec3 a=vec3(base.g,0.,base.b)/29.;
        vec3 b=.175*(cut.g*(dx+.37*dy)+cut.b*.3*dy)+(cut.g+cut.b)*a;
        vec3 c=.047*dx*shelf.g+.23*dy*shelf.b+.17*(shelf.g+shelf.b)*b;
        vec3 fold=.24*cos(phase)*(.066*dx+.48*dy+a+c);
        vec3 normal=tilted(n,1.91*a+1.57*b+1.12*c+fold);
        float sky=smoothstep(-.09,1.,ridge.x);
        vec3 stone=mix(vec3(.27,.157,.304),vec3(.591,.327,.357),sky*.69+.35*rock);
        stone*=.94+.25*ravine+.12*rib+.052*bed;
        vec3 color=mineral(stone,normal,v,.87,vec3(1.),.77+.2*sky,vec3(0.));
        float glare=pow(max(0.,-dot(v,keyLight)),4.);
        vec3 dust=mix(vec3(.814,.378,.56),vec3(1.,.611,.5),.12+.88*glare);
        float optical=.19+.00027*d+.24*ridge.y+.21*(1.-sky);
        color=mix(color,dust,1.-exp(-optical));
        float valley=smoothstep(-.26,.87,ridge.x+.19*rock+.08*ravine);
        color=mix(basinAir(glare,v),color,valley);
        gl_FragColor=vec4(color,1.);
      }`
  })
  const main=new T.Mesh(geo,mat),probe=new T.Mesh(low,mat)
  probe.layers.set(1)
  main.renderOrder=probe.renderOrder=-80
  return [main,probe]
}
