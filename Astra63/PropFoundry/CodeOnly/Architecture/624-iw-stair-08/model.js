import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Landing entrance, centered on the lift axis at finished floor y=0. Lobby faces +Z.
// 1.20 x 2.30 m clear masonry opening above the 20 mm sill. Fits a 2 m wall module.
// Dimensions for the ironwork below are in millimetres.
export const view=[.305,.171,1];
const bays=6,rows=4,start=-568,closedPitch=187,openPitch=36;
const armLength=Math.hypot(closedPitch,492);

export function setState(root,active){
  const pitch=active?openPitch:closedPitch;
  const angle=Math.asin(pitch/armLength);
  root.traverse(a=>{
    const {post,pair,arm}=a.userData;
    if(post!==undefined)a.position.x=start+post*pitch;
    if(pair!==undefined)a.position.x=start+(pair+.5)*pitch;
    if(arm!==undefined)a.rotation.z=arm*angle;
  });
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Lift landing • folding lattice gate';
  root.scale.setScalar(.001);
  const pi=Math.PI;
  const surface=(name,color,roughness,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const casing=surface('Dark teal baked lacquer',0x255052,.33,.33);
  const bead=surface('Polished green mouldings',0x367471,.33,.34);
  const graphite=surface('Blackened roller channels',0x192931,.54,.63);
  const iron=surface('Oiled wrought iron',0x48616b,.4,.61);
  const shine=surface('Wear on moving links',0x63848b,.36,.57);
  const brass=surface('Polished brass trim',0xd69b44,.29,.71);
  const patina=surface('Dark cast bronze',0x965528,.49,.64);
  const ivory=surface('Ivory porcelain',0xf9dfad,.26,.08);
  const red=surface('Oxide red enamel',0xab3927,.26,.22);
  const rubber=surface('Guide pads',0x251f1b,.8);
  function group(name,parent=root,x=0,y=0,z=0){
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
  }
  const frame=group('Cast surround and sill'),leaf=group('Concertina grille');
  function add(parent,m,geo,x=0,y=0,z=0){
    const a=new THREE.Mesh(geo,m);a.position.set(x,y,z);parent.add(a);return a;
  }
  function box(p,m,x,y,z,w,h,d,r=2){
    return add(p,m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function stud(p,m,x,y,z,r,d=6,n=12){
    const a=add(p,m,new THREE.CylinderGeometry(r*.82,r,d,n),x,y,z);
    a.rotation.x=pi/2;
    return a;
  }
  function wire(p,m,coordinates,r,n=12){
    const curve=new THREE.CatmullRomCurve3(coordinates.map(v=>new THREE.Vector3(...v)));
    return add(p,m,new THREE.TubeGeometry(curve,n,r,8));
  }
  function panel(p,m,shape,x,y,z,d,b=2){
    return add(p,m,new THREE.ExtrudeGeometry(shape,{depth:d,bevelSegments:1,bevelThickness:b,bevelSize:b,curveSegments:12}),x,y,z);
  }
  // Bake rigid pieces by finish while keeping each runner and each pin joint independent.
  function batch(p){
    const bins=new Map();
    for(const a of p.children.slice()){
      if(!a.isMesh)continue;
      a.updateMatrix();
      if(!bins.has(a.material))bins.set(a.material,[]);
      const g=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone();
      bins.get(a.material).push(g.applyMatrix4(a.matrix));
      p.remove(a);
    }
    bins.forEach((geos,m)=>{
      const mesh=add(p,m,mergeGeometries(geos,false));
      mesh.name=m.name;
    });
  }
  // Rebated threshold and guide tracks.
  box(frame,iron,0,10,0,1556,20,277,3);
  for(const s of [-1,1]){
    box(frame,graphite,0,20,s*32,1200,2,22,.8);
    box(frame,brass,0,21,s*61,1200,4,12,1.5);
    box(frame,patina,0,20,s*108,1200,3,6,1);
    box(frame,graphite,0,2329,s*37,1210,20,38,3);
    box(frame,iron,0,2339,s*39,1220,16,51,2);
  }
  // Fluted cast jambs, bolted plinths and stepped lintel.
  for(const s of [-1,1]){
    const x=670*s;
    box(frame,casing,x,1181,0,140,2322,182,5);
    box(frame,bead,x,121,0,154,182,210,6);
    box(frame,graphite,x,38,0,164,40,218,4);
    box(frame,patina,x,65,0,155,12,213);
    box(frame,brass,x,210,0,155,14,212);
    box(frame,casing,x,238,0,148,43,204,5);
    box(frame,bead,x,2190,0,144,50,200,5);
    box(frame,brass,x,2221,0,151,13,203);
    box(frame,casing,x,2274,0,158,92,214,4);
    box(frame,graphite,596*s,1171,0,10,2280,56);
    for(const f of [-1,1]){
      box(frame,graphite,x,1208,92*f,88,1867,8,2);
      box(frame,bead,x,1208,97*f,71,1845,10,3);
      for(const j of [-1,1]){
        box(frame,brass,x+49*j,1208,99*f,7,1851,9);
        box(frame,casing,x+18*j,1208,103*f,8,1815,5,0);
      }
      box(frame,patina,x,2272,109*f,64,64,10,4).rotation.z=pi/4;
      box(frame,brass,x,2272,116*f,51,51,7,3).rotation.z=pi/4;
      stud(frame,casing,x,2272,121*f,14,7);
      for(const dx of [-45,45])stud(frame,brass,x+dx,133,107*f,8,7,8);
    }
    box(frame,graphite,740*s,1200,0,5,1850,93);
    box(frame,bead,744*s,1200,0,7,1834,76);
    box(frame,casing,x,2430,0,142,214,176,4);
    for(const f of [-1,1]){
      box(frame,bead,x,2438,90*f,102,152,11,4);
      stud(frame,brass,x,2438,100*f,21,9);
    }
  }
  box(frame,casing,0,2354,0,1514,66,210,5);
  box(frame,bead,0,2389,0,1537,20,225,4);
  box(frame,brass,0,2326,0,1545,12,231);
  box(frame,casing,0,2532,0,1532,42,224,4);
  box(frame,patina,0,2554,0,1568,15,234,3);
  box(frame,bead,0,2581,0,1616,42,258,7);
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const x=s*(327+i*49);
      box(frame,iron,x,2456,0,13,116,24);
      box(frame,brass,x,2455,0,32,32,32,4).rotation.z=pi/4;
    }
    box(frame,graphite,s*448,2456,-20,296,9,17);
  }
  // Enamelled mechanical floor indicator in an arched casting.
  function fan(r,drop){
    const shape=new THREE.Shape();
    shape.moveTo(-r,-drop);shape.lineTo(-r,0);shape.absarc(0,0,r,pi,0,true);
    shape.lineTo(r,-drop);shape.closePath();return shape;
  }
  const base=2380;
  panel(frame,casing,fan(305,43),0,base,-105,216,5);
  panel(frame,patina,fan(290,30),0,base,108,15,4);
  panel(frame,brass,fan(280,23),0,base,120,12,4);
  panel(frame,graphite,fan(257,10),0,base,131,10,2);
  function faceMaterial(){
    if(typeof document==='undefined')return ivory;
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const ctx=c.getContext('2d');
    const wash=ctx.createRadialGradient(512,512,50,512,512,520);
    wash.addColorStop(0,'#f5d49e');wash.addColorStop(.78,'#ffedc8');wash.addColorStop(1,'#cf9a60');
    ctx.fillStyle=wash;ctx.fillRect(0,0,1024,512);
    ctx.translate(512,512);
    for(const r of [484,463,298]){
      ctx.beginPath();ctx.arc(0,0,r,pi,pi*2);
      ctx.lineWidth=r===298?6:4;ctx.strokeStyle='#96512c';ctx.stroke();
    }
    ctx.fillStyle='#253234';ctx.font='bold 122px Georgia,serif';ctx.textAlign='center';
    ctx.textBaseline='middle';
    for(let i=-2;i<=2;i++){
      ctx.save();ctx.rotate(i*pi/5);ctx.fillText(String(i+3),0,-378);ctx.restore();
    }
    for(let i=-10;i<=10;i++){
      ctx.save();ctx.rotate(i*pi/22);
      ctx.fillRect(-4,-287,8,i%2?17:36);ctx.restore();
    }
    const m=surface('Numbered lift dial',0xffffff,.36);
    m.map=new THREE.CanvasTexture(c);m.map.colorSpace=THREE.SRGBColorSpace;
    return m;
  }
  const dial=new THREE.ShapeGeometry(fan(248,0),32);
  const {position,uv}=dial.attributes;
  for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/496,position.getY(i)/248);
  add(frame,faceMaterial(),dial,0,base,146);
  const pointer=group('Indicator spindle',root,0,base,150);
  pointer.rotation.z=-pi/5;
  const arrow=new THREE.Shape();
  arrow.moveTo(-9,0);arrow.lineTo(-6,109);arrow.lineTo(-17,109);
  arrow.lineTo(0,164);arrow.lineTo(17,109);arrow.lineTo(6,109);arrow.lineTo(9,0);
  panel(pointer,red,arrow,0,0,0,6,1.5);
  stud(pointer,brass,0,0,8,32,16,24);
  stud(pointer,patina,0,0,19,17,9,16);
  batch(pointer);
  box(frame,casing,0,2360,133,573,33,22,5);
  box(frame,brass,0,2350,145,566,7,9);
  panel(frame,bead,fan(268,17),0,base,-116,13,3);
  for(const s of [-1,1])stud(frame,brass,s*156,2450,-119,12,8);
  // Porcelain landing call button with an enclosed bell and brass key switch.
  box(frame,patina,670,1212,112,117,288,23,9);
  box(frame,brass,670,1212,128,106,273,16,7);
  box(frame,casing,670,1212,138,87,255,10,4);
  for(const y of [1100,1325])stud(frame,brass,670,y,145,6,5,8);
  stud(frame,patina,670,1264,147,36,12,24);
  stud(frame,brass,670,1264,155,33,12,24);
  stud(frame,ivory,670,1264,166,24,14,24);
  stud(frame,brass,670,1159,147,27,14,20);
  stud(frame,graphite,670,1165,155,8,4,12);
  box(frame,graphite,670,1154,156,9,18,5,1);
  batch(frame);
  // Telescoping grille. Each pair pivots about its middle pin. The head and foot
  // pins ride in vertical slots behind the straps, leaving the jamb fixed.
  for(let i=0;i<=bays;i++){
    const post=group(i===bays?'Leading stile and lift lock':'Slotted upright '+i,leaf);
    post.userData.post=i;
    const edge=i===0||i===bays;
    box(post,edge?casing:iron,0,1169,-25,edge?42:21,2220,22,3);
    box(post,edge?bead:iron,0,1169,-38,edge?30:13,2180,7,0);
    if(!edge)for(const y of [617,1167,1717]){
      box(post,patina,0,y,-14,21,79,15,0);
      box(post,brass,0,y,-4,24,22,9,0);
    }
    for(const y of [53,2281]){
      stud(post,patina,0,y,-22,20,12);
      stud(post,brass,0,y,-13,10,5,10);
      box(post,edge?brass:iron,0,y,-23,edge?44:30,40,25,3);
    }
    if(i===bays){
      box(post,casing,10,1172,19,54,2200,54,4);
      box(post,brass,14,1172,47,9,2150,6,2);
      box(post,patina,5,1167,52,77,347,12,5);
      box(post,brass,5,1167,62,65,332,13,5);
      box(post,casing,5,1167,69,48,307,6,2);
      for(const y of [1089,1281])stud(post,brass,5,y,77,18,13);
      wire(post,brass,[[5,1089,76],[4,1095,115],[-5,1114,132],[-5,1256,132],[4,1276,115],[5,1281,76]],12,20);
      box(post,iron,41,1053,14,23,32,28);
      stud(post,brass,5,1044,76,17,10);
      stud(post,rubber,5,1048,82,5,5,10);
      box(post,rubber,5,1041,82,5,10,4,1);
      wire(post,iron,[[5,1090,-30],[5,1095,-83],[5,1275,-83],[5,1281,-30]],10,12);
    }
    batch(post);
  }
  const strapGeometry=new RoundedBoxGeometry(23,armLength+14,9,1,2.8);
  const rivet=new THREE.CylinderGeometry(8.2,10,7,8);
  for(let i=0;i<bays;i++){
    const pair=group('Folding bay '+(i+1),leaf);pair.userData.pair=i;
    for(let j=0;j<rows;j++){
      const y=342+550*j;
      for(const sign of [-1,1]){
        const arm=group('Pivoted strap',pair,0,y,sign*5);
        arm.userData.arm=sign;
        add(arm,sign===1?shine:iron,strapGeometry);
        if(sign===1)for(const s of [-1,1]){
          add(arm,brass,rivet,0,s*armLength/2,8).rotation.x=pi/2;
        }
      }
      stud(pair,patina,0,y,12,18,6,10);
      stud(pair,brass,0,y,18,13,10,10);
      stud(pair,iron,0,y,-12,13,6,8);
    }
    batch(pair);
  }
  setState(root,false);
  return root;
}
