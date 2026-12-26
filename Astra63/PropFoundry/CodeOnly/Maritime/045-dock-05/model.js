import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.47, .29, 1];

export function createProp() {
  const model = new THREE.Group(), frame = new THREE.Group();
  model.name = 'Breakwater lighthouse';
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const TAU = Math.PI * 2;
  let seed = 45;
  const dice = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  function mat(name, color, metalness = 0, roughness = .72, extra = {}) {
    return new THREE.MeshStandardMaterial({name, color, roughness, metalness, ...extra});
  }

  // Flaked limewash, the underlying block courses and rain running down the batter.
  function paint(name, tone, h) {
    const m = mat(name, tone, 0, .92);
    if (typeof document === 'undefined') return m;
    const canvas = document.createElement('canvas');
    const w = canvas.width = 1536;
    canvas.height = h;
    const c = canvas.getContext('2d');
    c.fillStyle = tone;
    c.fillRect(0, 0, w, h);
    const wash = c.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,'rgba(69,45,35,.2)');
    wash.addColorStop(.12,'rgba(69,45,35,.00)');
    wash.addColorStop(.8,'rgba(255,231,192,.06)');
    wash.addColorStop(1,'rgba(104,73,38,.19)');
    c.fillStyle = wash;
    c.fillRect(0,0,w,h);
    for (let j=0;j<h/41;j++) {
      for (let i=-1;i<18;i++) {
        const x = w/18*(i+(j%2)/2);
        c.fillStyle = dice()>.5 ? 'rgba(102,63,42,.045)' : 'rgba(255,249,211,.052)';
        c.fillRect(x,j*41,86,40);
        c.fillStyle = 'rgba(94,56,41,.045)';
        c.fillRect(x,j*41,85,1.3);
        c.fillRect(x,j*41,1.3,41);
      }
    }
    for (let i=0;i<4700;i++) {
      const x=dice()*w, y=dice()*h;
      c.fillStyle = dice()<.42 ? 'rgba(107,69,47,.069)' : 'rgba(255,249,210,.074)';
      for(let k=0;k<6;k++) c.fillRect(x+dice()*6,y+dice()*6,dice()*4,1+dice()*3);
    }
    for (let i=0;i<285;i++) {
      const x=dice()*w, len=3+dice()**3*110;
      const drip = c.createLinearGradient(0,0,0,len);
      drip.addColorStop(0,'rgba(108,69,40,.12)');
      drip.addColorStop(1,'rgba(109,75,53,0)');
      c.fillStyle=drip;
      c.fillRect(x,0,1+dice()*6,len);
    }
    m.color.set('#ffffff');
    m.map = new THREE.CanvasTexture(canvas);
    m.map.colorSpace = THREE.SRGBColorSpace;
    m.map.wrapS = THREE.RepeatWrapping;
    return m;
  }
  const white = paint('Shell lime plaster','#f0e2c4',450);
  const red = paint('Vermilion daymark','#b83929',320);
  const crown = paint('Upper limewash','#f3e5c8',320);
  const mortar = mat('Recessed cement pointing','#746f64');
  const blocks = ['#ae9d82','#b3a58d','#a69986','#b7ab96','#c0af94'].map((v,i)=>mat('Coastal granite '+(i+1),v));
  const stone = mat('Buff limestone dressings','#e2caa4');
  const coping = mat('Salt stained coping','#cbb799');
  const iron = mat('Deep blue green painted iron','#224044',.42,.42);
  const sea = mat('Enamelled iron fittings','#315859',.35,.43);
  const gold = mat('Honey brass hardware','#db9a42',.69,.31);
  const copper = mat('Aged copper seams','#34665e',.52,.45);
  const roof = mat('Weathered copper roof','#4a9081',.4,.56);
  const black = mat('Blackened recesses','#232d30',.11,.62);
  const oak = mat('Oiled quarter sawn oak','#99512d',.03,.56);
  const teak = mat('Old teak stile','#6e341e',.07,.62);
  const glass = mat('Cobalt window glass','#205765',.43,.17);
  const clear = mat('Lantern room glazing','#a1d4d2',.15,.11,{transparent:true,opacity:.15,depthWrite:false});
  const prism = mat('Amber Fresnel annuli','#ffcf65',.18,.18,{emissive:0xe08a23,emissiveIntensity:.72});
  const lamp = mat('Milk glass oil mantle','#fff6c3',.05,.2,{emissive:0xffd680,emissiveIntensity:1.3});

  let parent = frame;
  function place(g,m,x=0,y=0,z=0) {
    const o=new THREE.Mesh(g,m);
    parent.add(o);
    o.position.set(x,y,z);
    return o;
  }
  function at(angle,r,y,fn) {
    const prev = parent;
    const p = new THREE.Group();
    prev.add(p);
    p.rotation.y=angle;
    p.position.set(r*Math.sin(angle),y,r*Math.cos(angle));
    parent=p;
    fn();
    parent=prev;
  }
  function box(m,x,y,z,w,h,d) {
    return place(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function turn(m,p,n=48,a=0,length=TAU) {
    return place(new THREE.LatheGeometry(p.map(([r,y])=>new THREE.Vector2(r,y)),n,a,length),m);
  }
  function drum(m,r,y0,y1,bevel=.018,n=48) {
    return turn(m,[[0,y0],[r-bevel,y0],[r,y0+bevel],[r,y1-bevel],[r-bevel,y1],[0,y1]],n);
  }
  function rod(m,a,b,r,n=8) {
    const u=V(...a), v=V(...b), center=u.clone().lerp(v,.5);
    const o=place(new THREE.CylinderGeometry(r,r,u.distanceTo(v),n),m,...center.toArray());
    o.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());
    return o;
  }
  function bead(m,x,y,z,r,n=10) {
    return place(r<.03 ? new THREE.OctahedronGeometry(r) : new THREE.SphereGeometry(r,n,4),m,x,y,z);
  }
  function rim(m,r,t,y,n=48) {
    place(new THREE.TorusGeometry(r,t,5,n),m,0,y).rotation.x=Math.PI/2;
  }
  function extrude(m,shape,z,d,b=.01) {
    return place(new THREE.ExtrudeGeometry(shape,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:8}),m,0,0,z);
  }

  // The foundation stones have individual recessed joints and splayed top faces.
  drum(mortar,2.44,.08,1.5,.025);
  turn(blocks[2],[[0,0],[2.64,0],[2.7,.065],[2.7,.25],[2.63,.33],[2.53,.33]],64);
  for(let row=0;row<3;row++) {
    const y=.33+row*.379, r=2.602-row*.052;
    for(let i=0;i<18;i++) {
      const a=(i+row*.5)*TAU/18;
      const b = a + .006, s=TAU/18-.012;
      const p=[[2.39,y],[r-.023,y],[r,y+.026],[r-.039,y+.34],[r-.07,y+.366],[2.39,y+.366]];
      const m=blocks[Math.floor(dice()*blocks.length)];
      turn(m,p,4,b,s);
      for(const side of [b,b+s]) {
        const end=new THREE.Shape(p.map(([radius,height])=>new THREE.Vector2(radius,height)));
        const face=place(new THREE.ShapeGeometry(end),m);
        face.rotation.y=side-Math.PI/2;
        if(side===b+s) {
          face.geometry.setIndex(Array.from(face.geometry.index.array).reverse());
          face.geometry.computeVertexNormals();
        }
      }
    }
  }
  turn(coping,[[2.32,1.44],[2.46,1.44],[2.5,1.48],[2.5,1.56],[2.45,1.61],[2.28,1.65],[0,1.65]]);
  const radius=y=>2.34-(y-1.6)*.083;
  for(const [m,b,t] of [[white,1.61,5.58],[red,5.58,8.1],[crown,8.1,10.59]]) {
    const g=new THREE.CylinderGeometry(radius(t),radius(b),t-b,64,1,true);
    place(g,m,0,(b+t)*.5).rotation.y=Math.PI;
  }

  // Cut stone stair and a recessed arched door with a leaded fanlight.
  for(let i=0;i<3;i++) {
    const w=1.96-.11*i, y=i*.185, z=3.54-.308*i;
    const step = new THREE.Shape();
    step.moveTo(-w/2,2.15);
    step.lineTo(-w/2,z-.11);
    step.lineTo(-w/2+.11,z);
    step.lineTo(w/2-.11,z);
    step.lineTo(w/2,z-.11);
    step.lineTo(w/2,2.15);
    step.closePath();
    const tread=extrude(i===1?coping:blocks[4],step,0,.14,.02);
    tread.rotation.x=Math.PI/2;
    tread.position.y=y+.16;
  }
  at(0,2.05,.547,()=>{
    function arch(m,r,h,z,d) {
      const s=new THREE.Shape();
      s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h);
      s.absarc(0,h,r,0,Math.PI,false);s.closePath();
      extrude(m,s,z,d,.018);
    }
    arch(black,.736,1.756,0,.532);
    arch(iron,.608,1.75,.53,.052);
    arch(glass,.505,1.75,.584,.025);
    for(let i=-2;i<=2;i++) {
      const a=i*Math.PI/6;
      rod(gold,[0,1.74,.62],[.484*Math.sin(a),1.74+.484*Math.cos(a),.62],.016);
    }
    for(let i=0;i<6;i++) box(i%2?teak:oak,-.419+i*.168,.865,.614,.162,1.66,.063);
    for(const x of [-.49,.49]) box(teak,x,.869,.652,.084,1.728,.075);
    for(const y of [.088,.85,1.67]) box(oak,0,y,.656,1.02,.118,.082);
    for(const y of [.32,1.42]) {
      box(iron,-.318,y,.687,.382,.064,.052);
      rod(iron,[-.515,y-.065,.714],[-.515,y+.065,.714],.036);
      for(const x of [-.38,-.17]) bead(gold,x,y,.715,.023,6);
    }
    box(iron,.346,.925,.682,.106,.272,.032);
    bead(gold,.346,.954,.754,.073);
    box(iron,0,1.747,.628,1.185,.085,.134);
    for(const side of [-1,1]) {
      for(let i=0;i<5;i++) box(i%2?coping:stone,.739*side,.175+.35*i,.265,.266,.336,.716);
      box(stone,.737*side,1.715,.264,.346,.138,.81);
    }
    for(let i=0;i<9;i++) {
      const a=i*Math.PI/9+.012, b=(i+1)*Math.PI/9-.012;
      const r=i===4?.983:.873;
      const voussoir=new THREE.Shape();
      voussoir.absarc(0,1.75,r,a,b,false);
      voussoir.absarc(0,1.75,.61,b,a,true);
      voussoir.closePath();
      extrude(i%2===0?stone:coping,voussoir,-.08,i===4?.81:.702,.008);
    }
  });

  for(const [angle,heights] of [[0,[4.36,9.28]],[1.25,[3.31,6.88]],[-1.25,[3.31,6.88]],[2.53,[4.36,9.28]],[-2.53,[4.36,9.28]],[Math.PI,[6.88]]]) {
    for(const h of heights) at(angle,radius(h)-.085,h,()=>{
      const panel = h>5.6&&h<8.1?stone:coping;
      const disc=(m,r,z,d)=>rod(m,[0,0,z],[0,0,z+d],r,20);
      disc(panel,.474,-.12,.248);
      disc(iron,.384,.121,.104);
      disc(glass,.286,.223,.022);
      place(new THREE.TorusGeometry(.302,.026,5,20),gold,0,0,.242);
      for(const a of [-1,1]) {
        box(iron,a*.104,0,.254,.03,.535,.035);
        for(const b of [-1,1]) bead(gold,.243*a,.243*b,.227,.019,6);
      }
      box(iron,0,0,.256,.58,.034,.041);
      box(stone,0,-.429,.091,.849,.104,.29);
    });
  }
  // Cast brackets, beaded cornice, gallery planking and two continuous guard rails.
  turn(coping,[[0,10.51],[1.62,10.51],[1.73,10.58],[1.73,10.67],[1.68,10.71],[1.68,11.08],[0,11.08]]);
  for(let i=0;i<16;i++) at(TAU*i/16,1.641,0,()=>{
    const section=new THREE.Shape();
    section.moveTo(0,10.57);
    section.lineTo(.1,10.57);
    section.quadraticCurveTo(.19,10.897,.58,11.002);
    section.lineTo(.58,11.13);section.lineTo(0,11.13);section.closePath();
    extrude(sea,section,-.071,.142,.019).rotation.y=-Math.PI/2;
  });
  turn(iron,[[0,11.034],[2.163,11.034],[2.25,11.086],[2.25,11.148],[2.394,11.148],[2.445,11.22],[2.445,11.364],[2.407,11.398],[0,11.398]],64);
  turn(stone,[[2.44,11.235],[2.453,11.25],[2.453,11.315],[2.44,11.334]],64);
  for(const y of [11.812,12.336]) rim(iron,2.311,.042,y,48);
  for(let i=0;i<24;i++) at(TAU*i/24,2.311,0,()=>{
    rod(iron,[0,11.386,0],[0,12.35,0],.039,6);
    rod(sea,[0,11.399,0],[0,11.524,0],.073,6);
    bead(i%3===0?gold:iron,0,12.343,0,.06,8);
  });

  // Twelve glazed lights around a stepped annular Fresnel optic.
  drum(sea,1.448,11.392,12.042,.042,36);
  drum(iron,1.532,11.44,11.565,.026,40);
  drum(iron,1.49,11.96,12.092,.02,40);
  rim(gold,1.454,.026,11.9);
  drum(gold,.66,12.09,12.215,.035,24);
  drum(iron,.48,12.207,12.342,.028,24);
  const lens = [[0,12.314],[.417,12.314]];
  for(let i=0;i<10;i++) {
    const y=12.337+i*.128, r=.688-Math.pow((i-4.5)/5,2)*.18;
    lens.push([r-.077,y],[r,y+.037],[r-.003,y+.074]);
  }
  lens.push([.4,13.64],[0,13.64]);
  turn(prism,lens,28);
  turn(lamp,[[.655,12.786],[.71,12.831],[.742,12.97],[.71,13.117],[.653,13.161]],32);
  drum(gold,.557,13.607,13.685,.019,24);
  rod(iron,[0,13.7,0],[0,14,0],.235,20);
  place(new THREE.CylinderGeometry(1.331,1.331,1.814,12,1,true),clear,0,12.98);
  for(let i=0;i<12;i++) at(TAU*i/12,1.339,0,()=>{
    box(iron,0,12.994,0,.081,1.861,.108);
    for(const y of [12.15,13.824]) box(sea,0,y,0,.123,.132,.15);
    rod(sea,[0,12.1,0],[.672,13.874,-.179],.019,6);
  });
  drum(iron,1.456,13.856,14.022,.028,48);
  drum(copper,1.625,14.01,14.126,.035,48);
  const dome=[[1.598,14.115],[1.398,14.222],[1.232,14.455],[.985,14.701],[.629,14.892],[.324,14.974],[.207,15.031],[0,15.031]];
  turn(roof,dome,48);
  for(let i=0;i<12;i++) at(TAU*i/12,0,0,()=>{
    for(let j=1;j<dome.length-1;j++){
      const [r0,y0]=dome[j-1], [r1,y1]=dome[j];
      rod(copper,[0,y0,r0],[0,y1,r1],.026,5);
    }
  });
  drum(copper,.262,14.982,15.136,.03,20);
  turn(gold,[[.132,15.1],[.19,15.176],[.204,15.258],[.163,15.353],[.079,15.388],[.05,15.458],[.012,15.99],[0,16.008]],16);
  // Wind arrow on the air terminal.
  at(-.36,0,0,()=>{
    rod(gold,[-.81,15.62,0],[.73,15.62,0],.028);
    const tip=new THREE.Shape([[-.97,15.62],[-.602,15.752],[-.684,15.62],[-.602,15.486]].map(p=>new THREE.Vector2(...p)));
    const vane=new THREE.Shape([[.37,15.62],[.61,15.789],[.878,15.789],[.77,15.62],[.878,15.45],[.61,15.45]].map(p=>new THREE.Vector2(...p)));
    extrude(gold,tip,-.014,.028,.006);
    extrude(gold,vane,-.014,.028,.006);
  });
  frame.updateMatrixWorld(true);
  const bins = new Map();
  frame.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    g.applyMatrix4(o.matrixWorld);
    if(!bins.has(o.material)) bins.set(o.material,[]);
    bins.get(o.material).push(g);
  });
  for (const [m,parts] of bins) {
    const o=new THREE.Mesh(mergeGeometries(parts),m);
    o.name=m.name;
    model.add(o);
  }
  return model;
}
