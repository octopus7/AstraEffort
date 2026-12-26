import * as T from 'three';

export const view = [.57, .90, 1];

// The knuckles and the four over-centre clasps all have fixed local pivots.
export function setState(root, active) {
  root.getObjectByName('Hinged lid').rotation.x = active ? -1.4 : 0;
  for (let i=1; i<=4; ++i) {
    root.getObjectByName('Clasp '+i).rotation.x = active ? 2.03 : 0;
  }
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Heavy weapons transport case';
  function finish(name, color, roughness=.65, metalness=.04) {
    return new T.MeshStandardMaterial({name, color, roughness, metalness, flatShading:true});
  }
  const shell = finish('Moulded olive',0x647052);
  const rib = finish('Olive raised edges',0x788360);
  const base = finish('Deep olive',0x47543f);
  const inset = finish('Recess green',0x364235);
  const rubber = finish('Rubber',0x24292c,.84);
  const seam = finish('Seal',0x131a1b,.76);
  const iron = finish('Blued steel',0x303c42,.42,.61);
  const steel = finish('Parkerised edges',0x566369,.38,.58);
  const alloy = finish('Brushed alloy',0xa2a799,.32,.72);
  const orange = finish('Amber lock tab',0xe58d29,.51,.18);
  const ochre = finish('Deep amber',0xa2561d);
  const ivory = finish('Warm ivory',0xefe4c3);
  const wear = finish('Scuffed polymer',0x99a077,.83);
  const lining = finish('Graphite insert',0x374046,.97,0);
  const padding = finish('Acoustic grey foam',0x50595e,.99,0);
  const shadow = finish('Foam well',0x171e22,1,0);

  // Work in mm for the profiles. Each assembly becomes one mesh per finish.
  const parts = [];
  function part(name, parent=root, x=0,y=0,z=0) {
    const node=new T.Group();
    node.name=name;
    node.position.set(x*.001,y*.001,z*.001);
    parent.add(node);
    const obj={node, batches:new Map(), x,y,z};
    parts.push(obj);
    return obj;
  }
  function tri(p,m,a,b,c) {
    if (!p.batches.has(m)) p.batches.set(m,[]);
    const buffer=p.batches.get(m);
    for(const q of [a,b,c]) buffer.push((q[0]-p.x)*.001,(q[1]-p.y)*.001,(q[2]-p.z)*.001);
  }
  function join(p,m,a,b,flip=false) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      if (flip) {
        tri(p,m,a[i],b[j],b[i]); tri(p,m,a[i],a[j],b[j]);
      } else {
        tri(p,m,a[i],b[i],b[j]); tri(p,m,a[i],b[j],a[j]);
      }
    }
  }
  function axisPoint(x,y,z,u,v,w,axis) {
    if(axis==='x') return [x+v,y-u,z+w];
    if(axis==='z') return [x+u,y-w,z+v];
    return [x+u,y+v,z+w];
  }
  function oct(w,d,r) {
    const a=w/2,b=d/2;
    if (!r) return [[-a,-b],[a,-b],[a,b],[-a,b]];
    return [[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]];
  }
  function solid(p,m,layers) {
    const a=layers[0],b=layers.at(-1);
    for(let i=2;i<a.length;i++){
      tri(p,m,a[0],a[i-1],a[i]); tri(p,m,b[0],b[i],b[i-1]);
    }
    for(let i=1;i<layers.length;i++) join(p,m,layers[i-1],layers[i]);
  }
  function box(p,m,x,y,z,w,h,d,r=0,b=0,axis='y') {
    const [sx,sy,sz]=axis==='x'?[h,w,d]:axis==='z'?[w,d,h]:[w,h,d];
    const layer=(v,k)=>oct(sx-2*k,sz-2*k,r?Math.max(r-k*.55,.6):0)
      .map(([u,l])=>axisPoint(x,y,z,u,v,l,axis));
    const t=sy/2;
    solid(p,m,b?[layer(-t,b),layer(-t+b,0),layer(t-b,0),layer(t,b)]:[layer(-t,0),layer(t,0)]);
  }
  function pin(p,m,x,y,z,r,len,axis='x',n=10,b=0) {
    const loop=(v,rr)=>Array.from({length:n},(_,i)=>{
      const a=i*Math.PI*2/n;
      return axisPoint(x,y,z,Math.sin(a)*rr,v,-Math.cos(a)*rr,axis);
    });
    const t=len/2;
    solid(p,m,b?[loop(-t,r-b),loop(-t+b,r),loop(t-b,r),loop(t,r-b)]:[loop(-t,r),loop(t,r)]);
  }
  function horizontal(y,w,d,r) {
    return oct(w,d,r).map(([x,z])=>[x,y,z]);
  }
  function mould(p,m,profiles) {
    solid(p,m,profiles.map(a=>horizontal(...a)));
  }
  function rim(p,m,profiles) {
    const rings=profiles.map(a=>horizontal(...a));
    for(let i=0;i<rings.length;i++) join(p,m,rings[i],rings[(i+1)%rings.length]);
  }
  const tub=part('Tapered polymer tray');
  const lid=part('Hinged lid',root,0,160,-264);
  const shoes=part('Skids and bumper pads');
  const catches=part('Catch brackets');
  const grip=part('Front carry handle');
  const ends=part('Side lift handles');
  const hinge=part('Hinge spine');
  const foam=part('Die cut equipment insert');
  const roof=part('Lid ribs and recessed plaque',lid.node);
  const liners=part('Convoluted lid liner',lid.node);
  // Child assemblies use the same closed-case coordinates as the lid.
  for(const p of [roof,liners]) { p.y=lid.y; p.z=lid.z; }

  mould(tub,base,[[12,1320,434,37],[19,1342,460,38],[36,1364,475,41],[77,1376,486,40]]);
  rim(tub,shell,[[68,1373,484,40],[132,1394,499,43],[141,1394,499,43],[145,1386,491,42],
                 [145,1294,412,31],[68,1282,406,32]]);
  rim(tub,base,[[133,1390,497,40],[137,1410,510,44],[151,1410,510,44],[155,1402,502,44],
                [155,1305,422,32],[150,1290,410,32],[133,1290,410,32]]);
  rim(tub,seam,[[154,1398,498,44],[158,1404,503,44],[163,1404,503,44],[165,1397,497,44],
               [165,1310,425,33],[154,1310,425,33]]);
  rim(lid,base,[[165,1404,504,44],[168,1410,510,44],[180,1410,510,44],[184,1400,500,43],
               [184,1290,410,32],[165,1290,410,32]]);
  rim(lid,shell,[[181,1398,496,42],[199,1388,489,43],[207,1386,484,44],[207,1286,405,31],
                [181,1286,405,31]]);
  mould(lid,shell,[[202,1387,488,43],[223,1374,475,45],[237,1347,448,43],[240,1334,435,42]]);

  // Broad injection-moulded flutes wrap from the roof down the front and back.
  for (const s of [-1,1]) {
    for(const [x,width,span] of [[194,40,401],[342,56,395],[465,46,396],[605,62,391]]) {
      const X=s*x;
      box(roof,base,X,240,0,width+16,10,span+15,14,4);
      box(roof,rib,X,250,0,width,19,span,12,5);
      box(roof,shell,X,259,0,width-16,3,span-54,7);
      for(const face of [-1,1]){
        box(tub,base,X,85,face*239,width+6,108,30,10,5,'z');
        box(tub,shell,X,88,face*253,width-8,87,14,8,4,'z');
        box(lid,rib,X,205,face*234,width+4,65,38,11,5,'z');
      }
    }
    box(roof,base,0,239,s*199,1268,14,40,15,5);
    box(roof,rib,0,248,s*206,1262,18,22,9,4);
    box(shoes,rubber,s*562,12,0,100,24,424,14,4);
    box(shoes,rubber,s*177,11,0,82,22,424,13,4);
    for(const f of [-1,1]){
      // Broad octagonal shock boots at the four corners.
      box(shoes,inset,s*653,81,f*194,111,131,121,32,9);
      box(shoes,base,s*657,86,f*193,109,111,129,32,6);
      box(shoes,rubber,s*666,50,f*191,98,43,128,30,6);
      box(lid,base,s*676,207,f*193,67,70,124,29,7);
      box(lid,base,s*632,207,f*231,72,70,47,10,6);
      box(lid,base,s*652,224,f*193,115,41,124,33,8);
      box(lid,inset,s*652,239,f*188,106,30,118,30,6);
      box(lid,rib,s*648,251,f*184,89,22,107,26,5);
      box(shoes,rubber,s*700,96,f*146,35,66,32,8,5,'x');
      box(lid,rubber,s*700,200,f*146,35,53,32,8,5,'x');
      box(lid,orange,s*717,201,f*146,5,26,17,4,1,'x');
    }
    for (const x of [113,259,531]) {
      // Short runners on the underside.
      box(tub,inset,s*x,14,0,54,14,387,10,3);
    }
  }
  // Shallow octagonal security plaque with a non-text transit marking.
  box(roof,base,0,241,0,306,15,305,35,5);
  box(roof,rib,0,249,0,273,13,272,31,4);
  box(roof,inset,0,255,0,237,6,231,25,2);
  box(roof,iron,0,258,0,221,5,216,23,1);
  box(roof,rubber,0,261,0,192,4,152,12,1);
  function mark(p,m,outline,y,h=1.2) {
    solid(p,m,[y,y+h].map(v=>outline.map(([x,z])=>[x,v,z])));
  }
  for(const [x,m] of [[-65,orange],[-14,orange],[37,ivory]]) {
    mark(roof,m,[[x+21,-49],[x+52,-49],[x+7,49],[x-24,49]],262.7);
  }
  for(const x of [-85,85]) for(const z of [-89,89]) pin(roof,alloy,x,261,z,5,3,'y',6);
  // A pair of registration tabs on the nose of the case.
  for(const s of [-1,1]) {
    box(roof,inset,s*116,249,206,78,21,28,6,3);
    box(roof,orange,s*116,258,206,56,6,19,4,1);
  }

  // Metal pins stay anchored on the lower body as the lid swings away.
  for(const x of [-535,-230,230,535]) {
    box(hinge,inset,x,112,-250,109,63,21,11,4,'z');
    box(hinge,iron,x,127,-262,96,59,17,8,3,'z');
    box(lid,iron,x,187,-255,50,52,25,7,4,'z');
    pin(hinge,steel,x,160,-264,8,115);
    pin(lid,steel,x,160,-264,17,50,'x',12,2);
    for(const f of [-1,1]) {
      pin(hinge,iron,x+f*40,160,-264,18,26,'x',12,2);
      pin(hinge,alloy,x+f*57,160,-264,9,4,'x',8);
      pin(hinge,steel,x+f*28,113,-271,6,4,'z',6);
    }
  }
  let count=0;
  for(const x of [-535,-260,260,535]) {
    const lever=part('Clasp '+(++count),root,x,92,274);
    box(catches,inset,x,100,247,104,106,26,13,5,'z');
    box(catches,iron,x,111,263,76,81,17,7,3,'z');
    box(lid,inset,x,204,244,99,62,35,10,4,'z');
    box(lid,steel,x,193,263,75,34,22,6,3,'z');
    box(lid,iron,x,206,270,62,16,13,4,2,'z');
    pin(catches,steel,x,92,274,10,95,'x',10,2);
    for(const f of [-1,1]) {
      box(catches,steel,x+f*37,86,267,16,33,30,4,2,'z');
      pin(catches,alloy,x+f*48,92,274,6,4,'x',8);
      pin(catches,alloy,x+f*23,63,261,5,5,'z',6);
    }
    box(lever,iron,x,141,283,55,117,20,9,4,'z');
    box(lever,steel,x,150,292,43,79,10,6,2,'z');
    box(lever,rubber,x,155,298,32,47,5,4,1,'z');
    box(lever,ochre,x,120,296,47,32,10,5,2,'z');
    box(lever,orange,x,122,302,44,25,7,4,2,'z');
    for(const y of [146,155,164]) box(lever,iron,x,y,301,24,4,3);
    pin(lever,alloy,x,186,299,5,3,'z',6);
  }

  // A bowed bail on the long side and a recessed pair of lift grips at the ends.
  for(const s of [-1,1]) {
    box(grip,inset,s*122,103,247,84,95,31,13,5,'z');
    box(grip,iron,s*122,105,266,65,74,21,10,3,'z');
    pin(grip,steel,s*122,108,278,16,77,'x',10,2);
    pin(grip,alloy,s*161,108,278,8,4,'x',8);
    box(grip,iron,s*114,108,307,35,33,78,9,5);
    for(const dy of [-25,25]) pin(grip,alloy,s*144,106+dy,277,5,5,'z',6);
    box(ends,inset,s*694,100,0,26,100,252,15,5,'x');
    for(const f of [-1,1]){
      box(ends,iron,s*713,98,f*90,26,67,45,7,4,'x');
      pin(ends,steel,s*725,101,f*90,14,51,'z',10,2);
      box(ends,iron,s*746,101,f*85,65,27,28,6,4);
      pin(ends,alloy,s*727,77,f*90,5,4,'x',6);
    }
    box(ends,rubber,s*766,101,0,39,39,183,11,5,'z');
    for(const z of [-69,69]) box(ends,base,s*766,101,z,42,42,13,11,2,'z');
    for(let z=-48;z<50;z+=16) box(ends,iron,s*785,101,z,4,22,6);
    box(lid,base,s*694,202,0,19,42,198,8,3,'x');
    box(lid,inset,s*705,202,0,7,31,136,6,2,'x');
    box(lid,ivory,s*709,202,0,3,17,96);
  }
  box(grip,rubber,0,108,340,253,48,45,12,6,'x');
  for(const x of [-98,98]) box(grip,base,x,108,340,15,51,48,13,3,'x');
  for(let i=-4;i<=4;i++) box(grip,iron,i*18,108,362,6,28,4);
  // Small pressure cap between the clasps.
  pin(tub,inset,405,100,249,33,20,'z',12,3);
  pin(tub,steel,405,100,261,25,11,'z',12,2);
  pin(tub,rubber,405,100,269,19,8,'z',10);
  box(tub,orange,405,100,274,21,5,3);
  box(tub,inset,-405,102,247,83,41,10,5,2,'z');
  box(tub,ivory,-405,102,253,65,26,3);
  for(const [x,w] of [[-22,3],[-15,5],[-9,2],[-3,3],[4,6],[11,2],[16,4],[23,2]]) {
    box(tub,base,-405+x,102,255,w,15,2);
  }

  // Continuous foam surface with actual open wells and deeply shaded sides.
  const opening = [[-611,-130],[-593,-148],[271,-148],[291,-128],[291,-112],[582,-112],
                   [608,-86],[608,-26],[584,-2],[324,-2],[302,20],[183,20],[166,42],
                   [165,107],[151,121],[44,121],[34,109],[36,47],[-109,47],[-130,68],
                   [-130,121],[-146,137],[-213,137],[-226,125],[-222,26],[-375,26],
                   [-408,56],[-590,56],[-611,35]];
  const wells=[opening,...[[407,92,380,97],[-434,131,319,75]].map(([x,z,w,d])=>
    oct(w,d,12).map(([u,v])=>[x+u,z+v]))];
  const contour=oct(1292,410,34);
  const as2d=a=>a.map(v=>new T.Vector2(...v));
  const points=[contour,...wells].flat().map(([x,z])=>[x,149,z]);
  const faces=T.ShapeUtils.triangulateShape(as2d(contour),wells.map(as2d));
  for (const [a,b,c] of faces) tri(foam,lining,points[a],points[c],points[b]);
  for(const well of wells) {
    const levels=[80,143,149].map(y=>well.map(([x,z])=>[x,y,z]));
    join(foam,shadow,levels[0],levels[1],true);
    join(foam,padding,levels[1],levels[2],true);
  }
  box(foam,shadow,0,77,0,1282,8,405,32);
  for(const x of [-325,244]){
    const z=x<0?-61:-45;
    box(foam,base,x,83,z,42,5,175,3);
    box(foam,orange,x,86,z-60,38,4,27,2);
  }
  box(liners,lining,0,198,0,1289,17,407,32,3);
  // Low, faceted peaks convey egg-crate foam without a texture.
  for(let i=-16;i<=16;i++) for(let j=-4;j<=4;j++) {
    const x=i*38, z=j*42;
    const peak=(y,w,d)=>oct(w,d,0).map(([a,b])=>[x+a,y,z+b]);
    const tip=peak(169,12,13), foot=peak(191,38,42);
    join(liners,padding,tip,foot);
    tri(liners,lining,tip[0],tip[1],tip[2]);tri(liners,lining,tip[0],tip[2],tip[3]);
  }
  // Cast edges catch small irregular patches of abrasion.
  for (const [x,z,n] of [[-346,-126,21],[-610,83,31],[459,-39,32],[339,97,17],
                        [601,-159,12],[-472,32,24],[199,135,13]]) {
    mark(roof,wear,[[x,z],[x+4,z+3],[x+6,z+n],[x+1,z+n-6]],260.3,.9);
  }

  for (const p of parts) {
    for (const [material,xyz] of p.batches) {
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      geo.computeVertexNormals();
      const n=geo.attributes.normal.array;
      const uv=[];
      for(let i=0;i<xyz.length;i+=3) {
        const a=Math.abs(n[i]),b=Math.abs(n[i+1]),c=Math.abs(n[i+2]);
        const side=a>=b && a>=c;
        const u=side?xyz[i+2]:xyz[i];
        const v=!side && b>=c?xyz[i+2]:xyz[i+1];
        uv.push(.5+u*.58,.5+v*.58);
      }
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      const mesh=new T.Mesh(geo,material);
      mesh.name=p.node.name+' / '+material.name;
      p.node.add(mesh);
    }
  }
  // Centre the closed case including its projecting front grip and rear knuckles.
  for(const child of root.children) child.position.z-=.041;
  return root;
}
