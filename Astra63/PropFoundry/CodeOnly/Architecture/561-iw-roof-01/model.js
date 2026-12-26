import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Transverse king-post truss. Repeat along X on the 4 m bay lines.
// Feet at Z = +/-4 m, eave datum Y = 0. Two 4 m runs rise to Y = 4 tan(30°).
// The suspended tie and the bottom of its iron stirrup lie below that datum.
export const view = [1,.334,.456];

function oakSurface(){
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  const W=2048,H=512;
  canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext('2d');
  let seed=34219;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  ctx.fillStyle='#c68a55';
  ctx.fillRect(0,0,W,H);
  const knots=[[168,102,31,11],[522,389,43,14],[1000,208,28,9],
    [1786,403,39,15],[1394,69,37,10],[1542,274,23,7],[814,64,17,6]];
  const bend=(x,y)=>{
    const phase=2*Math.PI*x/W;
    let v=y+3*Math.sin(phase*2+y*.052)+1.7*Math.sin(phase*5+y*.12);
    for(const [u,w,s,t] of knots){
      const dx=(x-u)/s,dy=(y-w)/t;
      v+=Math.sign(dy)*t*1.38*Math.exp(-.22*dx*dx-.65*Math.abs(dy));
    }
    return v;
  };
  for(let j=-8;j<340;j++){
    const y=j*1.56+rand()*2;
    ctx.beginPath();
    for(let x=0;x<=W;x+=8)ctx.lineTo(x,bend(x,y)+rand()*.84);
    ctx.lineWidth=j%11===0?5+rand()*7:.64+rand()*2.1;
    ctx.strokeStyle=rand()>.48?'#74412b':'#ffe3a1';
    ctx.globalAlpha=.05+rand()*.17;
    ctx.stroke();
  }
  for(const [x,y,w,h] of knots){
    for(let n=9;n>0;n--){
      ctx.globalAlpha=.19+.039*(9-n);
      ctx.beginPath();
      ctx.ellipse(x+.5*n,y,w*n/10,h*n/10,.035,0,2*Math.PI);
      ctx.fillStyle=n%4===0?'#e8b272':'#603321';
      ctx.fill();
    }
  }
  for(let j=0;j<1800;j++){
    const x=rand()*W,y=rand()*H,w=rand()**3*119+2;
    ctx.beginPath();
    ctx.moveTo(x,bend(x,y));
    ctx.lineTo(x+.48*w,bend(x+.48*w,y)+.66+rand());
    ctx.lineTo(x+w,bend(x+w,y));
    ctx.fillStyle=rand()<.5?'#fff3c6':'#452321';
    ctx.globalAlpha=rand()*.37;
    ctx.fill();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.name='Quarter-sawn oak with knots';
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group(),batches=new Map();
  root.name='Eight metre oak king-post truss';
  const pi=Math.PI,both=[-1,1],V=(...a)=>new THREE.Vector3(...a);
  function paint(name,color,metalness,roughness,map=null){
    const mat=new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors:true});
    batches.set(mat,[]);
    return mat;
  }
  const surface=oakSurface();
  const wood=paint('Warm sawn oak',surface?0xfff7eb:0xc58754,.018,.76,surface);
  const end=paint('Cut oak end grain',0x99613c,.028,.81);
  const treenail=paint('Dark heartwood pegs',0x73422a,.02,.8);
  const face=paint('Petrol green iron straps',0x275659,.46,.48);
  const shoe=paint('Forged iron stirrups',0x33434b,.61,.5);
  const highlight=paint('Rubbed teal edges',0x49807a,.39,.43);
  const washer=paint('Blackened iron washers',0x283039,.57,.54);
  const nut=paint('Aged bronze fastenings',0xba8346,.68,.4);
  const tip=paint('Forged steel ends',0x869294,.72,.34);
  const k=Math.tan(pi/6), top=x=>(4-x)*k, low=x=>top(x)-.293/Math.cos(pi/6);
  const D=.332;

  // Work in the gable plane, then turn into the transverse bay at assembly.
  function put(m,g,shade=1){
    if(g.index)g=g.toNonIndexed();
    const a=g.getAttribute('position'),norm=g.getAttribute('normal'),c=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      const n=norm.getY(i);
      const sawcut=m===wood&&Math.abs(x)>3.998&&Math.abs(norm.getX(i))>.99;
      const h=shade*(.974+.034*Math.cos(4*x-2*y+7*z))*(n<-.5?.89:1)*(sawcut?.72:1);
      c.set([h,h,h],3*i);
    }
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    batches.get(m).push(g);
  }
  function shape(poly,d,z,b){
    const polygon=new THREE.Shape(poly.map(v=>new THREE.Vector2(...v)));
    return new THREE.ExtrudeGeometry(polygon,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,
      bevelSize:b,bevelOffset:-b,bevelSegments:1}).translate(0,0,z-d*.5+b);
  }
  function timber(poly,angle,off,shade,d=D){
    const g=shape(poly,d,0,.014);
    const a=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    const u=Math.cos(angle),v=Math.sin(angle);
    // Physical grain coordinates run along each timber on both faces and on its edges.
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
      const along=u*x+v*y,cross=u*y-v*x;
      const f=Math.abs(nx*u+ny*v),t=Math.abs(ny*u-nx*v),w=Math.abs(nz);
      let s=along,r=cross;
      if(f>=t && f>=w){s=cross; r=z;}
      else if(t>w)r=z;
      uv.setXY(i,s/6.4+off,r/1.6+off*1.8+.39+(nz<0?.22:0));
    }
    put(wood,g,shade);
  }
  function block(m,x,y,z,w,h,d){
    put(m,new THREE.BoxGeometry(w,h,d).translate(x,y,z));
  }
  function stud(m,x,y,s,offset,d,r,n=8,angle=0){
    const g=new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2).rotateZ(angle);
    put(m,g.translate(x,y,s*(offset+d*.5)));
  }
  function bolt(x,y,s,size=1,offset=.193){
    stud(washer,x,y,s,offset,.014,.069*size,8,pi/8);
    stud(nut,x,y,s,offset+.011,.031,.054*size,6,.19);
    stud(tip,x,y,s,offset+.042,.013,.025*size,10);
  }
  function strap(poly,s,m=face,b=.006){
    put(m,shape(poly,.029,s*.179,b));
  }
  function peg(x,y,s){
    stud(treenail,x,y,s,.161,.013,.027,12);
    stud(end,x,y,s,.174,.004,.021,12);
  }

  // Housed heels, each cut into the upper edge of the continuous tie.
  const heel=[[3.50,-.05],[3.618,-.139],[3.876,-.139],[4,-.072]];
  timber([[-4,-.434],[4,-.434],...heel.slice().reverse(),...heel.map(([x,y])=>[-x,y])],0,.363,.92);
  const halfpost=[[.235,-.027],[.235,.356],[.204,.422],[.14,.516],[.14,1.504],
    [.174,1.619],[.258,1.758],[.258,top(.258)],[0,top(0)]];
  timber([...halfpost,...halfpost.slice(0,-1).reverse().map(([x,y])=>[-x,y])],pi/2,.187,1.055);
  for(const s of both){
    const mirror=pts=>pts.map(([x,y])=>[s*x,y]);
    timber(mirror([[.258,top(.258)],[4,0],...heel.slice().reverse(),[.258,low(.258)]]),
      -s*pi/6,.232*s,s===1?1.02:.965);
    // Strut shoulders meet the underside of the principal without penetrating it.
    const rise=.535, shoulder=y=>(low(0)-y+.235*rise)/(rise+k);
    const a=shoulder(.336),b=shoulder(.059);
    timber(mirror([[.235,.059],[b,low(b)],[a,low(a)],[.235,.336]]),
      s*Math.atan(rise),.72*s,s===1?.88:.94);
    // Stirrup heel links wrap the underside, leaving the roof seat flush.
    block(shoe,s*3.532,-.449,0,.238,.035,.376);
    for(const f of both){
      const cheek=[[3.412,-.457],[3.651,-.457],[3.651,top(3.651)-.076],
        [3.612,top(3.612)-.035],[3.447,top(3.447)-.035],[3.412,top(3.412)-.077]];
      strap(mirror(cheek),f);
      block(highlight,s*3.434,-.144,.195*f,.011,.547,.008);
      bolt(s*3.532,-.282,f);
      bolt(s*3.532,.087,f);
      // Two-bolt fishplate bridges the sloped strut joint.
      const A=Math.atan(rise),c=Math.cos(A),d=Math.sin(A);
      const at=(u,v)=>[s*(1.708+u*c-v*d),low(1.708)+u*d+v*c];
      strap([[-.294,-.059],[-.248,-.102],[.209,-.102],[.257,-.051],[.257,.051],
        [.209,.102],[-.248,.102],[-.294,.059]].map(([u,v])=>at(u,v)),f,shoe);
      bolt(...at(-.175,0),f,.88);
      bolt(...at(.14,0),f,.88);
      peg(s*3.217,top(3.217)-.177,f);
      peg(s*3.173,-.244,f);
      peg(.364*s,.267,f);
      peg(.364*s,.171,f);
      // A few short checks at the sawn ends, tapering towards the sound wood.
      put(treenail,shape(mirror([[3.985,-.325],[3.881,-.323],[3.809,-.337],[3.714,-.332],
        [3.808,-.344],[3.881,-.333],[3.985,-.339]]),.002,f*.1664,.0001));
    }
  }
  // Crown cheek plates lap both principals. The central U strap carries the tie.
  for(const f of both){
    const cheek=[[0,2.249],[.594,1.905],[.624,1.832],[.557,1.714],
      [.493,1.701],[.192,1.861],[.109,1.764],[.109,1.643],[.062,1.6]];
    strap([...cheek,...cheek.slice(1).reverse().map(([x,y])=>[-x,y])],f);
    bolt(0,2.073,f,1.17);
    bolt(0,1.727,f,.845);
    for(const s of both)bolt(.449*s,1.884,f,.91);
    strap([[-.128,-.457],[.128,-.457],[.128,.39],[.083,.466],[0,.495],
      [-.083,.466],[-.128,.39]],f);
    for(const s of both)block(highlight,s*.108,-.026,.195*f,.012,.801,.008);
    for(const y of [-.248,.14,.353])bolt(0,y,f,y<0?1.14:.935);
  }
  block(shoe,0,-.449,0,.256,.036,.376);

  for(const [mat,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts).rotateY(pi/2),mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
