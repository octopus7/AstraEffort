import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 금간 묘비. A split, dressed grave marker in a low stepped socket.
export const view = [.46,.29,1];
const tau=Math.PI*2;
const mix=(a,b,f)=>a+(b-a)*f;
const sat=x=>Math.min(1,Math.max(0,x));
function randomizer(seed) {
  return ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
}

// Mineral washes and small branching fissures, located in slab coordinates.
// The main fracture and its two reveals are modelled through the entire stone.
function weathering() {
  const rand=randomizer(152);
  const canvas=document.createElement('canvas');
  const w=640,h=960;
  canvas.width=w*2;canvas.height=h;
  const c=canvas.getContext('2d');
  const field=Float32Array.from({length:65536},()=>rand()-.5);
  function noise(x,y) {
    const i=Math.floor(x),j=Math.floor(y);
    const u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
    const k=(i+j*256)&65535;
    return mix(mix(field[k],field[(k+1)&65535],a),mix(field[(k+256)&65535],field[(k+257)&65535],a),b);
  }
  const image=c.createImageData(w,h);
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){
    const x=u/w-.5,y=(h-v)/w;
    const a=noise(u*.009,v*.009),b=noise(u*.03,v*.03),d=noise(u*.095,v*.095);
    const stain=noise(u*.048,v*.007);
    const mottling=a*20+b*16+d*9+stain*12+(rand()-.5)*7;
    const damp=sat((.46-y+.17*a+.16*b+.04*d)*4);
    const wicking=sat((.73-y+.1*stain)*1.7);
    const arch=Math.hypot(x,Math.max(0,y-1.08));
    const reveal=sat((arch-.248)/.025)*sat((.346-arch)/.062);
    const depth=mottling-wicking*32-reveal*23+sat((y-.99)*1.96)*10;
    const i=(u+v*w)*4;
    image.data[i]=139+depth-damp*26;
    image.data[i+1]=145+depth-damp*18;
    image.data[i+2]=151+depth-damp*50;
    image.data[i+3]=255;
  }
  c.putImageData(image,0,0);
  c.putImageData(image,w,0);
  c.translate(w*.5,h);c.scale(w,-w);
  // Irregular patches of crustose lichen.
  for (let i=0;i<47;i++){
    const side=rand()<.5?1:-1;
    const x=side*(.19+.205*rand()),y=.18+1.22*rand();
    const yellow=i%3===0;
    for(let j=0;j<18;j++){
      const cx=x+.053*(rand()-.5),cy=y+.074*(rand()-.5);
      const r=.002+.011*rand()**2;
      c.beginPath();
      for(let k=0;k<9;k++){
        const a=k*tau/9,d=r*(.6+.53*rand());
        c.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);
      }
      c.closePath();
      c.fillStyle=yellow?'#c1a54665':'#90a56d66';c.fill();
      c.strokeStyle=yellow?'#ddc58277':'#c7c89b55';c.lineWidth=.0013;c.stroke();
    }
  }
  function score(coords,width=.006){
    for(let pass=0;pass<2;pass++){
      for(let i=1;i<coords.length;i++){
        c.lineWidth=width*(1-(i-1)/coords.length)*(pass?.93:1.25);
        c.strokeStyle=pass?'#31333cd4':'#dad7b9de';
        const dy=pass?0:-.0026;
        c.beginPath();
        c.moveTo(coords[i-1][0],coords[i-1][1]+dy);
        c.lineTo(coords[i][0],coords[i][1]+dy);c.stroke();
      }
    }
  }
  score([[.189,.91],[.128,.858],[.124,.813],[.085,.782],[.095,.753],[.058,.686],[.061,.642],[.031,.601]],.009);
  score([[.125,.811],[.143,.756],[.132,.719],[.162,.655]],.004);
  score([[.165,1.242],[.101,1.218],[.082,1.181],[.027,1.151]],.006);
  score([[.235,.807],[.248,.887],[.279,.923],[.258,.946],[.269,.998]],.006);
  score([[-.384,.591],[-.345,.625],[-.309,.62],[-.268,.684],[-.217,.698],[-.194,.727]],.008);
  score([[-.345,.624],[-.337,.570],[-.319,.532]],.004);
  score([[-.093,1.421],[-.081,1.385],[-.09,1.362],[-.054,1.309],[-.062,1.26]],.005);
  // Worn incised lines below the carving.
  for(const [y,d] of [[.599,.186],[.535,.145],[.47,.104]]){
    let x=-d;
    while(x<d-.01){
      const end=Math.min(d,x+.022+.061*rand());
      score([[x,y+.001*rand()],[(x+end)*.5,y+.002*rand()],[end,y]],.013);
      x=end+.003+.008*rand();
    }
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Limestone with rain streaks and branching fractures';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function arc(r,start,end,n) {
  return Array.from({length:n+1},(_,i)=>{
    const a=mix(start,end,i/n);
    return [Math.cos(a)*r,1.08+Math.sin(a)*r];
  });
}
export function createProp(){
  const root=new THREE.Group();
  root.name='금간 묘비';
  const rand=randomizer(5226);
  const batches=new Map();
  function palette(name, options={}) {
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.92,...options});
    batches.set(mat,[]);
    return mat;
  }
  const face=palette('Timeworn blue grey limestone',{map:weathering()});
  const relief=palette('Weathered raised stonework');
  const moss=palette('Cushion moss and pale new growth');
  function store(mat,geom,shade){
    const g=geom.index?geom.toNonIndexed():geom;
    const a=g.attributes.position,b=g.attributes.normal,uv=g.attributes.uv;
    const clr=[];
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      const c=shade(x,y,z,b.getX(i),b.getY(i),b.getZ(i));
      clr.push(c.r,c.g,c.b);
      if(mat===face) {
        if(b.getZ(i)>.99)uv.setXY(i,.25+x*.5,y/1.5);
        else if(b.getZ(i)<-.99)uv.setXY(i,.75+x*.5,y/1.5);
        else uv.setXY(i,.75+z*.83,(y+.33*x+.15)/1.81);
      }
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(clr,3));
    batches.get(mat).push(g);
  }
  function cut(points,depth,chamfer,z=0,flat=false) {
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*chamfer,bevelSize:chamfer,
      bevelThickness:chamfer,bevelSegments:2,steps:1,curveSegments:1});
    if(flat)g.rotateX(-Math.PI/2);
    g.translate(0,flat?z-depth*.5+chamfer:0,flat?0:z-depth*.5+chamfer);
    return g;
  }
  const fracture=[[.146,1.398],[.136,1.339],[.157,1.294],[.122,1.228],
    [.164,1.173],[.149,1.132],[.204,1.067],[.183,1.016],[.217,.961],
    [.175,.905],[.215,.86],[.227,.802],[.301,.753],[.279,.683],[.381,.608]];
  const left=fracture.map(([x,y],i)=>[x-.018-(i<3?.005:0),y-.005]);
  const right=fracture.map(([x,y],i)=>[x+.019+(i<3?.005:0),y+.006]);
  left[left.length-1]=[.366,.592];right[right.length-1]=[.371,.637];
  right[0]=[.17,1.375];
  const main=[
    [-.363,.148],[.365,.148],[.365,.368],[.351,.393],[.365,.433],
    ...left.slice().reverse(),...arc(.337,1.295,1.781,5),[-.089,1.391],[-.118,1.390],
    ...arc(.337,2.035,Math.PI,12),[-.397,1.076],[-.407,1.043],[-.398,1.002],
    [-.37,.981],[-.369,.755],[-.358,.731],[-.367,.711],[-.367,.604],
    [-.34,.585],[-.351,.555],[-.369,.526]
  ];
  const chip=[
    ...right,...[[.371,.956],[.408,.996],[.412,1.041],[.387,1.072],[.341,1.075]],
    ...arc(.342,.10,.46,4),[.28,1.238],[.261,1.293],...arc(.341,.716,.972,4)
  ];
  // Orient the reveal darkening towards the jagged internal cut, leaving
  // rubbed, pale highlights on the dressed outer bevel.
  function distToCut(x,y) {
    let d=Infinity;
    for(let i=1;i<fracture.length;i++){
      const a=fracture[i-1],b=fracture[i];
      const dx=b[0]-a[0],dy=b[1]-a[1];
      const t=sat(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy));
      d=Math.min(d,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy));
    }
    return d;
  }
  for(const [outline,z] of [[main,0],[chip,-.014]]){
    store(face,cut(outline,.252,.011,z),(x,y,zp,nx,ny,nz)=>{
      const depth=Math.abs(nz);
      const split=1-sat((distToCut(x,y)-.021)/.032);
      const light=depth<.02?.78-.68*split:depth>.99?1:1.19-.38*split;
      return new THREE.Color().setScalar(light);
    });
  }
  // A narrow unbroken core holds the two faces together below the open split.
  const spine=fracture.slice(2,-2);
  const core=spine.map(([x,y])=>[x-.04,y]).concat(spine.slice().reverse().map(([x,y])=>[x+.04,y]));
  store(relief,cut(core,.136,.002,-.009),()=>new THREE.Color(0x343034));
  function carving(g,col,shade=1){
    store(relief,g,(x,y,z,nx,ny,nz)=>{
      const v=.9+.06*Math.sin(y*17+8*x)+.03*Math.sin(53*x-17*y+z*22)+.028*Math.cos(53*y+x*13);
      return new THREE.Color(col).multiplyScalar(shade*v*(.80+.23*Math.abs(nz)+.23*ny+.1*Math.abs(nx)));
    });
  }
  // Interrupted archivolt and fillets on each side of the split.
  const borderColor=0xaaa999;
  const borderL=[[-.29,.292],[.29,.292],[.29,.659],[.271,.673],[.269,.315],
    [-.268,.315],...arc(.268,Math.PI,1.239,20),[.113,1.349],...arc(.29,1.247,Math.PI,20)];
  const borderR=[[.294,.811],[.295,1.08],...arc(.295,.09,.902,9),[.181,1.285],
    ...arc(.272,.814,0,9),[.272,.827]];
  carving(cut(borderL,.031,.004,.135),borderColor);
  carving(cut(borderR,.029,.004,.121),borderColor);
  // A slightly flared, chamfer-cut memorial cross.
  const half=[[0,1.221],[.052,1.221],[.048,1.188],[.034,1.173],[.031,1.064],
    [.097,1.068],[.113,1.085],[.135,1.085],[.135,.985],[.111,.985],
    [.097,1.003],[.033,1.007],[.037,.777],[.052,.754],[.055,.725],[0,.725]];
  const cross=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  carving(cut(cross,.033,.009,.14),0x62686b);
  carving(cut(cross,.032,.006,.161),0xc1b69d);

  function foot(w,d,y,h,bevel,col){
    const a=w/2-bevel,b=d/2-bevel;
    const outline=[[-a+.026,-b],[.14,-b],[.17,-b+.012],[.225,-b],[a-.06,-b],
      [a,-b+.052],[a,b-.037],[a-.042,b],[-a+.036,b],[-a,b-.037],[-a,-.054],[-a+.011,-.092],[-a,-b+.05]];
    const g=cut(outline,h,bevel,y+h*.5,true);
    const pos=g.attributes.position,uv=g.attributes.uv;
    store(face,g,(x,y,z,nx,ny,nz)=>new THREE.Color(col).multiplyScalar(2.30+.36*ny-.39*Math.cos(x*6+z*12)));
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      uv.setXY(i,.75+.44*x+.08*z,.38+y*1.13+z*.6);
    }
  }
  foot(.97,.476,0,.113,.017,0x777b73);
  foot(.855,.37,.104,.10,.014,0x959789);
  foot(.815,.335,.196,.035,.008,0xa1a192);
  // Pads of moss gather on the damp ledges, below the step and in the chip.
  const tuft=new THREE.IcosahedronGeometry(1,1);
  const colors=[0x73873c,0x89933b,0x61773b,0x798b44];
  function cushion(x,y,z,width,amount){
    for(let j=0;j<amount;j++){
      const s=rand()*2-1;
      const size=.009+(.014+.015*rand())*(1-.74*Math.abs(s));
      const matColor=new THREE.Color(colors[Math.floor(rand()*4)]);
      const px=x+width*s,pz=z+size*(rand()-.5),py=y+size*(rand()-.58);
      const stone=tuft.clone().rotateY(5*rand()).rotateZ(.4*rand()).scale(size*1.2,size*.79,size).translate(px,py,pz);
      store(moss,stone,(x,y,z,nx,ny,nz)=>matColor.clone().multiplyScalar(.68+.38*(y-py)/size+.10*ny));
    }
  }
  cushion(-.278,.231,.138,.111,30);
  cushion(-.379,.184,.157,.043,12);
  cushion(-.389,.111,.145,.069,17);
  cushion(.272,.223,.132,.097,23);
  cushion(.31,.113,.177,.091,22);
  cushion(-.353,1.088,.057,.041,10);
  cushion(-.076,.107,-.179,.165,33);
  cushion(.225,.223,-.134,.115,27);
  tuft.dispose();
  for(const [material,list] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(list),material);
    mesh.name=material.name;root.add(mesh);
    for(const g of list)g.dispose();
  }
  return root;
}
