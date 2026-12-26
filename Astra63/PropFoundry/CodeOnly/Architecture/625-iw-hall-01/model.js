import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.40,.21,1];

// Platform canopy casting. Set the foot on y = 0 and the truss bearing at y = 5 m.
// 0.70 m square sole, 3.12 m transverse head along X. Repeat on 4 m centres along Z.
export function createProp(){
  const parts=new THREE.Group(), PI=Math.PI, V=THREE.Vector3;
  const paint=(name,color,metalness=.38,roughness=.39)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const green=paint('Deep teal lead paint',0x255052);
  const light=paint('Sun bleached green arrises',0x427575,.31,.38);
  const shade=paint('Aged paint inside mouldings',0x18393b,.38,.51);
  const iron=paint('Blackened cast iron',0x303c41,.57,.48);
  const trim=paint('Limestone cream pinstriping',0xf0d59e,.18,.39);
  const ochre=paint('Honey ochre lining',0xc78b40,.28,.35);
  const brass=paint('Worn bronze nut faces',0xcb934e,.69,.33);
  const oxide=paint('Red oxide bedding coat',0x8e4730,.27,.53);
  function add(parent,geometry,material,x=0,y=0,z=0){
    const m=new THREE.Mesh(geometry,material);
    m.position.set(x,y,z); parent.add(m);return m;
  }
  function box(m,x,y,z,w,h,d,b=.006,parent=parts){
    return add(parent,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function lathe(m,profile,count=32,parent=parts){
    const curve=profile.map(([y,r])=>new THREE.Vector2(r,y));
    return add(parent,new THREE.LatheGeometry(curve,count),m);
  }
  function bead(y,r,h,m){
    lathe(m,[[y-h/2,r-.017],[y-h*.31,r-.002],[y,r],[y+h*.31,r-.002],[y+h/2,r-.017]]);
  }
  function fastener(p,x,y,z,r,axis=0){
    const cap=new THREE.Group();
    cap.position.set(x,y,z); cap.rotation.x=axis;
    p.add(cap);
    lathe(iron,[[-.004,0],[-.004,r*1.4],[.18*r,r*1.4],[.22*r,0]],12,cap);
    lathe(brass,[[.16*r,0],[.16*r,r],[.84*r,r],[r,.78*r],[r,0]],6,cap);
    lathe(iron,[[.99*r,.44*r],[1.15*r,.44*r],[1.21*r,.32*r],[1.21*r,0]],8,cap);
  }

  // Four holding-down bolts sit clear of the octagonal pedestal.
  box(iron,0,.029,0,.70,.058,.70,.014);
  box(oxide,0,.061,0,.665,.014,.665,.005);
  box(green,0,.082,0,.678,.041,.678,.009);
  for(const x of [-.263,.263])for(const z of [-.263,.263])fastener(parts,x,.102,z,.035);
  lathe(shade,[[.096,0],[.096,.327],[.117,.33],[.132,.323],[.139,.298],
    [.151,.288],[.18,.281],[.21,.279],[.224,.266],[.229,0]],8).rotation.y=PI/8;
  lathe(green,[[.21,0],[.21,.278],[.221,.282],[.248,.282],[.261,.255],[.27,.251],
    [.88,.236],[.902,.241],[.926,.268],[.96,.269],[.968,.255],[.97,0]],8).rotation.y=PI/8;
  for (let i=0;i<8;i++){
    const panel=new THREE.Group();
    panel.rotation.y=PI*i/4;parts.add(panel);
    const relief=new THREE.Group();
    relief.position.set(0,.575,.225);relief.rotation.x=-.023;
    panel.add(relief);
    box(light,0,0,0,.143,.538,.022,.009,relief);
    box(shade,0,0,.01,.113,.50,.012,.005,relief);
    box(green,0,-.002,.017,.092,.465,.009,.004,relief);
  }
  lathe(ochre,[[.227,.27],[.229,.284],[.248,.284],[.25,.272]],8).rotation.y=PI/8;
  lathe(shade,[[.963,0],[.963,.252],[.974,.26],[.988,.26],[.999,.236],[1.004,0]]);
  lathe(green,[[.997,0],[.997,.224],[1.013,.241],[1.03,.241],[1.05,.224],
    [1.071,.196],[1.105,.174],[1.151,.16],[1.169,.16],[1.171,0]]);
  bead(1.015,.249,.034,trim);
  bead(1.054,.227,.019,ochre);
  bead(1.135,.18,.027,light);

  // A taper with sixteen concave channels. Flutes ease out at both turning collars.
  const coords=[],uv=[],index=[],tints=[];
  const levels=[[1.13,.16,0],[1.17,.162,0],[1.20,.162,.25],[1.236,.161,.86],
    [1.278,.16,1],[1.45,.158,1],[2.38,.15,1],[3.16,.144,1],[3.32,.143,.98],
    [3.361,.144,.81],[3.40,.145,.24],[3.418,.145,0],[3.45,.146,0]];
  const slices=96;
  for(let j=0;j<levels.length;j++)for(let i=0;i<=slices;i++){
    const [y,r,h]=levels[j],angle=i/slices*2*PI;
    const valley=[0,.13,.76,1,.76,.13][i%6]*h;
    const rad=r-.0125*valley;
    coords.push(rad*Math.sin(angle),y,rad*Math.cos(angle));
    const value=(1.23-.53*valley)*(1-.12*Math.cos(y*4.8+angle*2));
    tints.push(value,value,value); uv.push(i/slices,(y-1.13)/2.32);
    if(j&&i){
      const a=j*(slices+1)+i;
      index.push(a-slices-2,a-slices-1,a,a-slices-2,a,a-1);
    }
  }
  const shaft=new THREE.BufferGeometry();
  shaft.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
  shaft.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  shaft.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
  shaft.setIndex(index);shaft.computeVertexNormals();
  const fluted=paint('Reeded iron with mineral green highlights',0x356767,.35,.39);
  fluted.vertexColors=true;add(parts,shaft,fluted);
  bead(1.182,.174,.036,trim);bead(3.41,.157,.029,ochre);
  lathe(green,[[3.426,0],[3.426,.147],[3.45,.168],[3.467,.17],[3.49,.151],
    [3.519,.158],[3.566,.199],[3.585,.212],[3.604,.212],[3.62,.194],[3.626,0]]);
  bead(3.469,.176,.029,trim);
  bead(3.586,.218,.03,ochre);
  lathe(shade,[[3.611,0],[3.611,.198],[3.632,.206],[4.664,.184],
    [4.687,.193],[4.753,.234],[4.783,.236],[4.785,0]],8).rotation.y=PI/8;
  for(const k of [-1,1]){
    const face=new THREE.Group();
    if(k<0)face.rotation.y=PI;
    parts.add(face);
    box(green,0,4.162,.184,.17,.974,.037,.016,face);
    box(light,0,4.162,.205,.102,.908,.017,.008,face);
    box(shade,0,4.162,.218,.072,.799,.011,.005,face);
    for(const h of [3.81,4.51])fastener(face,0,h,.223,.022,PI/2);
  }
  bead(4.709,.221,.03,trim);
  bead(4.748,.241,.038,light);

  // The two cast webs have pierced quatrefoils and smaller round lightening holes.
  const baseX=.184, startY=3.60;
  const curveAt=t=>[baseX+1.31*t*t,startY+1.88*t-.648*t*t-1.44*t*t*(1-t)*(1-t)];
  function holePath(x,y,r,petals,extra=0){
    const a=new THREE.Path(),n=petals?48:18;
    for(let i=0;i<=n;i++){
      const t=i%n*2*PI/n,rad=r+extra+(petals ? .026*Math.cos(4*t) : 0);
      const u=x+rad*Math.cos(t),v=y+rad*Math.sin(t);
      if(i)a.lineTo(u,v);else a.moveTo(u,v);
    }
    return a;
  }
  function extrusion(parent,m,shape,depth,z,b=.004){
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:10});
    const p=g.getAttribute('position'),t=g.getAttribute('uv');
    for(let i=0;i<p.count;i++)t.setXY(i,t.getX(i)*.58,(t.getY(i)-3.42)*.58);
    return add(parent,g,m,0,0,z);
  }
  for(const k of [-1,1]){
    const bracket=new THREE.Group();
    if(k<0)bracket.rotation.y=PI;
    parts.add(bracket);
    const shape=new THREE.Shape();
    shape.moveTo(.151,3.62);shape.lineTo(.151,4.867);shape.lineTo(1.494,4.867);
    for(let i=32;i>=0;i--)shape.lineTo(...curveAt(i/32));
    shape.closePath();
    const openings=[[.449,4.59,.163,true],[.296,4.266,.047,false],[.82,4.73,.053,false]];
    for(const [x,y,r,petals] of openings)shape.holes.push(holePath(x,y,r,petals));
    extrusion(bracket,green,shape,.092,-.046,.005);
    for(const [x,y,r,petals] of openings){
      const rim=new THREE.Shape(holePath(x,y,r,petals,petals ? .021 : .013).getPoints());
      rim.holes.push(holePath(x,y,r,petals,.003));
      extrusion(bracket,petals?trim:ochre,rim,.103,-.0515,.0018);
    }
    function rib(bottom,top,z,depth,m){
      const outline=new THREE.Shape();
      function point(i,side){
        const t=i/32,[x,y]=curveAt(t),dx=2.62*t,dy=1.88-1.296*t-2.88*t*(1-t)*(1-2*t);
        const a=side/Math.hypot(dx,dy);
        return [x+a*dy,y-a*dx];
      }
      outline.moveTo(...point(0,bottom));
      for(let i=1;i<=32;i++)outline.lineTo(...point(i,bottom));
      for(let i=32;i>=0;i--)outline.lineTo(...point(i,top));
      outline.closePath();
      extrusion(bracket,m,outline,depth,z,.003);
    }
    rib(-.024,.045,-.092,.184,shade);
    rib(-.013,.027,-.098,.196,light);
    rib(.001,.014,-.102,.204,trim);
    for(const side of [-1,1]){
      for(const [x,y] of [[.262,4.773],[.261,4.404],[.655,4.747],[1.068,4.804]]){
        fastener(bracket,x,y,.047*side,.018,side*PI/2);
      }
    }
    box(green,.191,4.256,0,.042,1.166,.206,.008,bracket);
    box(ochre,.216,4.235,0,.01,1.097,.16,.004,bracket);
    const end=lathe(green,[[4.58,0],[4.59,.027],[4.622,.049],[4.656,.056],
      [4.684,.042],[4.702,.038],[4.75,.05],[4.786,.076],[4.841,.079],[4.842,0]],16,bracket);
    end.position.x=1.422;
    lathe(trim,[[4.677,.04],[4.68,.053],[4.7,.053],[4.705,.04]],16,bracket).position.x=1.422;
  }

  // Top saddle and riveted compression flange remain entirely below the bearing plane.
  box(green,0,4.819,0,.505,.09,.496,.014);
  box(shade,0,4.855,0,3.036,.061,.28,.012);
  box(ochre,0,4.884,0,3.054,.014,.29,.005);
  box(green,0,4.918,0,3.051,.058,.263,.008);
  box(light,0,4.962,0,3.12,.044,.349,.009);
  box(iron,0,4.989,0,3.086,.012,.325,.004);
  box(green,0,4.922,0,.481,.144,.472,.016);
  box(iron,0,4.990,0,.46,.020,.46,.004);
  for(const side of [-1,1]){
    for(const x of [-1.411,-.93,-.46,.46,.93,1.411]){
      fastener(parts,x,4.917,side*.131,.014,side*PI/2);
    }
    fastener(parts,0,4.913,side*.236,.032,side*PI/2);
  }

  parts.updateMatrixWorld(true);
  const batches=new Map(),root=new THREE.Group();
  root.name='Platform canopy | cast iron column';
  parts.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    g.applyMatrix4(o.matrixWorld);
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(g);
  });
  for(const [m,geometries] of batches){
    const mesh=add(root,mergeGeometries(geometries),m);
    mesh.name=m.name;
  }
  return root;
}
