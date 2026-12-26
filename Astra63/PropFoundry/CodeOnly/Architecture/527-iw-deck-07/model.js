import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 4 x 4 m warehouse bay, plank surface y=0. Flush edges at +/-2 on X and Z.
// Open hoist well 1.80 x 1.96 m, loading chain faces +Z. Joists extend to y=-.405.
export const view=[.49,1.08,1];

// Eight different lengths of quarter-sawn oak, with the grain deflected around knots.
function plankAtlas(random){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=1024;
  const ctx=canvas.getContext('2d');
  const tones=['#ad7847','#bc8954','#926039','#b37c47','#a7744b','#c3925c','#ab7140','#bc8a5b'];
  for(let j=0;j<8;j++){
    ctx.save();ctx.translate(0,j*128);ctx.beginPath();ctx.rect(0,0,1536,128);ctx.clip();
    ctx.fillStyle=tones[j];ctx.fillRect(0,0,1536,128);
    const kx=190+random()*1090,ky=31+random()*65;
    for(let i=0;i<160;i++){
      const y=random()*128,ph=random()*6,freq=.004+random()*.013;
      const start=-40+random()*1410,end=start+random()*950+88;
      ctx.beginPath();
      for(let x=start;x<end;x+=12){
        const dx=x-kx,dy=y-ky;
        const lift=dy*28*Math.exp(-dx*dx/14000)/(Math.abs(dy)+9)*Math.exp(-Math.abs(dy)*.022);
        ctx.lineTo(x,y+lift+Math.sin(ph+x*freq)*2+1.1*Math.cos(.029*x+ph)+random()*.85);
      }
      ctx.lineWidth=.5+random()**3*5.1;
      ctx.strokeStyle=random()<.34?'rgba(255,216,142,.21)':'rgba(82,42,16,.14)';ctx.stroke();
    }
    for(let i=0;i<6;i++){
      ctx.beginPath();ctx.ellipse(kx,ky,11+8*i,4+2.3*i,.047,0,Math.PI*2);
      ctx.strokeStyle=i%2?'rgba(246,192,106,.35)':'rgba(69,33,14,.44)';
      ctx.lineWidth=1.6;ctx.stroke();
      if(!i){ctx.fillStyle='rgba(58,33,18,.54)';ctx.fill();}
    }
    for(let i=0;i<90;i++){
      ctx.fillStyle='rgba(255,231,180,.21)';
      ctx.fillRect(random()*1536,random()*128,random()*19+.5,random()*1.9+.3);
    }
    ctx.fillStyle='rgba(53,30,14,.3)';ctx.fillRect(0,0,1536,3);ctx.fillRect(0,125,1536,3);
    ctx.fillStyle='rgba(250,208,146,.35)';ctx.fillRect(0,3,1536,2);ctx.fillRect(0,122,1536,2);
    ctx.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Oak saw marks, knots and edge wear';tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();root.name='Warehouse cargo hoist floor';
  const V=THREE.Vector3,up=new V(0,1,0),X=new V(1,0,0),Z=new V(0,0,1);
  let seed=527;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function mat(name,color,metalness=.36,roughness=.446){
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,vertexColors:true});m.name=name;return m;
  }
  const oak=mat('Seasoned oak floorboards',0xffffff,.035,.72);
  oak.map=plankAtlas(rand);if(!oak.map)oak.color.setHex(0xbd8858);
  const mill=mat('Oiled oak end grain',0x80553b,.046,.77);
  const joint=mat('Dark packed plank joints',0x483326,.05,.86);
  const iron=mat('Cast blue iron',0x384955,.53,.49);
  const metal=mat('Steel frame flanges',0x667580,.62,.409);
  const bright=mat('Worn rail edges',0xb7b3a1,.69,.33);
  const green=mat('Deep teal guard enamel',0x255052);
  const jade=mat('Chipped teal rims',0x407275);
  const red=mat('Oxide red handrail enamel',0xa84530,.29,.38);
  const cream=mat('Buff safety bands',0xf6dda3,.22,.445);
  const brass=mat('Aged brass catches',0xdba154,.697,.31);
  const tar=mat('Blackened forged fasteners',0x24313b,.59,.486);
  const parts=new Map();
  function add(g,m,x,y,z,axis=up,tint=1){
    const p=g.attributes.position,cols=[];
    for(let i=0;i<p.count;i++){
      const a=x+p.getX(i),b=y+p.getY(i),c=z+p.getZ(i);
      const k=tint*(.953+.024*Math.cos(20*a+29*b-31*c)+.021*Math.sin(77*c-51*a+43*b));
      cols.push(k,k,k*.986);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,axis));
    g.translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function bar(m,x,y,z,w,h,d,r=.005){
    add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function pin(m,x,y,z,r,h,n=12,axis=up){
    add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,axis);
  }
  function turn(m,x,y,z,profile,n=16){
    add(new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n),m,x,y,z);
  }
  function pipe(m,a,b,r,n=16){
    const v=b.clone().sub(a),p=a.clone().lerp(b,.5);
    pin(m,p.x,p.y,p.z,r,v.length(),n,v.normalize());
  }
  // End timbers and riveted steel trimmers transfer the interrupted joist loads.
  function beam(alongX,cross,lo,hi,depth=.306,width=.169){
    const length=hi-lo,mid=(lo+hi)/2;
    function section(m,y,h,w,r){
      if(alongX)bar(m,mid,y,cross,length,h,w,r);
      else bar(m,cross,y,mid,w,h,length,r);
    }
    section(iron,-.099-depth*.5,depth-.047,.055,0);
    for(const y of [-.116,-.099-depth+.017])section(metal,y,.034,width,.006);
    section(mill,-.16,.091,width*.7,0);
  }
  for(const s of [-1,1]){
    beam(false,s*1.91,-2,2);
    beam(false,s*.988,-2,2);
    beam(true,s*1.907,-1.823,1.823,.243);
    beam(true,s*1.067,-.902,.902);
    for(const z of [-1.067,0,1.067]){
      beam(true,z,s<0?-1.824:1.074,s<0?-1.074:1.824,.245,.144);
    }
    for(const f of [-1,1]){
      bar(iron,s*.987,-.247,f*1.067,.178,.25,.159,.008);
      bar(red,s*.893,-.248,f*1.067,.027,.23,.161,.007);
      for(const y of [-.177,-.317])pin(bright,s*.87,y,f*1.067,.024,.026,6,X);
    }
  }
  function plank(lo,hi,z){
    const l=hi-lo-.007,d=.191,h=.095,c=(lo+hi)/2,texSlot=Math.floor(rand()*8);
    const g=new RoundedBoxGeometry(l,h,d,1,.0055);
    const {position:p,normal:n,uv}=g.attributes;
    const fraction=l/3.25,shift=.01+rand()*(.98-fraction);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),zz=p.getZ(i),side=Math.abs(n.getZ(i))>.74,end=Math.abs(n.getX(i))>.74;
      const u=end?(zz/d+.5)*.092:shift+fraction*(x/l+.5);
      const v=(side||end) ? .16+.68*(y/h+.5) : zz/d+.5;
      uv.setXY(i,u,(texSlot+.014+.972*v)/8);
    }
    add(g,oak,c,-h/2,z,up,.842+rand()*.156);
    for(const x of [lo+.056,hi-.056]){
      for(const f of [-1,1])pin(tar,x,.0003,z+f*.052,.0107,.0025,6);
    }
  }
  // The seams are staggered over the doubled trimmers.
  for(let i=0;i<20;i++){
    const z=-1.9+.2*i;
    if(Math.abs(z)>1.19){
      const join=i%2?.986:-.986;
      plank(-2,join,z);plank(join,2,z);
    }else{
      plank(-2,-1.11,z);plank(1.11,2,z);
    }
  }
  for(const s of [-1,1]){
    bar(joint,s*1.554,-.094,0,.892,.01,4,0);
    bar(joint,0,-.094,s*1.6,2.219,.01,.8,0);
    // Steel coaming sits level with the boards, with sacrificial rub strips in the throat.
    bar(green,s*1.005,-.047,0,.21,.094,2.40,.009);
    bar(green,0,-.047,s*1.09,1.80,.094,.22,.009);
    bar(iron,s*.915,-.151,0,.037,.289,1.96,.007);
    bar(iron,0,-.151,s*.997,1.802,.289,.037,.007);
    bar(bright,s*.919,-.012,0,.038,.038,2.36,.008);
    bar(bright,0,-.012,s*.998,1.807,.038,.038,.008);
    bar(jade,s*1.091,-.008,0,.019,.022,2.373,.003);
    bar(jade,0,-.008,s*1.178,1.772,.022,.019,.003);
    for(let j=-3;j<=3;j++){
      const z=j*.269;
      pin(iron,s*1.019,.004,z,.031,.009,10);
      pin(bright,s*1.019,.013,z,.024,.016,6);
      if(j!==0){
        const x=j*.244;
        pin(iron,x,.004,s*1.116,.027,.009,10);
        pin(bright,x,.013,s*1.116,.019,.016,6);
      }
    }
    for(let j=-2;j<=2;j++){
      pin(metal,s*.888,-.175,j*.379,.027,.023,8,X);
      pin(metal,j*.369,-.175,s*.968,.027,.023,8,Z);
    }
    for(const f of [-1,1]){
      const x=s*1.016,z=f*1.089;
      bar(iron,x,.019,z,.182,.038,.194,.014);
      for(const i of [-1,1]){
        for(const t of [-1,1])pin(brass,x+.065*i,.048,z+.069*t,.014,.022,6);
      }
      turn(green,x,0,z,[[.031,.081],[.066,.081],[.088,.063],[.14,.056],
        [.198,.039],[.824,.039],[.858,.053],[.91,.053],[.924,.041],[.924,0]]);
      for(const y of [.10,.444,.865])pin(jade,x,y,z,.055,.042,16);
      pin(brass,x,.145,z,.055,.026,16);
      pin(cream,x,.762,z,.041,.078,14);
      turn(brass,x,0,z,[[.911,.052],[.927,.054],[.955,.041],[.966,.019],[.968,0]],16);
    }
  }
  // Three fixed sides with forged mid-rails and painted, sleeve-jointed handrails.
  function span(x,z,x2,z2){
    const a=new V(x,.885,z),b=new V(x2,.885,z2),v=b.clone().sub(a).normalize();
    pipe(red,a,b,.036);
    pipe(green,new V(x,.448,z),new V(x2,.448,z2),.024,12);
    for(const [p,d] of [[a,1],[b,-1]]){
      const sleeve=(m,t,l,r,h)=>{const c=p.clone().addScaledVector(v,d*t);pin(m,c.x,h,c.z,r,l,12,v);};
      sleeve(iron,.067,.102,.048,.885);
      sleeve(brass,.127,.022,.044,.885);
      sleeve(cream,.194,.103,.037,.885);
      sleeve(jade,.066,.098,.034,.448);
    }
  }
  for(const s of [-1,1])span(s*1.016,-1.089,s*1.016,1.089);
  span(-1.016,-1.089,1.016,-1.089);
  // Detachable forged loading chain. Each link follows the tangent to the hanging run.
  for(const s of [-1,1]){
    pin(brass,s*1.016,.85,1.13,.031,.105,12,Z);
    add(new THREE.TorusGeometry(.049,.015,6,16),brass,s*.986,.83,1.177);
  }
  for(let i=0;i<23;i++){
    const t=(i-11)/11,x=t*.923,y=.552+.265*t*t;
    const link=new THREE.TorusGeometry(.043,.011,6,14);
    link.scale(1.55,.825,1);
    link.rotateX(i%2?.97:-.59);
    link.rotateZ(Math.atan(.53*t/.923));
    add(link,i%2?iron:metal,x,y,1.177);
  }
  // Brass keep on the loading edge for seating the short chain when unhooked.
  bar(iron,0,.009,1.109,.241,.018,.109,.006);
  for(const x of [-.093,.093])pin(brass,x,.024,1.109,.016,.016,6);
  add(new THREE.TorusGeometry(.046,.012,6,16,Math.PI),brass,0,.013,1.109);
  for(const [m,gs] of parts){
    const model=new THREE.Mesh(mergeGeometries(gs,false),m);
    model.name=m.name;root.add(model);
  }
  return root;
}
