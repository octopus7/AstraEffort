import * as THREE from 'three';

// A 4 m canal span, cut at x = +/-2. Road y = 2, z = +/-1.5.
// The two half-metre footways meet the ramp at y = 2.08.
export const view=[.42,.345,1];

export function createProp() {
  const model = new THREE.Group();
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  let seed = 931871;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Tileable mineral mottling, in stone space. Separate seed from the block layout.
  function mineral() {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d'), im = ctx.createImageData(256,256);
    let n = 931871;
    for (let y=0; y<256; ++y) for (let x=0; x<256; ++x) {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      const a=x*pi/128, b=y*pi/128, t=n/4294967296;
      const cloud = 4*sin(3*a+sin(6*b)+2*b) + 4*sin(8*b+3*cos(4*a))+3*cos(13*a+7*b+sin(9*b));
      const v = 235+cloud+22*(t-.5)-(t<.04?26:0), i=(y*256+x)*4;
      im.data[i]=v; im.data[i+1]=v; im.data[i+2]=v-.15*cloud; im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);
    const map = new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }
  const grain = mineral(), batches = [];
  function finish(name,roughness,metalness=0,map=grain) {
    const m = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,map});
    const part = {m,p:[],uv:[],c:[]};
    batches.push(part);
    return part;
  }
  function tint(hex,lum=1) {
    return new THREE.Color(hex).multiplyScalar(lum);
  }
  const choose = (colors,variation=.12) => tint(colors[Math.floor(rand()*colors.length)],1+(rand()-.5)*variation);
  const front=(x,y,z)=>[x,y,z], up=(x,y,z)=>[x,z,-y], along=(x,y,z)=>[z,x,y];
  function face(m,c,p,scale=1) {
    const a=p[0], b=p[1], d=p[2];
    const i=b[0]-a[0], j=b[1]-a[1], k=b[2]-a[2], l=d[0]-a[0], n=d[1]-a[1], o=d[2]-a[2];
    const nx=Math.abs(j*o-k*n), ny=Math.abs(k*l-i*o), nz=Math.abs(i*n-j*l);
    const u=nx>ny && nx>nz?2:0, v=ny>=nx && ny>nz?2:1;
    function put(q) {
      m.p.push(...q);
      m.uv.push(q[u]*.81,q[v]*.81);
      m.c.push(c.r*scale,c.g*scale,c.b*scale);
    }
    for(let r=2;r<p.length;++r) {
      put(a); put(p[r-1]); put(p[r]);
    }
  }
  function join(m,c,a,b,lum=1) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      face(m,c,[a[i],a[j],b[j],b[i]],lum);
    }
  }
  // Offset the cap along the two meeting edge normals to preserve bevel width.
  function solid(m,c,points,z0,z1,bevel=0,frame=front) {
    const len=points.length;
    if (points.reduce((a,[x,y],i)=>a+x*points[(i+1)%len][1]-y*points[(i+1)%len][0],0)<0)
      points=points.slice().reverse();
    const ring = (z,inset)=>points.map(([x,y],i)=>{
      if(!inset) return frame(x,y,z);
      const [u,v]=points[(i+len-1)%len], [s,t]=points[(i+1)%len];
      const l=Math.hypot(x-u,y-v), r=Math.hypot(s-x,t-y);
      const a=(v-y)/l, b=(x-u)/l, d=(y-t)/r, e=(s-x)/r;
      const shift=inset/Math.max(.32,1+a*d+b*e);
      return frame(x+(a+d)*shift,y+(b+e)*shift,z);
    });
    const a=ring(z0,bevel), b=ring(z1,bevel);
    face(m,c,a.slice().reverse()); face(m,c,b);
    if(bevel>0) {
      const low=ring(z0+bevel,0), high=ring(z1-bevel,0);
      join(m,c,a,low,1.06); join(m,c,low,high); join(m,c,high,b,1.06);
    } else join(m,c,a,b);
  }
  function rect(x,y,w,h) {
    return [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
  }
  function block(m,c,x,y,z,w,h,d,b=0) {
    solid(m,c,rect(x,y,w,h),z-d/2,z+d/2,b);
  }
  function tile(m,c,x,y,z,w,h,d,b=0) {
    solid(m,c,rect(x,-z,w,d),y-h/2,y+h/2,b,up);
  }
  function round(m,c,x,y,r,lo,hi,sides=12,b=0,frame=front) {
    const pts=Array.from({length:sides},(_,i)=>{
      const a=2*pi*(i+.5)/sides;
      return [x+r*cos(a),y+r*sin(a)];
    });
    solid(m,c,pts,lo,hi,b,frame);
  }
  function assemble() {
    for(const {m,p,c,uv} of batches) if(p.length) {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      model.add(mesh);
    }
    return model;
  }

  model.name='Canal bridge • dressed stone and iron';
  const bed=finish('Damp granite footings',.94), ashlar=finish('Honey limestone and lime joints',.91);
  const trim=finish('Honed Portland stone',.77), road=finish('Wheel-polished granite setts',.79);
  const enamel=finish('Marine green cast iron',.47,.39,null), bronze=finish('Patinated gunmetal brass',.4,.7,null);
  const foundation=['#65726d','#6e706f','#697878','#687277'];
  const blocks=['#b59673','#b5a385','#b29b7a','#c2a581','#b7a186','#a89377'];
  const vault=['#af9b83','#b8a389','#b8a48d','#b99f80','#c5ab8a'];
  const coping=['#ceb58e','#dcc098','#d5ba91','#d0bd9c'];
  const pavers=['#888a87','#858889','#94948f','#727e80','#88847f','#8a8c8c'];
  const lime=tint('#847a6a'), wet=tint('#575f5b'), cream=tint('#e0c9a1'), buff=tint('#c6aa83');
  const iron=tint('#234d4d'), green=tint('#33716c'), gilt=tint('#d69948'), shadow=tint('#626863');

  // Axial beds run right through the barrel. The front and back rings
  // are cut independently, so their intrados stones project past the vault.
  const span=1.305, rise=1.075, spring=.36, count=17;
  const arch=(t,h=0)=>[(span+h)*cos(t),spring+(rise+h)*sin(t)];
  const wedge=(a,b,r,s)=>[arch(a,r),arch(a,s),arch(b,s),arch(b,r)];
  for(let i=0;i<count;i++) {
    const a=pi*i/count, b=pi*(i+1)/count;
    const [x0,y0]=arch(a,.032),[x1,y1]=arch(b,.032);
    solid(ashlar,lime,[[x0,y0],[x1,y1],[x1,1.8],[x0,1.8]],-1.951,1.951);
    const joints=i%2?7:6;
    for(let j=0;j<joints;j++) {
      const z=-1.75+j*3.5/joints;
      solid(bed,choose(vault),wedge(a+.001,b-.001,0,.175),z,z+3.5/joints,.009);
    }
    for(const side of [-1,1]) {
      const key=i===8, z=key?2.09:2.034+rand()*.013;
      const s0=key?-.059:-.016, s1=key?.36:.283;
      solid(trim,key?cream:choose(coping),wedge(a+.0013,b-.0013,s0,s1),
            side===1?1.74:-z,side===1?z:-1.74,.014);
    }
  }
  // Two return walls and the springers on broad, water-darkened plinths.
  for(const sign of [-1,1]) {
    const wall=(w)=>sign*(2-w/2);
    block(bed,wet,wall(.695),.178,0,.681,.345,3.99);
    block(ashlar,lime,wall(.675),1.064,0,.661,1.42,3.915);
    for(const [start,w,h,d,k] of [[0,.785,.152,4.25,6],[.152,.738,.131,4.18,7],[.283,.765,.077,4.23,6]]) {
      for(let j=0;j<k;j++)
        tile(bed,choose(foundation).multiplyScalar(start===0?.76:1),wall(w),start+h/2,-d/2+d*(j+.5)/k,w,h,d/k-.003,.013);
    }
    for(let row=0;row<6;row++) {
      const y0=spring+.235*row, y1=y0+.235;
      const edge=y=>1.45*Math.sqrt(Math.max(0,1-((y-spring)/1.225)**2));
      const xi=edge(y0), xj=edge(y1), joint=row%2?1.72:1.855;
      // The visible stones are cut to the extrados of the arch ring.
      for(const side of [-1,1]) {
        let end=joint;
        while(end-.54>xi+.14) {
          const w=.45+rand()*.12;
          block(ashlar,choose(blocks),sign*(end-w/2),y0+.1175,side*1.91,w-.004,.23,.174+rand()*.012,.011);
          end-=w;
        }
        const profile=[[sign*xi,y0+.002],[sign*(end-.003),y0+.002],[sign*(end-.003),y1-.002],[sign*xj,y1-.002]];
        solid(ashlar,choose(blocks).multiplyScalar(row===0?.83:1),profile,side===1?1.815:-2,side===1?2:-1.815,.01);
      }
      const width=2-joint, sections=row%2?8:7;
      for(let j=0;j<sections;j++) {
        const d=4/sections;
        solid(ashlar,choose(blocks).multiplyScalar(row===0?.83:1),rect(y0+.1175,-2+d*(j+.5),.231,d-.003),
          sign===1?joint:-2,sign===1?2:-joint,.011,along);
      }
    }
  }
  // Course under the wearing layer, with a recessed drip and projecting fascia.
  block(ashlar,lime,0,1.844,0,4,.166,3.96);
  for(const side of [-1,1]) {
    for(const [n,y,h,d,c] of [[6,1.78,.066,.236,blocks],[5,1.846,.092,.28,coping],[6,1.912,.051,.231,blocks]]) {
      for(let k=0;k<n;k++) {
        tile(trim,choose(c),-2+4*(k+.5)/n,y,side*1.946,4/n-.002,h,d,.011);
      }
    }
    // A small foundry rosette pins the centre voussoir.
    const z=side*2.092;
    round(enamel,iron,0,1.584,.102,z-.014,z+.014,12,.005);
    round(bronze,gilt,0,1.584,.073,z-.019,z+.019,12,.006);
    round(enamel,green,0,1.584,.047,z-.028,z+.028,8,.006);
    round(bronze,gilt,0,1.584,.023,z-.032,z+.032,6);
  }
  block(road,shadow,0,1.95,0,4,.076,3.01);
  for(let row=0;row<20;row++) {
    // Tightly jointed courses alternate the half-sett bond.
    const x=-1.9+.20*row;
    for(let j=0;j<=8;j++) {
      const l=Math.max(-1.5,-1.5+(j-(row%2)/2)*.375);
      const r=Math.min(1.5,-1.5+(j+1-(row%2)/2)*.375);
      if(r>l) tile(road,choose(pavers),x,1.9625,(l+r)/2,.196,.075,r-l-.004,.009);
    }
  }
  for(const side of [-1,1]) {
    for(let i=0;i<8;i++) {
      tile(trim,choose(coping),-1.75+i*.5,2.007,side*1.785,.497,.146,.57,.013);
    }
    for(let i=0;i<6;i++) {
      tile(trim,choose(blocks),-2+(i+.5)*4/6,2.135,side*1.91,4/6-.003,.115,.243,.012);
    }
    const z=side*1.912;
    for(const sign of [-1,1]) {
      const x=sign*1.799;
      for(const [y,h,w,d,c] of [
        [2.198,.205,.397,.392,buff],[2.307,.068,.36,.346,cream],
        [2.545,.42,.309,.309,choose(coping)],[2.779,.065,.348,.348,buff],[2.844,.095,.396,.40,cream]]) {
        tile(trim,c,x,y,z,w,h,d,.015);
      }
      const a=rect(x,-z,.333,.334).map(([u,v])=>up(u,v,2.89));
      const b=rect(x,-z,.217,.217).map(([u,v])=>up(u,v,2.95));
      join(trim,cream,a,b); face(trim,cream,b);
      for(const dz of [-.158,.158]) {
        block(trim,buff,x,2.546,z+dz,.194,.29,.025,.008);
        block(trim,cream,x,2.546,z+dz,.149,.237,.033,.007);
      }
    }
    // Cast guard, repeating round-headed openings with tapering gilded collars.
    block(enamel,iron,0,2.244,z,3.38,.06,.076,.009);
    block(enamel,iron,0,2.739,z,3.38,.069,.09,.012);
    block(enamel,green,0,2.787,z,3.38,.035,.109,.011);
    const width=3.29/10;
    for(const sideX of [-1,1])
      block(enamel,iron,sideX*1.634,2.484,z,.045,.468,.064,.006);
    for(let i=0;i<10;i++) {
      const mid=-1.645+(i+.5)*width;
      for(let k=0;k<8;k++) {
        const at=(j,r)=>[mid+cos(pi*j/8)*r,2.566+sin(pi*j/8)*r];
        solid(enamel,green,[at(k,.129),at(k,.159),at(k+1,.159),at(k+1,.129)],z-.019,z+.019);
      }
      const x=mid+width/2;
      if(i<9) {
        block(enamel,iron,x,2.486,z,.046,.467,.054,.006);
        block(enamel,green,x,2.31,z,.075,.089,.082,.008);
        block(enamel,green,x,2.573,z,.071,.1,.07,.008);
        block(bronze,gilt,x,2.58,z,.077,.031,.077,.005);
        block(enamel,green,x,2.68,z,.083,.092,.078,.009);
      }
    }
  }
  return assemble();
}
