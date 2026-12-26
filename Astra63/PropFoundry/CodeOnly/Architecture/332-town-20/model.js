import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.22,.33,1];

export function createProp() {
  const root = new THREE.Group(), PI = Math.PI, V = THREE.Vector3;
  function finish(name, color, roughness=.63, metalness=0, options={}) {
    return new THREE.MeshStandardMaterial({ name, color, roughness, metalness, ...options });
  }
  function mesh(parent, geo, material, x=0, y=0, z=0) {
    const o = new THREE.Mesh(geo, material);
    o.position.set(x,y,z);
    parent.add(o);
    return o;
  }
  function frame(parent, x=0, y=0, z=0) {
    const o = new THREE.Group();
    o.position.set(x,y,z);
    parent.add(o);
    return o;
  }
  function box(parent,m,x,y,z,w,h,d,r=0) {
    const geo = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    return mesh(parent,geo,m,x,y,z);
  }
  function rod(parent,m,a,b,r,top=r,n=10) {
    const v = new V(...b).sub(new V(...a)), mid = v.clone().multiplyScalar(.5).add(new V(...a));
    const o = mesh(parent,new THREE.CylinderGeometry(top,r,v.length(),n),m,...mid.toArray());
    o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());
    return o;
  }
  function path(parent,m,p,r,n=16,s=6) {
    return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(x=>new V(...x))),n,r,s),m);
  }
  function plaque(parent,m,points,z,d,r=0) {
    const shape = new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:r>0,bevelThickness:r,bevelSize:r,bevelSegments:1}),m,0,0,z);
  }
  // Bake rigid assemblies in model space and batch equal finishes.
  function assemble() {
    root.updateMatrixWorld(true);
    const groups = new Map(), result = new THREE.Group();
    root.traverse(o=>{
      if(!o.isMesh) return;
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
      g.applyMatrix4(o.matrixWorld);
      if(o.material.transparent) {
        mesh(result,g,o.material);
        return;
      }
      if(!groups.has(o.material)) groups.set(o.material,[]);
      groups.get(o.material).push(g);
    });
    for(const [m,gs] of groups) {
      const o=mesh(result,mergeGeometries(gs),m);
      o.name=m.name;
    }
    return result;
  }

  const blue=finish('Harbour blue linseed paint',0x325d70,.52),
        chamfer=finish('Pale blue painted mouldings',0x6896a0,.53),
        navy=finish('Recessed navy joinery',0x1d3949,.68),
        cream=finish('Old ivory paint',0xe4bc80,.62),
        slats=[0x467887,0x406e81,0x4c7f8b,0x3e7383].map((c,i)=>finish('Verdigris blue louvres '+(i+1),c)),
        bronze=finish('Oiled bronze hinges',0x8c512c,.39,.58),
        brass=finish('Bright worn brass',0xe6a64e,.31,.65),
        iron=finish('Blackened steel straps',0x26343b,.36,.56),
        steel=finish('Weathered blue steel',0x536068,.44,.54),
        timber=finish('Exposed oak',0xb8804c,.71),
        recess=finish('Mortise shadow',0x18262d,.92);
  const w=.687, th=.04, h=2.173;
  const angles=[55,-55,24,-24].map(a=>a*PI/180);
  // Hinge centres lie on alternate faces, so the leaves fold without
  // cutting into each other. Paired carriers roll in a straight head track.
  const pivots=[[0,-.246]];
  for(const a of angles) {
    const [x,z]=pivots.at(-1), t=Math.sign(a)*th*2;
    pivots.push([x+w*Math.cos(a)+t*Math.sin(a),z+w*Math.sin(a)-t*Math.cos(a)]);
  }
  const span=pivots.at(-1)[0];
  for(const p of pivots)p[0]-=span/2;
  const pinLevels=[.179,.914,2.042];
  let seed=27191;
  function rand(){
    seed=(seed*16807)%2147483647;
    return seed/2147483647;
  }
  function fastener(p,m,x,y,z,r=.012) {
    rod(p,m,[x,y,z],[x,y,z+.009],r,r*.87,6);
  }
  // Tapered strap hinges with a raised spade tip and peened bolts.
  function strap(p,s,y,side) {
    const f=frame(p,s*w/2,y,side*(th+.014));
    if(side===-1)f.rotation.y=PI;
    const d=-s*side;
    const outline=[[0,.038],[.04,.038],[.054,.027],[.155,.018],[.169,.032],[.222,0],
      [.169,-.032],[.155,-.018],[.054,-.027],[.04,-.038],[0,-.038]];
    plaque(f,iron,outline.map(([x,y])=>[d*x,y]),-.006,.013,.002);
    box(f,iron,d*.054,0,-.011,.085,.052,.019);
    fastener(f,brass,d*.045,0,.008,.011);
    fastener(f,brass,d*.171,0,.008,.01);
    fastener(f,steel,d*.102,0,.008,.0085);
  }
  // Narrow contrasting scars concentrate at the exposed stile edges.
  function chip(p,x,y,z,length,width,hor=false) {
    const f=frame(p,x,y,z); if(hor)f.rotation.z=PI/2;
    const outline=[[0,0],[width,length*.21],[width*.34,length*.46],
      [width*.58,length*.6],[-width*.12,length],[-width*.46,length*.3]];
    plaque(f,timber,outline,0,.0004);
  }
  function leaf(i) {
    const a=angles[i],sign=Math.sign(a);
    const axis=frame(root,pivots[i][0],0,pivots[i][1]);
    axis.rotation.y=-a;
    const p=frame(axis,w/2,0,-sign*th);
    // Mortise and tenon frame with an inset field of tongue-and-groove boards.
    for(const s of [-1,1]){
      if((s===1 && i<3) || (s===-1 && i>0))box(p,navy,s*.336,1.103,-s*sign*.028,.018,h-.052,.034);
      box(p,blue,s*.288,1.103,0,.094,h-.036,.069,.007);
      box(p,chamfer,s*.245,1.103,0,.016,h-.065,.076,.003);
      box(p,navy,s*.233,1.103,0,.017,h-.092,.057);
      for(let j=0;j<6;j++){
        const y=.096+rand()*1.94;
        chip(p,s*(.329-rand()*.009),y,.0346,.012+rand()*.071,.001+rand()*.0038);
      }
    }
    for(const [y,ht] of [[.155,.239],[.914,.188],[2.052,.237]]) {
      box(p,blue,0,y,0,.49,ht,.067,.006);
      for(const side of [-1,1]){
        const f=frame(p,0,0,side*.034);
        if(side<0)f.rotation.y=PI;
        box(f,navy,0,y,0,.435,ht*.44,.008);
        box(f,slats[(i+1)%4],0,y,.005,.41,ht*.34,.008);
        box(f,cream,0,y,.012,.048,.048,.009).rotation.z=PI/4;
        box(f,blue,0,y,.018,.031,.031,.009).rotation.z=PI/4;
      }
    }
    box(p,navy,0,.548,0,.485,.572,.026);
    for(let j=-2;j<=2;j++) {
      const x=.09*j;
      box(p,slats[(j+i+2)%4],x,.548,0,.087,.514,.043,.004);
      if(j%2===0)chip(p,x-.037,.33+rand()*.24,.0217,.069,.002);
    }
    for(const s of [-1,1]) {
      box(p,cream,.218*s,.548,0,.009,.509,.051);
      box(p,chamfer,.231*s,.548,0,.016,.555,.066,.004);
    }
    for(const y of [.285,.811,1.012,1.928]){
      box(p,chamfer,0,y,0,.48,.036,.083,.006);
      box(p,cream,0,y,0,.465,.009,.086);
    }
    // Slightly overlapping louvres throw a separate shadow under every blade.
    for(let j=0;j<11;j++){
      const y=1.061+j*.081;
      const b=frame(p,0,y,0);b.rotation.x=-.504;
      box(b,slats[(i+3*j)%4],0,0,0,.478,.104,.019,.003);
      box(b,chamfer,0,-.044,.01,.461,.007,.003);
      if((j+i)%4===1)chip(b,.185,-.039,.0117,.088,.002,true);
    }
    // Bronze bottom edging and skids.
    box(p,bronze,0,.058,0,.666,.057,.081,.005);
    box(p,brass,0,.087,0,.66,.009,.078);
    for(const s of [-1,1]) {
      box(p,iron,s*.277,.028,0,.073,.056,.079,.005);
      fastener(p,brass,s*.277,.057,.041);
    }
    for(const y of pinLevels){
      if(i!==0)strap(p,-1,y,sign);
      if(i!==3)strap(p,1,y,-sign);
    }
    if(i===3) {
      // Leading leaf with a loop pull, thumb latch and warded lock.
      const lock=frame(p,.284,1.096,.033);
      box(lock,iron,0,0,0,.089,.432,.021,.012);
      box(lock,bronze,0,0,.013,.068,.402,.014,.007);
      for(const y of [.174,-.174]) fastener(lock,brass,0,y,.021);
      for(const y of [-.061,.115]){
        rod(lock,brass,[0,y,.019],[0,y,.051],.032,.022,12);
        rod(lock,iron,[0,y,.048],[0,y,.075],.024,.019,12);
      }
      path(lock,brass,[[0,-.061,.074],[0,-.059,.092],[0,-.042,.104],
        [0,.094,.104],[0,.113,.092],[0,.115,.074]],.015,20,9);
      fastener(lock,brass,0,-.127,.02,.026);
      fastener(lock,recess,0,-.123,.029,.008);
      box(lock,recess,0,-.135,.031,.008,.019,.006);
      box(p,iron,.261,1.399,.046,.145,.061,.029,.004);
      box(p,brass,.207,1.399,.064,.069,.031,.016,.004);
      fastener(p,brass,.309,1.399,.063,.014);
      box(p,bronze,.289,1.083,-.041,.081,.248,.026,.009);
      path(p,iron,[[.285,1,-.047],[.285,1,-.116],[.285,1.166,-.116],[.285,1.166,-.047]],.013,15);
    }
  }
  for(let i=0;i<4;i++)leaf(i);
  // Pin ends, fixed jamb and cheek plates.
  for(let i=0;i<4;i++){
    const [x,z]=pivots[i];
    rod(root,navy,[x,.039,z],[x,2.157,z],.018,.018,10);
    for(const y of pinLevels){
      rod(root,iron,[x,y-.075,z],[x,y+.075,z],.024,.024,12);
      for(const k of [-1,1]) {
        rod(root,brass,[x,y+k*.066,z],[x,y+k*.079,z],.028,.028,12);
        rod(root,bronze,[x,y+k*.022,z],[x,y+k*.029,z],.026,.026,12);
      }
      if(i===0) {
        box(root,iron,x-.045,y,z-.003,.096,.083,.029,.005);
        fastener(root,brass,x-.06,y,z+.012);
      }
    }
  }
  const left=pivots[0][0], trackZ=pivots[0][1], length=span+.225;
  box(root,blue,left-.066,1.109,trackZ-.052,.098,2.214,.084,.008);
  box(root,chamfer,left-.109,1.109,trackZ-.017,.024,2.21,.03,.005);
  box(root,iron,0,2.262,trackZ-.039,length,.102,.047,.009);
  box(root,steel,0,2.221,trackZ,length,.026,.087,.004);
  box(root,bronze,0,2.23,trackZ+.037,length,.017,.017,.004);
  box(root,blue,0,2.33,trackZ,length+.051,.048,.151,.01);
  box(root,cream,0,2.31,trackZ+.075,length+.035,.013,.009,.002);
  for(const s of [-1,1]){
    box(root,steel,s*(span/2+.079),2.252,trackZ+.01,.054,.123,.103,.009);
    fastener(root,brass,s*(span/2+.079),2.254,trackZ+.064,.018);
  }
  for(let i of [0,2,4]){
    const [x,z]=pivots[i];
    rod(root,iron,[x,2.094,z],[x,2.269,z],.016,.016,10);
    rod(root,bronze,[x,2.132,z],[x,2.183,z],.023,.023,10);
    rod(root,iron,[x,2.268,z-.012],[x,2.268,z+.032],.034,.034,16);
    box(root,steel,x,2.228,z+.058,.057,.12,.024,.007);
    box(root,steel,x,2.178,z+.029,.057,.023,.066,.004);
    fastener(root,brass,x,2.269,z+.07,.017);
    if(i===4)box(root,bronze,x-.023,2.104,z,.07,.052,.058,.007);
  }
  return assemble();
}
