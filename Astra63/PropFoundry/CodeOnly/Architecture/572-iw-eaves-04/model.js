import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[3.75,.64,1];

// A 4 m eaves run along X. The open lip is at y=0, street toward +Z.
// The bowl OD is 180 mm. Both sockets stop flush at x=±2 m.
// Seat the fascia against the rear of the cast shoes at z=-0.161 m.
export function createProp() {
  const root = new THREE.Group(), parts = new Map(), pi = Math.PI;
  const mat = (name,color,roughness=.55,metalness=.46,map=null) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const V=(...a)=>new THREE.Vector3(...a);
  function add(m,g,x=0,y=0,z=0,rotation) {
    if(rotation?.isQuaternion)g.applyQuaternion(rotation);
    else if (rotation) g.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]);
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function flush(parent=root) {
    for(const [m,gs] of parts) {
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      parent.add(mesh);
    }
    parts.clear();
  }

  root.name='Half-round cast iron eaves gutter';
  // Longitudinal rain wash in the trough and flecks of red oxide in the paint.
  function weather(wet) {
    if(typeof document==='undefined')return null;
    let seed=wet?9241:762;
    const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const c=document.createElement('canvas'),w=c.width=1536,h=c.height=144;
    const ctx=c.getContext('2d');
    const gradient=ctx.createLinearGradient(0,0,0,h);
    for(const [at,inside,outside] of [
        [0,'#d5b59a','#a9937e'],[.13,'#ebece3','#fdfcf9'],[.39,'#e0dfcf','#eee9dc'],
        [.50,'#b2a091','#d2cabb'],[.61,'#e9e1cf','#efece5'],[.90,'#eceee5','#fdfcf8'],[1,'#ceb69a','#ad977c']])
      gradient.addColorStop(at,wet?inside:outside);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    for(let i=0;i<6500;i++) {
      const x=rnd()*w,y=rnd()*h;
      ctx.fillStyle=i%3?'rgba(67,43,23,.13)':'rgba(255,250,215,.18)';
      ctx.fillRect(x,y,rnd()*(wet?7:2),rnd()*(wet?1.5:5));
    }
    for(let i=0;i<260;i++) {
      const x=rnd()*w,y=wet?h*(.44+rnd()*.12):rnd()*h;
      ctx.fillStyle='rgba(128,72,28,.23)';
      ctx.beginPath();ctx.ellipse(x,y,rnd()*(wet?14:3)+1,1+rnd()*2,rnd()*.2,0,pi*2);ctx.fill();
    }
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
    return map;
  }
  const body=mat('Bottle green iron enamel','#286361',.49,.40,weather(false));
  const inside=mat('Rain washed cast iron','#80928b',.59,.51,weather(true));
  const bead=mat('Edge enamel','#52837a',.48,.47);
  const steel=mat('Galvanized cut edges','#98a5a4',.45,.65);
  const black=mat('Graphite socket packing','#283438',.65,.26);
  const shoe=mat('Foundry blue brackets','#394e5a',.44,.53);
  const red=mat('Red oxide saddle straps','#a95431',.57,.40);
  const brass=mat('Rubbed bronze screws','#d69850',.39,.65);
  const oxide=mat('Aged copper clips','#a76c43',.47,.57);
  const X=[0,0,-pi/2],Z=[pi/2,0,0];
  function box(m,x,y,z,w,h,d,r=.002) {
    add(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function rivet(m,x,y,z,r,d,rot=Z,n=8){
    add(m,new THREE.CylinderGeometry(r,r,d,n),x,y,z,rot);
  }
  // Turn half of the section around X. Separate inner skin, outer skin
  // and exposed cut faces allow the section to remain open at either end.
  function turn(m,profile,n=28,full=false,y=0,z=0,paint=false) {
    const g=new THREE.LatheGeometry(profile.map(([x,r])=>new THREE.Vector2(r,x)),n,0,full?pi*2:pi);
    g.rotateZ(-pi/2);
    if(paint) {
      const uv=g.attributes.uv,p=g.attributes.position;
      for(let i=0;i<uv.count;i++) uv.setXY(i,p.getX(i)/4+.5,uv.getX(i));
    }
    add(m,g,0,y,z);
  }
  turn(body,[[-2,.09],[2,.09]],32,false,0,0,true);
  turn(inside,[[2,.077],[-2,.077]],32,false,0,0,true);
  for(const side of [-1,1]) {
    const z=side*.0805;
    turn(bead,[[-2,.0095],[2,.0095]],14,true,.001,z);
    turn(bead,[[-2,.003],[2,.003]],8,true,-.025,side*.086);
    // Beaded sockets at the repeating seam show a real annular end section.
    const end=[[1.923,.089],[1.923,.097],[1.928,.101],[1.94,.101],[1.943,.097],
      [1.99,.097],[1.994,.10],[2,.10],[2,.09]];
    turn(shoe,side===1?end:end.map(([x,r])=>[-x,r]).reverse());
    turn(steel,[[2*side,side===1?.09:.077],[2*side,side===1?.077:.09]],32);
    for(const s of [-1,1]){
      rivet(steel,side*1.998,.001,s*.0805,.0095,.004,X,14);
      rivet(steel,side*1.998,-.025,s*.086,.003,.004,X);
      box(shoe,side*1.9615,.0005,s*.09,.077,.018,.023);
      box(oxide,side*1.943,.007,s*.085,.026,.015,.026);
      rivet(brass,side*1.943,.016,s*.085,.008,.005,[0,0,0],6);
    }
  }
  // Socket and spigot coupling between the two 2 m castings.
  turn(black,[[-.089,.089],[-.089,.094],[.089,.094],[.089,.089]]);
  turn(shoe,[[-.082,.092],[-.082,.101],[-.076,.105],[-.062,.105],
    [-.058,.10],[.058,.10],[.062,.105],[.076,.105],[.082,.101],[.082,.092]]);
  turn(oxide,[[-.016,.10],[-.013,.103],[.013,.103],[.016,.10]]);
  for(const s of [-1,1]) {
    box(shoe,0,.0005,s*.089,.162,.025,.026,.004);
    for(const x of [-.047,.047]) {
      box(oxide,x,.008,s*.09,.033,.02,.031,.003);
      rivet(brass,x,.021,s*.09,.011,.009,[0,0,0],6);
    }
  }
  // Pierced, curved corbel. The foot is set into a backplate; the narrow
  // web follows the underside of the saddle without obstructing the bowl.
  function brace(x) {
    const shape=new THREE.Shape();
    shape.moveTo(.149,-.068);shape.lineTo(.034,-.084);
    shape.lineTo(-.051,-.074);
    shape.quadraticCurveTo(-.065,-.098,-.009,-.114);
    shape.bezierCurveTo(.078,-.135,.091,-.174,.121,-.224);
    shape.lineTo(.149,-.224);shape.closePath();
    const window=new THREE.Path();
    window.moveTo(.122,-.100);
    window.lineTo(.122,-.169);
    window.quadraticCurveTo(.102,-.127,.041,-.103);
    window.lineTo(.122,-.100);
    shape.holes.push(window);
    const g=new THREE.ExtrudeGeometry(shape,{depth:.024,bevelEnabled:true,bevelThickness:.002,
        bevelSize:.002,bevelSegments:1,curveSegments:6});
    add(shoe,g,x-.012,0,0,[0,pi/2,0]);
    box(shoe,x,-.122,-.149,.078,.284,.024,.006);
    box(shoe,x,-.062,-.116,.054,.044,.052,.005);
    for(const y of [-.011,-.24]) {
      rivet(oxide,x,y,-.134,.021,.008,Z,12);
      rivet(brass,x,y,-.126,.012,.013,Z,6);
      rivet(steel,x,y,-.159,.012,.005,Z,8);
    }
    // Rolled saddle lip and two clamp ears over the rim.
    turn(red,[[x-.031,.089],[x-.031,.098],[x-.027,.102],
      [x+.027,.102],[x+.031,.098],[x+.031,.089]],24);
    for(const s of [-1,1]) {
      box(red,x,.002,s*.096,.061,.029,.016,.004);
      box(oxide,x,.013,s*.086,.047,.011,.033,.003);
      rivet(brass,x,.021,s*.086,.01,.007,[0,0,0],6);
    }
    rivet(brass,x,-.028,.100,.012,.009,Z,8);
    rivet(oxide,x,-.101,.004,.014,.041,X,10);
    for(const dx of [-.022,.022]) rivet(brass,x+dx,-.101,.004,.009,.006,X,6);
  }
  for(let j=0;j<6;j++) brace((j-2.5)*2/3);
  flush();
  return root;
}
