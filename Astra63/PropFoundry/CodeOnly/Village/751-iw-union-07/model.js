import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.93,.335,1];
const tau=2*Math.PI;
const lift=.117, spindle=-.049, half=.765;
const length=1.624, fold=.275;
const V=(...p)=>new THREE.Vector3(...p);
const state=new WeakMap();

// Brush-painted slab capitals on the actual canvas. The bottom line sits on
// the loose outer lap of the roll, and the crossed hammers unfold above it.
function paintBanner() {
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=1536; canvas.height=1624;
  const ctx=canvas.getContext('2d');
  let seed=751;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const cream='#ffe9b2', umber='#63242a', yellow='#dfa758';
  function rect(color,...args) {
    ctx.fillStyle=color;
    ctx.fillRect(...args);
  }
  function path(color,points) {
    ctx.fillStyle=color;
    ctx.beginPath();
    for(const p of points)ctx.lineTo(...p);
    ctx.closePath();
    ctx.fill();
  }
  const stripe=ctx.createLinearGradient(0,0,1536,0);
  for(const [t,c] of [[0,'#912831'],[.08,'#bb3632'],[.21,'#ab2927'],[.51,'#bd332b'],
    [.71,'#ad292b'],[.85,'#bd3229'],[.935,'#a12c2b'],[1,'#8b2827']]) stripe.addColorStop(t,c);
  rect(stripe,0,0,1536,1624);
  rect('#711f24',0,0,1536,25);
  for(const x of [22,1501]) {
    rect(yellow,x,0,13,1624);
    rect(cream,x+4,0,6,1624);
  }
  for(const y of [66,1306,1590]) {
    rect(yellow,65,y,1406,8);
    rect(cream,65,y+12,1406,4);
  }
  for(const s of [-1,1]) {
    ctx.save();
    ctx.translate(768,680);
    ctx.scale(s,1);
    for(let i=0;i<4;i++) {
      const y=39*i-71;
      path(yellow,[[369,y],[660-25*i,y-74],[630-25*i,y-28],[369,y+22]]);
    }
    ctx.restore();
  }
  for(const [r,c] of [[365,umber],[353,yellow],[335,'#a12927'],[322,cream],[314,'#a12927']]) {
    ctx.fillStyle=c;
    ctx.beginPath();
    ctx.arc(768,670,r,0,tau);
    ctx.fill();
  }
  for(const a of [-.765,.765]) {
    ctx.save();
    ctx.translate(768,680);
    ctx.rotate(a);
    rect(umber,-30,-179,60,424);
    rect(yellow,-23,-175,46,414);
    rect(cream,-18,-170,11,405);
    path(umber,[[-131,-245],[91,-245],[135,-205],[135,-145],[-131,-145]]);
    path(cream,[[-122,-235],[86,-235],[125,-201],[125,-156],[-122,-156]]);
    rect(yellow,-122,-174,247,19);
    ctx.restore();
  }
  // Draw letters from their own outlines, without depending on system fonts.
  const glyphs={
    S:[[98,2],[98,28],[77,28],[72,20],[27,20],[27,38],[87,43],[98,54],[98,88],[87,100],
      [1,100],[1,72],[23,72],[28,81],[74,81],[74,62],[12,57],[1,46],[1,13],[13,2]],
    T:[[0,2],[100,2],[100,35],[81,35],[78,21],[63,21],[63,82],[76,82],[76,100],
      [24,100],[24,82],[37,82],[37,21],[21,21],[19,35],[0,35]],
    R:[[0,2],[85,2],[98,15],[98,47],[86,58],[73,58],[90,81],[100,81],[100,100],
      [70,100],[48,61],[33,61],[33,82],[42,82],[42,100],[0,100],[0,82],[9,82],[9,20],[0,20]],
    I:[[9,2],[91,2],[91,22],[68,22],[68,81],[91,81],[91,100],[9,100],[9,81],[32,81],[32,22],[9,22]],
    K:[[0,2],[44,2],[44,20],[34,20],[34,44],[61,20],[54,20],[54,2],[99,2],[99,20],[91,20],
      [59,49],[90,82],[100,82],[100,100],[55,100],[55,82],[62,82],[42,61],[34,68],[34,82],
      [43,82],[43,100],[0,100],[0,82],[10,82],[10,20],[0,20]],
    E:[[0,2],[98,2],[98,34],[78,34],[75,21],[34,21],[34,41],[71,41],[71,60],[34,60],[34,81],
      [76,81],[79,68],[98,68],[98,100],[0,100],[0,82],[9,82],[9,20],[0,20]],
    O:[[13,2],[87,2],[100,15],[100,87],[87,100],[13,100],[0,87],[0,15]],
    N:[[0,2],[34,2],[69,60],[69,21],[60,21],[60,2],[100,2],[100,21],[92,21],[92,100],
      [68,100],[31,41],[31,82],[40,82],[40,100],[0,100],[0,82],[8,82],[8,21],[0,21]]
  };
  function sign(word,y,width,height,spacing) {
    for(const [offset,color] of [[9,umber],[0,cream]]) {
      let x=768-(width+spacing)*word.length/2+spacing/2;
      for(const ch of word) {
        ctx.save();
        ctx.translate(x+offset,y+offset);
        ctx.scale(width/100,height/100);
        path(color,glyphs[ch]);
        if(ch==='R') rect('#922326',33,21,40,20);
        if(ch==='O') rect('#922326',26,22,48,57);
        ctx.restore();
        x+=width+spacing;
      }
    }
  }
  sign('ON',1102,165,148,22);
  sign('STRIKE',1372,140,181,19);
  for(const x of [109,1427]) {
    path(yellow,[[x,1419],[x+31,1464],[x,1509],[x-31,1464]]);
  }
  // Fine tabby weave, pigment loss and running stitches in the hems.
  for(let x=0;x<1536;x+=3) rect('rgba(67,23,14,.069)',x,0,1,1624);
  for(let y=0;y<1624;y+=3) rect('rgba(255,237,200,.067)',0,y,1536,1);
  for(let i=0;i<14000;i++) {
    const x=rnd()*1536,y=rnd()*1624;
    rect(rnd()<.5?'rgba(84,20,17,.21)':'rgba(244,193,143,.19)',x,y,.6+rnd()*4,1+rnd()*2);
  }
  for(let i=0;i<1624;i+=14) {
    for(const x of [12,44,1492,1524]) rect('#e0a975',x,i,2,7);
    for(const y of [51,1583,1612]) rect('#eda875',i,y,8,2);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.name='Hand-lettered strike banner and crossed hammer device';
  map.anisotropy=4;
  return map;
}

function finish(name,color,metalness,roughness,opts={}) {
  return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...opts});
}
export function createProp() {
  const prop=new THREE.Group();
  prop.name='Bound strike banner';
  const map=paintBanner();
  const materials={
    canvas:finish('Vermilion cotton duck with painted letters',map?0xe4ccc6:0xac2725,0,.9,
      {map,vertexColors:true,side:THREE.DoubleSide}),
    selvedge:finish('Oxblood rolled selvedge',0x812928,.01,.85,{side:THREE.DoubleSide}),
    piping:finish('Flax cord sewn into both edges',0xe4aa67,0,.85),
    timber:finish('Oiled chestnut banner stave',0xaf693d,.05,.51),
    handle:finish('Darkened oak grip',0x754223,.04,.49),
    brass:finish('Aged brass eyelets and ferrules',0xe3a852,.74,.335),
    iron:finish('Black iron ferrule lining',0x394947,.56,.46),
    rope:finish('Three-strand manila lashings',0xc7985d,0,.87,{vertexColors:true})
  };
  state.set(prop,{materials,active:null});
  setState(prop,false);
  return prop;
}

