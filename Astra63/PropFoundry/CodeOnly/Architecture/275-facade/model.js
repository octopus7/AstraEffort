import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

// 돌창틀. Fixed stone surround for a round-headed window. Align the sill
// underside at the required opening height. The clear reveal is 1.18 m wide,
// from Y=.214 to the spring line at 1.39 m, then a .59 m radius semicircle.
// The rear rebate faces -Z. The sill projects foremost, towards +Z.
export const view = [.43,.29,1];
const PI = Math.PI, {cos,sin,abs,pow,floor} = Math;
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const blend = (a,b,t)=>a+(b-a)*t;
const frac = x=>x-floor(x);
const hash = (i,j=0)=>frac(sin(i*49.189+j*81.142+13.95)*7189.798);
const ease = t=>t*t*(3-2*t);

// Broad mottling and smaller dragged mineral flecks, periodic in both axes.
function stoneSurface() {
  function noise(x,y,n) {
    x = frac(x)*n;
    y = frac(y)*n;
    const i=floor(x), j=floor(y), a=ease(x-i), b=ease(y-j);
    const u=(i+1)%n, v=(j+1)%n;
    return blend(blend(hash(i,j),hash(u,j),a),blend(hash(i,v),hash(u,v),a),b);
  }
  const size=256, pixels=new Uint8Array(size*size*4);
  for (let j=0;j<size;++j) for (let i=0;i<size;++i) {
    const u=i/size, v=j/size;
    const a=noise(u,v,4), b=noise(u,v,11), c=noise(u-.05*b,v,29);
    const d=noise(u,v,73), e=noise(u+.4*v-.055*c,v,129);
    const pits=Math.max(0,d+e-1.22)*.45;
    const worn=pow(abs(2*c-1),3)*.063;
    const f=.68+.132*a+.097*b+.048*c+.065*e-pits+worn;
    const k=(j*size+i)*4;
    pixels[k]=Math.min(255,255*(f+.017*c));
    pixels[k+1]=Math.min(255,255*(f+.008*a));
    pixels[k+2]=Math.min(255,255*(f-.018*c));
    pixels[k+3]=255;
  }
  const t=new THREE.DataTexture(pixels,size,size);
  t.name='Clouded limestone wash';
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.needsUpdate=true;
  return t;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='돌창틀';
  const position=[], tint=[], uv=[], indices=[];
  let count=0;
  const ashlar=[0xb0a38d,0xb9ae99,0xaba396,0xc5b8a2,0xb1a792,0xbab29f,
    0xc4b79b,0xb6ad9f,0xa39f91,0xaaa18d,0xc6b99f];
  function put(p,c,u,v) {
    const id=position.length/3;
    position.push(p.x,p.y,p.z);
    uv.push(u,v);
    tint.push(c.r,c.g,c.b);
    return id;
  }
  // Sweep a closed mason's template along an axis or a circular arc. A return
  // at either end rounds every joint. Twist and dressing vary between stones.
  function cut(profile,path,length,steps,color,options={}) {
    const {bevel=.009,weather=.0036,mortar=false}=options;
    const id=++count;
    const c=new THREE.Color(color).multiplyScalar(.78);
    const width=profile.map(a=>a[0]), depths=profile.map(a=>a[1]);
    const lo=Math.min(...width), hi=Math.max(...width);
    const back=Math.min(...depths), front=Math.max(...depths);
    const sx=bevel/(hi-lo), sz=bevel/(front-back), edge=bevel/length;
    const sets=[];
    if (bevel>0) sets.push([0,.94,.41],[edge*.29,.32,.79]);
    for (let j=0;j<=steps;++j) sets.push([blend(edge,1-edge,j/steps),0,1]);
    if (bevel>0) sets.push([1-edge*.29,.32,.79],[1,.94,.41]);
    const base=position.length/3;
    const n=profile.length, pitch=(hash(id,17)-.5)*.032;
    const u0=hash(id,57),v0=hash(id,13);
    const rings=[];
    for (let j=0;j<sets.length;++j) {
      const [t,q,shade]=sets[j], ring=[];
      let s=0;
      for (let i=0;i<=n;++i) {
        const [w,d,tone=1,chip=0]=profile[i%n];
        const wa=(w-lo)/(hi-lo), da=(d-back)/(front-back);
        if (i) s+=Math.hypot(w-profile[i-1][0],d-profile[i-1][1]);
        const dent=pow(hash(id,i%n+7*j),5);
        const shake=weather*(.45*sin(t*11+id)+.28*sin(id*11+t*28));
        const wear=weather*(.59*dent+chip*dent*2.28);
        const r=lo===0 && w===0 ? (lo+hi)*q*sx :
          w+(lo+hi-2*w)*q*sx+shake-(wa-.5)*wear;
        const z=d+(back+front-2*d)*sz+da*(shake+(w-(lo+hi)*.5)*pitch-wear);
        const pt=path(r,z,t);
        const end=pow(abs(2*t-1),4);
        const brightness=tone*shade*(1-.13*dent+.038*sin(t*8+wa+id)-.18*end);
        const col=c.clone().multiplyScalar(brightness);
        if (!mortar) {
          const damp=pow(Math.max(0,1-pt.y/.72),1.28);
          const water=.32+.15*sin(11*pt.x+3*pt.y)+.09*cos(35*pt.x+11*pt.y);
          col.lerp(new THREE.Color(0x64623f),damp*water*shade);
          const oxides=(.21+.16*sin(12*pt.x+8*pt.y))*(.42+.52*sin(13*pt.y+id));
          col.lerp(new THREE.Color(0x6d573c),Math.max(0,oxides)*(.28+.7*end));
        }
        put(pt,col,u0+s*1.56,v0+length*t*1.56);
        if (i<n) ring.push(new THREE.Vector2(r,z));
        if (i && j) {
          const d0=base+j*(n+1)+i,a=d0-n-2;
          indices.push(a,a+1,d0-1,d0-1,a+1,d0);
        }
      }
      if (j===0 || j===sets.length-1) rings.push(ring);
    }
    for (const side of [0,1]) {
      const faces=THREE.ShapeUtils.triangulateShape(rings[side],[]);
      const off=position.length/3;
      for (const {x,y} of rings[side]) {
        put(path(x,y,side),c.clone().multiplyScalar(.75),u0+x*1.56,v0+y*1.56);
      }
      for (const [a,b,d] of faces) {
        if (side) indices.push(off+a,off+d,off+b);
        else indices.push(off+a,off+b,off+d);
      }
    }
  }
  const beam=(x0,x1)=>(y,z,t)=>V(blend(x1,x0,t),y,z);
  const leg=(side,y0,y1)=>(x,z,t)=>V(side*x,side>0?blend(y0,y1,t):blend(y1,y0,t),z);
  const spring=1.39, arc=(a,b)=>(r,z,t)=>{
    const angle=blend(a,b,t);
    return V(r*cos(angle),spring+r*sin(angle),z);
  };
  // Inner rebate, half-round, recessed quirk, broad dressed face, outer arris.
  const jamb=[
    [.592,-.115,.63],[.592,-.021,.69],[.599,-.013,.75],[.621,-.013,.65],
    [.622,.065,.63],[.600,.085,.83],[.594,.098,.99],[.594,.111,1.08],
    [.601,.126,1.23],[.616,.133,1.26],[.629,.130,1.11],[.640,.118,.86],
    [.646,.102,.36],[.654,.101,.34],[.666,.118,.76],[.692,.147,1.25,1],
    [.703,.152,1.13],[.737,.152,1.03],[.784,.152,1.02],[.820,.152,1.04,1],
    [.836,.143,.94,1],[.843,.128,.82],[.843,.041,.79],[.843,-.157,.72],
    [.835,-.167,.75],[.645,-.167,.90],[.631,-.163,.81],[.595,-.129,.91]
  ];
  const mortar=[[.624,-.125],[.624,.091],[.683,.091],[.713,.128],
    [.828,.128],[.828,-.148],[.653,-.148]];
  const bed={bevel:0,weather:0,mortar:true};
  const silt=0x615a4e;
  const sill=[
    [0,-.173,.61],[0,.136,.72],[.009,.154,.82],[.038,.161,.84],
    [.048,.174,.84],[.059,.174,.68],[.067,.161,.58],[.078,.158,.76],
    [.104,.182,.85],[.126,.227,.91],[.139,.247,1.11,1],[.158,.253,1.18,1],
    [.179,.252,1.07],[.19,.242,1.2],[.198,.223,1.22],
    [.214,.095,1.13],[.214,-.168,.89],[.205,-.178,.79],[.012,-.178,.74]
  ];
  cut(sill,beam(-.951,.951),1.902,16,0xbfb6a4,{bevel:.012,weather:.0018});

  function pad(x,low,high,w,base) {
    const p=[[0,-.17,.75],[0,.16,.76],[.10,.181,1.08],[.32,.182,1.02],
      [.39,.169,.83],[.43,.154,.63],[.56,.154,.74],[.7,.175,.9],
      [.78,.187,1.08],[.93,.187,1.15],[1,.177,1.24],[1,-.16,.97],[.94,-.171,.81]];
    cut(p.map(([f,z,c])=>[blend(low,high,f),z,c]),beam(x-w,x+w),2*w,4,base,{bevel:.006,weather:.0015});
  }
  for (const s of [-1,1]) {
    cut(mortar,leg(s,.208,spring),spring-.208,2,silt,bed);
    pad(s*.716,.211,.347,.157,0xb2a994);
    const heights=s<0?[.347,.648,.941,1.273]:[.347,.691,.984,1.273];
    for (let i=0;i<3;++i) {
      const low=heights[i]+.0024, high=heights[i+1]-.0024;
      cut(jamb,leg(s,low,high),high-low,5,ashlar[(s<0?2:6)+i]);
    }
    pad(s*.716,1.273,1.391,.16,0xc4b8a1);
  }
  cut(mortar,arc(0,PI),PI*.72,40,silt,bed);
  const order=[2,5,0,7,3,10,6,5,2,4,1];
  for (let i=0;i<11;++i) {
    const a=i*PI/11+.0032, b=(i+1)*PI/11-.0032;
    const archStone=i!==5?jamb:jamb.map(([r,z,c,w])=>[
      .72+1.24*(r-.72),z+Math.max(0,z)*.28,c,w]);
    cut(archStone,arc(a,b),(b-a)*.72,5,ashlar[order[i]]);
  }

  // Stone fanlight and a matching mullion. Glass and shutters can be fitted
  // independently at the rebate so the aperture stays usable in open builds.
  const bar=[[-.057,-.10,.73],[-.057,.011,.7],[-.049,.036,.84],[-.034,.056,.99],
    [-.025,.055,.56],[-.022,.071,.92],[-.014,.080,1.16],[0,.084,1.22],
    [.014,.08,1.18],[.022,.071,.94],[.025,.055,.56],[.034,.056,.92],
    [.049,.036,.84],[.057,.011,.78],[.057,-.1,.7],
    [.042,-.122,.85],[-.042,-.122,.88]];
  const small={bevel:.004,weather:.0013};
  cut(bar,leg(1,.212,1.341),1.129,10,0xbfb49e,small);
  cut(bar,(y,z,t)=>beam(-.624,.624)(spring+y,z+.009,t),1.248,10,0xb9af99,small);
  for (const s of [-1,1]) {
    const slope=.618*s, rise=Math.sqrt(1-slope*slope);
    cut(bar.map(([r,z,c])=>[r*.80,z-.012,c]),(r,z,t)=>
      V(slope*t*.616+rise*r,spring+rise*t*.616-slope*r,z),.616,
      6,0xb7ab96,small);
  }
  function knuckle(y,w,h) {
    const shape=[[-1,-.128,.73],[-1,.077,.85],[-.84,.103,1.12],
      [-.64,.112,1.10],[.64,.112,1.05],[.87,.104,1.14],[1,.079,.94],
      [1,-.12,.79],[.8,-.137,.80],[-.8,-.137,.83]];
    cut(shape.map(([r,z,c])=>[r*w,z,c]),leg(1,y,y+h),h,3,0xb3a995,small);
  }
  knuckle(.212,.080,.111);
  knuckle(spring-.097,.09,.187);
  function collar(y,w) {
    const lip=[[-.020,-.127,.76],[-.020,.098,.68],[-.014,.113,.90],[-.010,.123,1.10],
      [.002,.128,1.16],[.012,.125,1.06],[.019,.109,.93],[.019,-.13,.78],[.01,-.14,.74]];
    cut(lip.map(([h,z,c])=>[h+y,z,c]),beam(-w,w),2*w,3,0xc1b49c,{bevel:.004,weather:.0007});
  }
  collar(.31,.089);
  collar(spring-.076,.099);
  collar(spring+.076,.099);

  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
  g.setIndex(indices);
  const geometry=toCreasedNormals(g,.76);
  const material=new THREE.MeshStandardMaterial({name:'Dressed warm limestone and lime mortar',
    roughness:.83,vertexColors:true,map:stoneSurface()});
  const windowFrame=new THREE.Mesh(geometry,material);
  windowFrame.name='Rebated stone jambs, mullion and fanlight';
  root.add(windowFrame);
  return root;
}
