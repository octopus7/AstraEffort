import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Thick rag-board meal chits, 144 x 72 mm. The ticket faces +Y with its
// bottom edge toward +Z. Coordinates in the bindery are in millimetres.
export const view=[.39,1,.81];
// Two freshly printed faces share the same plate with a moving type counter.
function mealPlate(number){
  const canvas=document.createElement('canvas');
  canvas.width=1600; canvas.height=800;
  const c=canvas.getContext('2d');
  const sea='#184949', pine='#153a35', ochre='#b77a36', red='#ae3c26', cream='#f2d99d';
  let seed=number;
  function rnd(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function line(x,y,u,v,ink,w){
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.lineWidth=w; c.strokeStyle=ink; c.stroke();
  }
  function disk(x,y,r,ink,stroke=0){
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2);
    if(stroke){c.strokeStyle=ink; c.lineWidth=stroke; c.stroke();}
    else{c.fillStyle=ink; c.fill();}
  }
  function path(shape,ink,stroke=0){
    const p=new Path2D(shape);
    if(stroke){c.lineWidth=stroke; c.strokeStyle=ink; c.stroke(p);}
    else{c.fillStyle=ink; c.fill(p);}
  }
  function type(text,x,y,width,height,ink,face='Georgia'){
    c.save(); c.translate(x,y); c.textAlign='center'; c.textBaseline='middle';
    c.font='bold '+height+'px '+face+', serif';
    c.scale(width/c.measureText(text).width,1); c.fillStyle=ink; c.fillText(text,0,0);
    c.restore();
  }
  function star(x,y,r,ink){
    c.beginPath();
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8, R=i%2?r*.36:r;
      c.lineTo(x+R*Math.cos(a),y+R*Math.sin(a));
    }
    c.fillStyle=ink; c.fill();
  }
  const tint=c.createLinearGradient(0,0,380,800);
  tint.addColorStop(0,'#e6bd7f');tint.addColorStop(.16,'#f3dcaa');
  tint.addColorStop(.55,'#fae8b8');tint.addColorStop(.9,'#efd2a0');tint.addColorStop(1,'#dfb97f');
  c.fillStyle=tint;c.fillRect(0,0,1600,800);
  // Edge grime and pale wood fibres, laid underneath the letterpress.
  for(let i=0;i<3200;i++){
    const x=rnd()*1600,y=rnd()*800;
    c.globalAlpha=.04+.13*rnd();
    line(x,y,x+2+rnd()*14,y-3+rnd()*5,i%2?'#66492e':'#fffae0',rnd()*2.5);
  }
  c.globalAlpha=1;
  // Counterfoil to the left of the perforation.
  c.save(); c.translate(366,400); c.rotate(-Math.PI/2);
  type('Nº  '+number,0,0,480,65,red,'Courier New');
  line(-320,-39,320,-39,red,4);
  c.restore();
  c.save(); c.translate(57,400); c.rotate(-Math.PI/2);
  type('M E S S    H A L L',0,0,488,45,sea);
  c.restore();
  for(let i=0;i<35;i++) disk(430,26+22*i,5.9,'#774d31');

  // Clipped plate with hollow corners, a negative-ink ribbon, and side dentils.
  path('M555 47 H1472 L1536 111 V301 Q1460 400 1536 499 V689 L1472 753 H555 L492 690 V110Z',sea,13);
  path('M561 67 H1463 L1515 120 V292 Q1440 400 1515 508 V680 L1463 733 H561 L513 682 V118Z',sea,4);
  for(const x of [538,1467])for(let i=0;i<15;i++){
    const y=240+23*i;
    if(x<600||y<320||y>480)star(x,y,8,ochre);
  }
  path('M549 109 H1479 L1452 166 L1479 225 H549 L576 166Z',sea);
  path('M587 123 H1440 M588 210 H1440',cream,3);
  type('HARBOUR  IRON  WORKS',1013,171,764,71,'#ffe6af');
  // Engraved soup bowl in an ochre sunburst.
  const cx=773,cy=417;
  disk(cx,cy,169,red,4);
  for(let j=0;j<72;j++){
    const a=j*Math.PI/36, dx=Math.sin(a),dy=Math.cos(a), r=j%2?146:138;
    line(cx+r*dx,cy+r*dy,cx+161*dx,cy+161*dy,ochre,4);
  }
  disk(cx,cy,130,sea,5);
  path('M665 415 Q680 486 750 499 V512 H796 V499 Q866 486 881 415Z',sea);
  path('M694 434 Q703 460 730 474 M708 438 Q719 458 742 466',cream,5);
  line(661,408,886,408,pine,11); line(739,516,807,516,pine,6);
  for(const x of [738,774,810]){
    c.save(); c.translate(x,0);
    path('M0 393 C-38 362 20 347 -7 321 C36 350 -14 371 0 393',red);
    c.restore();
  }
  type('O N E',1190,331,258,86,red);
  line(950,331,1038,331,red,4); line(1347,331,1430,331,red,4);
  star(975,331,17,red); star(1406,331,17,red);
  type('MEAL',1190,460,485,174,pine);
  line(955,550,1426,550,sea,8);line(990,564,1391,564,sea,3);
  // Serial is set slightly off register, as if stamped after printing.
  line(565,612,1465,612,sea,5);
  type('C A N T E E N',799,665,393,48,sea);
  star(1022,661,18,ochre);
  c.save(); c.translate(1250,662); c.rotate(-.019);
  type('Nº '+number,0,0,360,58,red,'Courier New');c.restore();
  for(const x of [560,1464]) for(const y of [84,716])disk(x,y,9,red);

  // Dry flecks and indented areas break up the large ink solids.
  for(let i=0;i<21500;i++){
    const x=rnd()*1600,y=rnd()*800;
    c.globalAlpha=.06+rnd()*.37;c.fillStyle=i%5===0?'#886440':'#f6ddaa';
    c.fillRect(x,y,1+rnd()*3,1+rnd()*2);
  }
  c.globalAlpha=1;
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  tex.name='Canteen letterpress '+number;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Factory canteen voucher bundle';
  const bound=new THREE.Group();
  bound.name='Bound stock and counterfoils';
  const loose=new THREE.Group();
  loose.name='Redeemable top ticket';
  root.add(bound,loose);

  const V=(...p)=>new THREE.Vector3(...p);
  const batches=new Map();
  function ink(name,color,roughness=.8) {
    return new THREE.MeshStandardMaterial({name,color,roughness});
  }
  function collect(g,m,group=bound){
    g.scale(.001,.001,.001);
    if(!batches.has(group)) batches.set(group,new Map());
    const parts=batches.get(group);
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    g.translate(x,y,z);collect(g,m);
  }
  const binding=ink('Brick red wrapper',0xa33624);
  const back=ink('Burgundy millboard',0x74382b);
  const gold=ink('Old gold pinstripe',0xecba6f,.66);
  const tuck=ink('Wrapper overlap',0x812d1e);
  const paper=[ink('Tea stained edge',0xc69864),ink('Pearl rag stock',0xf2d29e),
    ink('Buff edge',0xdcb984),ink('Apricot pulp',0xda9e75),
    ink('Faded salmon stock',0xc88561),ink('Cream cut edge',0xe5c695)];
  for(const edge of paper)edge.color.multiplyScalar(.74);
  const hemp=ink('Sunlit flax yarn',0xdbac6c);
  const jute=ink('Waxed hemp',0xaf7b48);
  const face=ink('Teal ink on warm ivory',0xf3d99a);
  const next=ink('Second impression',0xecc990);
  if(typeof document!=='undefined'){
    face.color.setHex(0xe0ded8); face.map=mealPlate(24664);
    next.color.setHex(0xd5d6cd); next.map=mealPlate(24665);
  }

  const x=u=>(u-800)*.09,z=v=>(v-400)*.09;
  const fold=x(430), pitch=.448, count=56, start=3.84, total=start+pitch*count;
  // A shallow semicircular die nick at each end and double clipped corners.
  const right=[[1525,0],[1600,75],[1600,352],[1575,358],[1558,376],[1552,400],
    [1558,424],[1575,442],[1600,448],[1600,725],[1525,800]];
  const left=right.map(([u,v])=>[1600-u,800-v]);
  const all=right.concat(left);
  // Fan triangulation of a clipped paper outline. Its top, bottom and cut
  // surfaces have separate normals. UV coordinates register the print with
  // both the nicks and the actual perforated hinge.
  function sheet(contour,base,height,stock,offset=0,yaw=0,group=bound,origin=0){
    const p=[],uv=[];
    function vertex(i,h,tex){
      const [u,v]=contour[i];
      const dx=x(u), dz=z(v);
      const a=dx*Math.cos(yaw)-dz*Math.sin(yaw)+offset-origin;
      const b=dz*Math.cos(yaw)+dx*Math.sin(yaw);
      p.push(a,base+h,b); uv.push(...(tex||[u/1600,1-v/800]));
    }
    const triangles=THREE.ShapeUtils.triangulateShape(contour.map(a=>new THREE.Vector2(...a)),[]);
    for(const [a,b,c] of triangles){
      vertex(c,height); vertex(b,height); vertex(a,height);
      vertex(a,0);vertex(b,0);vertex(c,0);
    }
    for(let i=0;i<contour.length;i++){
      const j=(i+1)%contour.length;
      vertex(i,0,[.18,.004]);vertex(i,height,[.18,.019]);vertex(j,height,[.87,.019]);
      vertex(i,0,[.18,.004]);vertex(j,height,[.87,.019]);vertex(j,0,[.87,.004]);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals(); collect(g,stock,group);
  }
  sheet(all,2.30,1.54,back);
  for(let i=0;i<count-1;i++) {
    const m=i===count-2?next:
      paper[i>16&&i<29?(3+(i%4===1?1:0)):[0,2,1,2,5,5,2,1,5][i%9]];
    sheet(all,start+pitch*i,pitch-.018,m,.29*Math.sin(i*3.7),.009*Math.cos(i*2.17));
  }
  // Keep a thin bridge between the parallel slots of the top perforation.
  const perforations=[];
  for(let i=0;i<35;i++){
    const v=26+22*i;
    perforations.push([430,v-5],[436,v-4],[436,v+4],[430,v+5]);
  }
  sheet([[430,0],[430,800],...left],total-pitch,pitch,face);
  const moving=[[430,0],...right,[430,800],...perforations.reverse()];
  sheet(moving,-pitch,pitch,face,0,0,loose,fold);
  loose.position.set(fold*.001,total*.001,0);

  // Folded red paper band with a pasted seam and ruled edges on both faces.
  const x0=-53;
  const bandWidth=19.4, bandLength=74.0, top=total+.43;
  block(binding,x0,top,0,bandWidth,.89,bandLength,.32);
  block(binding,x0,1.95,0,bandWidth,.77,bandLength,.32);
  for(const s of [-1,1]){
    block(binding,x0,(top+1.95)/2,s*36.65,bandWidth,top-1.95,.7,.21);
    for(const j of [6.95,8.35]){
      const w=j===6.95?.52:.94;
      block(gold,x0+s*j,top+.462,0,w,.045,73.7);
      block(gold,x0+s*j,1.55,0,w,.045,73.6);
      for (const d of [-1,1])block(gold,x0+s*j,(top+1.95)/2,d*37.02,w,top-1.95,.044);
    }
  }
  block(tuck,x0,1.44,-16,bandWidth,.31,6.3,.13);
  block(tuck,x0,top+.47,-19,12,.06,.9);
  block(tuck,x0,top+.47,19,12,.06,.9);

  // Two-ply parcel string. Each strand follows a genuine helix around the
  // bindery path, including the turns below the packet and overhand knot.
  function cord(points,segments,twists,radius=.61){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    const frame=curve.computeFrenetFrames(segments,false);
    for(let k=0;k<2;k++){
      const path=[];
      for(let i=0;i<=segments;i++){
        const a=Math.PI*(2*twists*i/segments+k);
        path.push(curve.getPointAt(i/segments)
          .addScaledVector(frame.normals[i],radius*.74*Math.cos(a))
          .addScaledVector(frame.binormals[i],radius*.74*Math.sin(a)));
      }
      collect(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),segments,radius,5,false),k?jute:hemp);
    }
  }
  const C=top+1.53;
  for(const s of [-1,1]){
    const a=x0+s*1.6,b=x0+s*2.45;
    cord([[x0,C+.71,0],[b,C,-15],[a,C,-34.6],[a,C-.6,-37.1],[a,C-2.5,-38],
      [a,3.1,-38],[a,1.43,-37.23],[a,1.1,-34],[b,1.1,-5],[a,1.1,34],
      [a,1.43,37.23],[a,3.3,38],[b,C-2,38],[b,C-.39,37.3],
      [b,C,34.3],[b,C,12],[a,C+.41,4],[x0,C+1.75,0]],170,27);
  }
  cord([[-52,C+.79,4],[-49,C+1.6,1.1],[-51,C+3.65,-.92],[-56,C+3.18,-1.2],
    [-57,C+1.45,.73],[-55,C+.52,2.9],[-51.27,C+1.98,3.33],[-48,C+2.6,5.5],
    [-44.2,C+1.33,10],[-42.5,C+.48,14.8]],48,6.5);
  cord([[-54,C+.17,-3.8],[-52,C+1.95,-3.1],[-53,C+4,-1],[-53.74,C+3.62,2],
    [-52.3,C+1.31,2.52],[-49.2,C+.89,-1.2],[-46.8,C+1.33,-5.8],
    [-45,C+.51,-12.2],[-48,C+.45,-19.4]],49,6.5);
  for(const [a,b,d] of [[-42.5,14.8,1],[-48,-19.4,-1]])for(const s of [-1,1,0]){
    const path=new THREE.CatmullRomCurve3([V(a,C+.46,b),V(a+.37*s,C+.42+.25*s,b+1.83*d),
      V(a+1.52*s,C-.15+.27*s,b+d*(4.3+s))]);
    collect(new THREE.TubeGeometry(path,5,.235,5,false),s===0?hemp:jute);
  }
  for(const [group,parts] of batches) for(const [material,list] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(list),material);
    mesh.name=material.name; group.add(mesh);
  }
  // Put the lowest fibre precisely on the resting plane.
  const dy=new THREE.Box3().setFromObject(root,true).min.y;
  for(const child of root.children) child.position.y-=dy;
  return root;
}

// A cashier can lift the free leaf at the row of perforations.
export function setState(root,active){
  root.getObjectByName('Redeemable top ticket').rotation.z=active ? .31 : 0;
}
