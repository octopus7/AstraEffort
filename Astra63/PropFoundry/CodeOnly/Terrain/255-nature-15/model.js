import * as THREE from 'three';

export const view=[.36,1.38,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='River-washed shingle';
  const {cos,sin,PI,abs,pow,sqrt}=Math;
  const tau=PI*2;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const v=(...xyz)=>new THREE.Vector3(...xyz);
  let seed=332351;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

  // The bands cut through the stones in three dimensions. Sample them on a
  // sphere here so that they join continuously around both sides of each pebble.
  const stones=[
    // ground colour, mineral inclusion, contrast, band family
    [0x40596b,0xe9e1ce,.91,1],
    [0xa05d3d,0xe4aa70,.69,2],
    [0xcbbc9f,0x90715b,.36,3],
    [0x44625e,0xcbd4ae,.2,0],
    [0x888175,0xe1cfb5,.74,4],
    [0x525869,0x958d76,.39,0],
    [0x935b40,0xe9d6a3,.62,4],
    [0x806858,0xa48667,.26,0],
    [0x64777c,0xe9d7b7,.81,2],
    [0xc99559,0xa96337,.61,3],
    [0x736768,0xb28b80,.32,0],
    [0x838675,0xd1cbaa,.64,4],
    [0x3e5056,0xb9a79d,.22,0],
    [0xa99079,0xd6ad79,.43,0],
    [0x51675e,0x9fbc9c,.52,3],
    [0x918b7e,0xb2c2c3,.14,0]
  ];
  const size=256, pad=3;
  const textureAvailable=typeof document!=='undefined';
  function mineralAtlas(){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size*4;
    const ctx=canvas.getContext('2d');
    const pixels=ctx.createImageData(canvas.width,canvas.height);
    const rgb=hex=>[hex>>16,(hex>>8)&255,hex&255];
    let grit=282946;
    const flake=()=>((grit=Math.imul(grit,1664525)+1013904223>>>0)/4294967296);
    for(let id=0;id<stones.length;id++){
      const [stone,quartz,strength,kind]=stones[id];
      const base=rgb(stone),accent=rgb(quartz);
      for(let j=0;j<size;j++){
        const lat=PI*(.5-(j-pad)/(size-2*pad));
        const y=sin(lat),r=cos(lat);
        for(let i=0;i<size;i++){
          const lon=tau*(i-pad)/(size-2*pad);
          const x=r*cos(lon),z=r*sin(lon);
          const swish=sin(7*z+4*x+2*y+id)+.39*sin(11*x-8*y+15*z)+.16*cos(31*x-17*z+26*y);
          const billow=sin(4.5*x-2*y+2.3*z+id)+.58*cos(7*y+3*x-5*z)+.3*swish;
          const k=cos(id*1.53+.28)*x+sin(id*1.53+.28)*z+y*.29+.06*swish+.007*sin(61*y+21*z);
          const ribbon=(u,w)=>clamp(1.12+(w-abs(u))/.021);
          let vein=0;
          if(kind===1)vein=Math.max(ribbon(k+.11,.048+.013*billow),.82*ribbon(k+.266,.012),.48*ribbon(k-.52-.16*z,.007));
          if(kind===2)vein=Math.max(.64*ribbon(k-.13,.022),ribbon(k-.32+.06*y,.052),.78*ribbon(k-.46,.013));
          if(kind===3)vein=.13+pow(.5+.5*cos(k*16+.4*billow),5)*.7;
          if(kind===4)vein=ribbon(k+.64,.03+.017*swish);
          const mix=clamp(strength*vein+.064*billow);
          const grit=flake();
          const shade=(flake()-.5)*11+billow*6+swish*2+(grit>.986 ? 40 : grit<.019 ? -23:0);
          const offset=((Math.floor(id/4)*size+j)*size*4+id%4*size+i)*4;
          for(let channel=0;channel<3;channel++)
            pixels.data[offset+channel]=base[channel]*(1-mix)+accent[channel]*mix+shade;
          pixels.data[offset+3]=255;
        }
      }
    }
    ctx.putImageData(pixels,0,0);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.name='Alluvial quartz and jasper';
    return map;
  }

  // A broad gravel bar with a loose, tapering wake. Measurements below
  // are in centimetres and converted to metres after shaping each stone.
  const pieces=[];
  function pebble(x,z,a,b,h,degrees,id){
    const angle=degrees*PI/180;
    pieces.push({x,z,a,b,h,c:cos(angle),s:sin(angle),id});
  }
  pebble(-4,-3,16.4,11.2,7.35,-19,0);
  pebble(-29,-12,12.7,8.0,5.75,26,1);
  pebble(20,-17,12.3,9.1,6.1,-35,3);
  pebble(27,6,14.4,9.2,5.25,14,2);
  pebble(-25,12,11.5,9.5,5.25,-34,11);
  pebble(1,18,11.7,7.6,4.55,31,6);
  pebble(-44,4,10.9,6.7,4.6,-67,5);
  pebble(-7,-24,10.4,6.3,4.5,8,4);
  pebble(43,-9,9.0,6.1,4.97,-22,8);
  pebble(34,23,7.1,5.1,3.4,-24,12);
  pebble(-41,22,7.2,4.7,3.8,3,9);

  // Reject overlaps along the separating axes of the two horizontal ellipses.
  function separate(x,z,a,b,angle){
    return pieces.every(p=>{
      const dx=x-p.x,dz=z-p.z;
      if(dx*dx+dz*dz>(a+p.a+1)**2)return true;
      for(let j=0;j<16;j++){
        const t=PI*j/16,u=cos(t),w=sin(t);
        const reach=sqrt((a*cos(t-angle))**2+(b*sin(t-angle))**2)
          +sqrt((p.a*(u*p.c+w*p.s))**2+(p.b*(w*p.c-u*p.s))**2);
        if(abs(dx*u+dz*w)>reach*1.012+.12)return true;
      }
      return false;
    });
  }
  for(const [count,rad] of [[11,6.9],[19,4.15],[37,2.32],[25,1.26]]){
    for(let i=0;i<count;i++){
      const a=rad*(1.07-.35*random()),b=a*(.56+.35*random());
      const h=b*(.44+.49*random()),deg=random()*180;
      for(let j=0;j<140;j++){
        const t=tau*random(),s=sqrt(random())*(1+.099*sin(5*t+2)+.1*sin(3*t-1));
        const x=s*57*cos(t), z=s*34*sin(t)+2*sin(x*.06);
        if(!separate(x,z,a,b,deg*PI/180))continue;
        pebble(x,z,a,b,h,deg,Math.floor(3+random()*13));
        break;
      }
    }
  }

  const pos=[],norm=[],uv=[],tint=[],index=[];
  for(const {x,z,a,b,h,c,s,id} of pieces){
    const count=a>11?32:a>7?26:a>4.5?19:a>2.4?14:10;
    const steps=Math.round(count*.59);
    const start=pos.length/3;
    const p=2.12+1.15*random(),phase=tau*random();
    const lean=(random()-.5)*.39,tilt=(random()-.5)*.36;
    // Round off a superellipsoid, then give the two shoulders unequal wear.
    function surface(t,f){
      const u=cos(f)*cos(t),v=sin(f),w=cos(f)*sin(t);
      const d=pow(pow(abs(u),p)+pow(abs(w),p)+pow(abs(v),p),-1/p);
      const r=d*(.973+.029*sin(4*u-2*v+phase)*cos(5*w+v)+.017*sin(6*w-3*u+phase));
      const X=a*(u*r+.068*w*v-.041*w*w),Z=b*(w*r*(1-.125*u)+.09*u*u);
      const Y=h*(v*r*(1+.14*w-.069*u)+lean*w+tilt*u);
      return new THREE.Vector3(x+X*c-Z*s,Y,z+X*s+Z*c);
    }
    const base=new THREE.Color(textureAvailable?0xffffff:stones[id][0]);
    const value=.64+.14*random();
    let low=Infinity;
    for(let j=0;j<=steps;j++){
      const f=PI*(j/steps-.5);
      for(let i=0;i<=count;i++){
        const t=tau*i/count;
        const point=surface(t,f);
        const lat=Math.max(-1.56,Math.min(1.56,f));
        const dF=surface(t,lat+.004).sub(surface(t,lat-.004));
        const dT=surface(t+.004,lat).sub(surface(t-.004,lat));
        const n=dF.cross(dT).normalize();
        pos.push(...point.toArray());
        norm.push(...n.toArray());
        low=Math.min(low,point.y);
        const moist=clamp((point.y/h+.63)*1.15);
        const tone=base.clone().multiplyScalar(value*(.38+.62*moist));
        tint.push(...tone.toArray());
        const u=(pad+(size-2*pad)*i/count)/size;
        const v=(pad+(size-2*pad)*j/steps)/size;
        uv.push((id%4+u)/4,1-(Math.floor(id/4)+1-v)/4);
        if(i<count&&j<steps){
          const a0=start+j*(count+1)+i,b0=a0+count+1;
          if(j>0)index.push(a0,b0,a0+1);
          if(j<steps-1)index.push(a0+1,b0,b0+1);
        }
      }
    }
    for(let i=start*3;i<pos.length;i+=3){
      pos[i]*=.01;
      pos[i+1]=Math.max(0,pos[i+1]-low-h*.045)*.01;
      pos[i+2]*=.01;
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setIndex(index);
  for(const [name,array,width] of [['position',pos,3],['normal',norm,3],['color',tint,3],['uv',uv,2]])
    geo.setAttribute(name,new THREE.Float32BufferAttribute(array,width));
  geo.computeBoundingBox();
  const center=geo.boundingBox.getCenter(v());
  geo.translate(-center.x,0,-center.z);
  const material=new THREE.MeshStandardMaterial({
    name:'River polished basalt, jasper and quartzite',
    map:textureAvailable?mineralAtlas():null,
    vertexColors:true,roughness:.59
  });
  const stonesMesh=new THREE.Mesh(geo,material);
  stonesMesh.name='Rounded gravel';
  group.add(stonesMesh);
  return group;
}
