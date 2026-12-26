import * as THREE from 'three';

export const view = [.43, .42, 1];

// A freestanding, wind-shaped foredune. The toe meets the beach at y=0.
export function createProp() {
  const world = new THREE.Group();
  world.name='해안 모래언덕';
  const {sin,cos,PI,exp,pow,sqrt}=Math, tau=2*PI;
  const V=(...v)=>new THREE.Vector3(...v), C=c=>new THREE.Color(c);
  let state=1764911;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*random();
  const clamp=x=>Math.max(0,Math.min(x,1));
  const sand=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});
  const grass=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.84,side:THREE.DoubleSide});
  const stone=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75});
  const nacre=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,side:THREE.DoubleSide});
  sand.name='Wind combed sand • wet ochre to dry vanilla';
  grass.name='Marram grass • olive blades and sun-dried ears';
  stone.name='Water polished beach pebbles';
  nacre.name='Scallop shells • ivory and blush';
  const batches=new Map();
  function grid(material,nu,nv,sample,reverse=false) {
    if(!batches.has(material))batches.set(material,{p:[],c:[],f:[],uv:[]});
    const {p,c,f,uv}=batches.get(material);
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv;
      const [pos,color,st]=sample(u,v,i,j);
      const k=p.length/3;
      p.push(...pos); c.push(...color); uv.push(...(st??[u,v]));
      if(i&&j){
        const a=k-nu-2;
        if(reverse)f.push(a,k,a+1,a,k-1,k);
        else f.push(a,a+1,k,a,k,k-1);
      }
    }
  }

  // Slightly clustered grains, drawn once in sand coordinates. The larger
  // washes and ripple shadows below follow the terrain instead of this tile.
  const size=256, grain=new Uint8Array(size*size*4);
  for(let i=0;i<grain.length;i+=4){
    const v=between(242,255)-Math.max(0,random()-.96)*760;
    grain[i]=Math.min(255,v+2); grain[i+1]=v; grain[i+2]=v-3;grain[i+3]=255;
  }
  const texture=new THREE.DataTexture(grain,size,size,THREE.RGBAFormat);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps=texture.needsUpdate=true;
  sand.map=texture;

  // The profile has a long windward face and a pronounced curled ridge.
  function surface(u,v){
    const r2=u*u+v*v;
    const scallop=.99+.045*sin(5*u+3*v)+.048*sin(6*v-4*u)+.034*cos(10*u+2*v);
    const x=2.03*(u*scallop+.06*v);
    const z=1.36*(v*scallop+.12*u-.16*u*u+.056*cos(5*u-.7));
    const d=v+.17+.19*u+.1*sin(4*u);
    const wave=44*d+7*u-2.5*sin(u*5+v*2)+1.4*sin(8*v+u*7);
    const ripple=.78*sin(wave)+.25*sin(wave*2-.76);
    const wash=clamp(.47+.36*cos(6*u-4*v)+.24*sin(3*u+5*v)+.1*sin(9*u+3*v));
    const h=pow(clamp(1-r2),1.28)*(.355+.41*exp(-3.7*d*d)+.22*exp(-17*(u+.31)**2)+
      .12*exp(-27*(u-.39)**2)+.039*sin(6*u+3*v)+.071*exp(-21*d*d));
    const y=h+.026*ripple*clamp(6*h)*(.46+wash);
    return [V(x,y,z),ripple,wash];
  }
  const beach=(u,v)=>surface(u,v)[0];
  const beachTint=(u,v)=>{
    const [p,rip,wash]=surface(u,v);
    const c=C(0xba7641).lerp(C(0xebb76a),clamp(.27+p.y*4.2+wash*.12))
      .lerp(C(0xffe0a1),clamp(.05+.78*p.y+.18*sin(u*5-2*v)+.13*wash));
    c.multiplyScalar(.535+.072*rip*(.48+wash)+.014*sin(28*u+19*v)+.012*sin(21*u-35*v));
    return [p,c,[p.x*1.3,p.z*1.3]];
  };
  const edge=[];
  grid(sand,96,74,(s,t)=>{
    const a=2*s-1,b=1-2*t;
    const sample=beachTint(a*sqrt(1-b*b*.5),b*sqrt(1-a*a*.5));
    if(s===0||s===1||t===0||t===1)edge.push(sample[0].setY(0));
    return sample;
  });
  // Close against the beach plane, even when viewed as a loose component.
  edge.sort((a,b)=>Math.atan2(a.x,a.z)-Math.atan2(b.x,b.z));
  const terrain=batches.get(sand), origin=terrain.p.length/3;
  terrain.p.push(0,0,0); terrain.c.push(...C(0x99592a)); terrain.uv.push(0,0);
  for(let j=0;j<edge.length;j++){
    terrain.p.push(...edge[j]);terrain.c.push(...C(0x99592a));terrain.uv.push(edge[j].x,edge[j].z);
    terrain.f.push(origin,origin+1+(j+1)%edge.length,origin+j+1);
  }

  function pebble(u,v,r,tint){
    const o=beach(u,v);
    const width=between(.54,.92),height=between(.42,.86),angle=tau*random();
    grid(stone,9,6,(s,t)=>{
      const a=s*tau, b=(t-.5)*PI;
      const k=r*(cos(b)+.001)*(1+.085*sin(3*a+angle)+.047*sin(5*a-3*b));
      const x=sin(a)*k,z=cos(a)*k*width;
      const p=o.clone().add(V(x*cos(angle)-z*sin(angle),r*height*(sin(b)-.12)+x*.16,x*sin(angle)+z*cos(angle)));
      p.y=Math.max(.0001,p.y);
      return [p,C(tint).lerp(C(0xe4b082),.12*(1-t)).multiplyScalar(.46+.67*t+.049*cos(a*3))];
    });
  }
  for(const [u,v,r] of [[.51,.58,.152],[-.62,.41,.139],[-.27,-.75,.13],[.79,-.29,.119],[-.177,.76,.074]]){
    const palette=[0x736361,0x907a69,0xc08c65,0x77777a,0x615655];
    pebble(u,v,r,palette[Math.floor(random()*palette.length)]);
    for(let j=0;j<5;j++){
      const a=between(-2,2),d=r*(1.2+j*.34);
      pebble(u+d*sin(a)*.47,v+d*cos(a)*.66,r*(.52-j*.082),palette[j]);
    }
  }
  function grassClump(u,v,h,count){
    for(let i=0;i<count;i++){
      const a=i*2.39996, spread=sqrt((i+.5)/count);
      const du=cos(a)*spread*h*.21,dv=sin(a)*spread*h*.23;
      const o=beach(u+du*.5,v+dv*.78);
      o.y-=.037;
      const height=h*(1.19-.62*spread)*between(.66,1.3);
      const wide=between(.026,.062)*(.56+.7*h);
      const bent=h*(.21+.59*spread)*between(.72,1.25);
      const dry=random()<.17;
      const tone=C(dry?0xc38239:0x596832).lerp(C(dry?0xe2aa5f:0xa4b04c),random());
      const tip=C(dry?0xffdb85:0xe9d467);
      const twist=between(-1.1,.7);
      grid(grass,2,5,(s,t)=>{
        const k=wide*(.99-.99*pow(t,1.66))+.0006;
        const l=(s-.5)*k, m=(s===.5?.24:0)*k;
        const dir=a+twist*t;
        const arc=bent*t*t*(1.5-.54*t);
        const p=o.clone().add(V(cos(a)*arc+t*t*h*.35+sin(dir)*l+cos(dir)*m,
          height*(t+.63*t*(1-t)-.19*spread*t*t*t)+m,
          sin(a)*arc-cos(dir)*l+sin(dir)*m));
        const c=tone.clone().lerp(tip,t*t*.78).multiplyScalar((.37+.79*t)*(s===.5?1.22:s===0?.85:1));
        return [p,c];
      });
    }
  }
  const tufts=[[-.43,-.245,.55,39],[-.56,-.105,.32,21],[-.33,-.19,.25,14],
    [.35,-.372,.36,23],[.47,-.38,.25,17],[.47,.501,.29,18],[.595,.56,.18,10],
    [-.34,.245,.231,18],[-.25,.25,.145,11],[.216,-.56,.23,15],
    [-.61,.33,.242,15],[-.72,.297,.16,9],[-.13,-.76,.215,13]];
  for(const tuft of tufts)grassClump(...tuft);
  for(const [u,v,h] of tufts){
    const {x,z}=beach(u,v);
    for(let j=0;j<origin*3;j+=3){
      const d2=(terrain.p[j]-x)**2+(terrain.p[j+2]-z)**2;
      if(d2>h*h*.45)continue;
      const factor=1-.36*exp(-13*d2/(h*h));
      for(let k=0;k<3;k++)terrain.c[j+k]*=factor;
    }
  }
  function oat(u,v,h,lean){
    const base=beach(u,v);
    const pos=t=>base.clone().add(V(lean*t*t,h*t-.014,.12*h*t));
    grid(grass,4,6,(s,t)=>{
      const r=.0065-.003*t;
      return [pos(t).add(V(sin(tau*s)*r,0,cos(tau*s)*r)),C(0x978238).lerp(C(0xffcd68),t)];
    });
    for(let j=0;j<6;j++){
      const a=j*2.4, start=pos(.78+.038*j);
      const scale=h*.032;
      grid(grass,5,3,(s,t)=>{
        const r=scale*(sin(PI*t)+.025), k=t*scale*1.13;
        return [start.clone().add(V(k*sin(a)+sin(s*tau)*r+lean*t*.145,scale*t*3.8,k*cos(a)+cos(s*tau)*r)),
          C(0xb17132).lerp(C(0xffdf81),t).multiplyScalar(1.04+sin(s*tau)*.12)];
      });
    }
  }
  for(const stem of [[-.475,-.23,.73,.153],[-.406,-.27,.81,.294],[-.369,-.192,.582,.38],
    [.348,-.362,.542,.208],[.377,-.337,.413,.242],[.505,.51,.38,.152]])oat(...stem);

  // Rounded, fluted valves resting on the lower swash line.
  function shell(u,v,r,angle){
    const o=beach(u,v);
    const dx=beach(u+.005,v).sub(beach(u-.005,v)).normalize();
    const dz=beach(u,v+.005).sub(beach(u,v-.005)).normalize();
    const up=dz.clone().cross(dx).normalize();
    const left=dx.clone().applyAxisAngle(up,angle);
    const front=left.clone().cross(up);
    grid(nacre,32,6,(s,t)=>{
      const theta=(s-.5)*2.22,rib=cos(16*PI*s);
      const k=r*(.17+.79*t+.043*t*rib);
      const p=o.clone().addScaledVector(left,k*sin(theta)).addScaledVector(front,k*cos(theta)-r*.48)
        .addScaledVector(up,r*(.13+.28*sin(PI*t)-.085*(1-cos(theta))+.039*rib));
      return [p,C(0xc7684a).lerp(C(0xffedc4),.34+.64*t).multiplyScalar(.95+.12*rib)];
    });
  }
  shell(-.445,.616,.114,.57);
  shell(.313,.739,.092,2.48);
  shell(.698,-.334,.079,-.61);

  for(const [mat,{p,c,uv,f}] of batches){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(f);
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=mat.name;
    world.add(mesh);
  }
  const bounds=new THREE.Box3().setFromObject(world);
  const center=bounds.getCenter(V());
  for(const child of world.children)child.geometry.translate(-center.x,0,-center.z);
  return world;
}