// The pole is the hinge of the stored sheet. Rebuild only the nonrigid
// folds and the knots when changing state. Each pose is reusable.
export function setState(root,active) {
  const data=state.get(root);
  if(!data || data.active===!!active) return;
  const pose=active?'open':'rolled';
  if(!data[pose]) data[pose]=bundle(data.materials,!!active);
  root.clear();
  root.add(data[pose]);
  data.active=!!active;
}

function bundle(m,open) {
  const part=new THREE.Group();
  part.name=open?'Canvas unfurled on its stave':'Canvas bound to its stave';
  const hub=open ? .034:lift;
  part.position.set(0,hub,open?-.81:spindle);
  const batches=new Map();
  function add(g,mat,pos=V(0,0,0),axis) {
    if(axis) g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis));
    g.translate(...pos.toArray());
    if(!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(g.index?g.toNonIndexed():g);
  }
  function tube(points,r,n,k,mat,closed=false) {
    const curve=new THREE.CatmullRomCurve3(points,closed);
    const geo=new THREE.TubeGeometry(curve,n,r,k,closed);
    if(mat===m.rope) {
      const p=geo.attributes.position,normal=geo.attributes.normal,colors=[];
      for(let i=0;i<p.count;i++) {
        const q=Math.floor(i/(k+1)),angle=tau*(i%(k+1))/k;
        const ridge=Math.sin(angle*3+q*2.41);
        const point=V().fromBufferAttribute(p,i).addScaledVector(V().fromBufferAttribute(normal,i),.125*r*ridge);
        p.setXYZ(i,...point.toArray());
        const stain=.82+.17*ridge+.038*Math.sin(q*4.1);
        colors.push(stain,stain*.97,stain*.93);
      }
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    add(geo,mat);
  }
  function turned(mat,values,s,n=20) {
    const geo=new THREE.LatheGeometry(values.map(p=>new THREE.Vector2(...p)),n);
    add(geo,mat,V(0,0,0),V(s,0,0));
  }
  // Straight stave, with smooth turned shoulders and a protective metal
  // ring where each end protrudes from the sleeve of the banner.
  add(new THREE.CylinderGeometry(.024,.024,1.585,20),m.timber,V(0,0,0),V(1,0,0));
  for(const s of [-1,1]) {
    turned(m.iron,[[.019,.758],[.031,.759],[.032,.793],[.025,.8]],s);
    turned(m.brass,[[.026,.765],[.033,.769],[.033,.782],[.031,.785]],s);
    turned(m.timber,[[.021,.788],[.027,.793],[.028,.812],[.025,.825],[.024,.847],
      [.027,.87],[.027,.903],[.025,.911],[0,.911]],s);
    turned(m.handle,[[.024,.824],[.025,.826],[.027,.868],[.028,.877],[.026,.883]],s);
    turned(m.brass,[[.026,.889],[.03,.891],[.03,.904],[.026,.906]],s);
    turned(m.iron,[[.015,.91],[.015,.914],[0,.914]],s,12);
    turned(m.brass,[[.009,.913],[.01,.915],[.006,.917],[0,.918]],s,8);
  }
  const tangent=.829;
  const radius=u=>.111-.035*u-.051*u**4;
  function sheet(x,d) {
    const u=Math.max(0,(d-fold)/(length-fold));
    const s=Math.sign(x);
    const pinch=Math.exp(-(((Math.abs(x)-.56)/.044)**2));
    const loose=Math.max(0,1-d/fold);
    const edge=Math.abs(x/half)**12;
    const wave=.0033*Math.sin(14*x+5*d)+.0032*Math.sin(35*x-6*d)+.0015*Math.cos(76*x+3*d);
    if(open) {
      const high=Math.exp((d-length)*32);
      const y=.013+wave*.91+.006*Math.sin(6*x+12*d)**2+high*.038;
      const z=(length-d)+.009*Math.cos(x*14)*loose;
      return V(x,y-hub,z);
    }
    const t=tangent+u*tau*2.725;
    const a=radius(u)+(wave*.54-.0041*pinch)*(1-u);
    const dy=(d-fold)*Number(d<fold);
    const y=a*Math.sin(t)+Math.cos(tangent)*dy+loose*(wave*.81+.0045*edge);
    const z=a*Math.cos(t)-Math.sin(tangent)*dy+loose*(.007*Math.cos(8*x)+.004*Math.sin(19*x));
    return V(x+s*.0036*edge*Math.sin(5*t+x),y,z);
  }
  function face(x,d) {
    const v=sheet(x,d+.0005).sub(sheet(x,d-.0005));
    return V(0,-v.z,v.y).normalize();
  }
  const columns=50, rows=open?34:102;
  const pos=[],uv=[],colors=[],idx=[],edges=[[],[]];
  for(let j=0;j<=rows;j++) {
    const d=length*j/rows;
    for(let i=0;i<=columns;i++) {
      const x=(2*i/columns-1)*half, a=sheet(x,d);
      const shade=1-.13*Math.abs(x/half)**16-.14*Math.exp(-(((Math.abs(x)-.56)/.037)**2))
        +.028*Math.sin(x*101+d*2);
      pos.push(...a.toArray());
      uv.push(i/columns,j/rows);
      colors.push(shade,shade,shade);
      if(i===0) edges[0].push(a);
      if(i===columns) edges[1].push(a);
      const index=j*(columns+1)+i;
      if(i&&j) idx.push(index-columns-2,index-columns-1,index-1,index-1,index-columns-1,index);
    }
  }
  const sheetGeo=new THREE.BufferGeometry();
  for(const [name,data,k] of [['position',pos,3],['uv',uv,2],['color',colors,3]]) {
    sheetGeo.setAttribute(name,new THREE.Float32BufferAttribute(data,k));
  }
  sheetGeo.setIndex(idx);
  sheetGeo.computeVertexNormals();
  add(sheetGeo,m.canvas);
  // The two turned-under selvedges trace the full spiral at the ends.
  for(let i=0;i<2;i++) {
    const s=2*i-1;
    tube(edges[i],.0047,rows,6,m.selvedge);
    tube(edges[i].map(p=>p.clone().add(V(s*.0041,0,0))),.00175,rows,5,m.piping);
    const h=sheet(s*.678,.048), axis=face(s*.678,.048);
    const ring=new THREE.TorusGeometry(.018,.0055,8,18);
    ring.rotateX(-Math.PI/2);
    add(ring,m.brass,h.clone().addScaledVector(axis,.002),axis);
    add(new THREE.CylinderGeometry(.013,.013,.004,18),m.iron,h,axis);
  }
  tube(Array.from({length:51},(_,i)=>sheet(half*(i/25-1),0)),.004,50,6,m.selvedge);

  // Two separate bindings. A second turn is hitched into the first one
  // above the lettering. The short ends rest loose on the ground.
  for(const side of [-1,1]) {
    const floor=.008-hub;
    if(open) {
      const tied=[[-.06,.095],[-.008,.06],[.034,.11],[.078,.213],[.099,.3],
        [.15,.35],[.21,.335],[.219,.263],[.168,.24],[.097,.275],[.072,.406],[.14,.467]];
      tube(tied.map(([x,z],i)=>V(side*(.77+x),floor+(i<3 ? .031 : i===9 ? .014 : 0),length-z)),.008,36,9,m.rope);
      continue;
    }
    for(let winding=0;winding<2;winding++) {
      const x=side*(.551+.019*winding);
      const loop=[];
      for(let j=0;j<5;j++) {
        const d=fold*j/4;
        loop.push(sheet(x,d).addScaledVector(face(x,d),.008));
      }
      for(let j=1;j<=17;j++) {
        const a=tangent+(4.82-tangent)*j/17;
        const r=radius((a-tangent)/(tau*2.725))+.004;
        loop.push(V(x,r*Math.sin(a),r*Math.cos(a)));
      }
      loop.push(V(x,floor,.12),V(x,floor,.245),V(x,floor+.004,.273),V(x,floor+.013,.279));
      tube(loop,.0085,74,9,m.rope,true);
    }
    const knot=sheet(side*.562,.225);
    const out=face(side*.562,.225);
    const along=V(0,out.z,-out.y);
    const local=(x,y,z)=>knot.clone().addScaledVector(V(side,0,0),x)
       .addScaledVector(along,y).addScaledVector(out,z);
    const hitch=[[-.007,-.051,.011],[-.025,-.026,.023],[-.027,-.002,.023],
      [-.004,.008,.026],[.025,.017,.021],[.03,.005,.01],[.017,-.014,.013],
      [.003,-.015,.029],[-.022,.009,.036],[-.02,.025,.021],[-.009,.043,.01]];
    tube(hitch.map(p=>local(...p)),.009,32,9,m.rope);
    const tail=[local(.006,.019,.024),local(.026,.003,.031),local(.045,-.032,.027),
      local(.061,-.108,.019),local(.063,-.181,.015),V(side*.648,floor+.005,.284),
      V(side*.676,floor,.326),V(side*.728,floor,.331),V(side*.767,floor,.293+side*.027)];
    tube(tail,.0084,36,9,m.rope);
    for(let k=0;k<3;k++) {
      const a=tail.at(-1);
      const b=a.clone().add(V(.019*side,0,-.01*k));
      const c=b.clone().add(V((.013+.008*k)*side,-.001,-.015*k+.01));
      tube([a,b,c],.0033,5,6,m.rope);
    }
  }
  for(const [material,list] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(list,false),material);
    mesh.name=material.name;
    part.add(mesh);
  }
  const bounds=new THREE.Box3().setFromObject(part,true);
  part.position.y-=bounds.min.y;
  return part;
}
