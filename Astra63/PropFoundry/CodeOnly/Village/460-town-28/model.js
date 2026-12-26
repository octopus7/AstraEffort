import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.415,.238,1];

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
  function ball(parent,m,x,y,z,w,h,d,n=10,k=6) {
    const o = mesh(parent,new THREE.SphereGeometry(1,n,k),m,x,y,z);
    o.scale.set(w,h,d);
    return o;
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

  let seed=7843;
  function rand(){
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  const oak=finish('Honey oak',0xa45b2e,.62),
        end=finish('Chestnut end grain',0x783e26,.74),
        golden=finish('Sunlit ash edges',0xd18b47,.65),
        board=[0xb87442,0xb16a36,0xc68247,0x9e522b].map((c,i)=>finish('Oiled fruitwood '+(i+1),c)),
        pine=finish('Pine crate slats',0xe0a96a,.77),
        shoe=finish('Iron corner hardware',0x324548,.41,.54),
        brass=finish('Antique brass',0xd39848,.36,.54),
        bronze=finish('Darkened brass',0x93613a,.43,.49),
        green=finish('Evergreen painted rails',0x245552,.48),
        faded=finish('Faded green edging',0x377366,.48),
        twine=finish('Hemp twine',0xcf9d57,.94),
        linen=finish('Unbleached border tape',0xffdf9d,.84,0,{side:THREE.DoubleSide}),
        braid=finish('Ochre cotton braid',0xe59834,.78,0,{side:THREE.DoubleSide}),
        awning=[0x1a635a,0x216b60,0x1d6258].map((c,i)=>finish('Dyed bottle green canvas '+(i+1),c,.92,0,{side:THREE.DoubleSide})),
        enamel=finish('Carmine scale enamel',0xa82f24,.33,.18),
        china=finish('Ivory enamel dial',0xf9e6bb,.34,.05),
        leaves=[finish('Dark fruit leaves',0x3e702b,.68),finish('New shoots',0x81a733,.64)],
        apples=[0xbc2520,0xe04320,0xd33420,0xaf2923].map((c,i)=>finish('Russet apples '+(i+1),c,.42)),
        greenApples=[0x8ba739,0xb9bf37,0xa3b936,0x719637].map((c,i)=>finish('Green apples '+(i+1),c,.43)),
        citrus=[0xf28c19,0xf1a01c,0xe6780d].map((c,i)=>finish('Seville oranges '+(i+1),c,.61)),
        onion=finish('Papery golden onion skins',0xd98a3d,.56),
        garlic=finish('Garlic skins',0xefd8ae,.7);
  function beam(p,m,a,b,w,d,r=0){
    const v=new V(...b).sub(new V(...a)),c=v.clone().multiplyScalar(.5).add(new V(...a));
    const o=box(p,m,c.x,c.y,c.z,w,v.length(),d,r);
    o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());
    return o;
  }
  function stud(p,x,y,z,sign=1,m=brass,r=.012) {
    rod(p,m,[x,y,z],[x,y,z+.01*sign],r,r*.84,6);
  }
  // Merchants can work from the open back. The trestles are iron-shod and
  // braced lengthwise by the boarded counter front and its through-bolts.
  for(const s of [-1,1]){
    const x=1.074*s;
    for(const k of [-1,1]){
      const z=k*.455;
      box(root,oak,x,1.154,z,.094,2.273,.094,.008);
      box(root,shoe,x,.056,z,.114,.112,.117,.009);
      box(root,bronze,x,.116,z,.107,.021,.111);
      for(const y of [.193,.804,1.995,2.238]){
        box(root,shoe,x,y,z,.101,.071,.105,.007);
        stud(root,x,y,z+k*.052,k,brass,.016);
      }
      beam(root,end,[x,1.913,z],[x-.312*s,2.239,z],.065,.063,.005);
      beam(root,oak,[x,1.909,z],[x,2.235,z-.306*k],.061,.062);
      beam(root,oak,[x,2.190,k*.75],[x,2.583,0],.055,.06,.006);
      beam(root,oak,[x,.19,k*.422],[x,.791,-k*.416],.054,.068,.004);
    }
    rod(root,shoe,[x-.042,.49,0],[x+.042,.49,0],.044,.044,10);
    rod(root,brass,[x+s*.042,.49,0],[x+s*.057,.49,0],.022,.022,6);
    for(const y of [.19,.814,2.241])box(root,end,x,y,0,.074,.08,y>2?1.48:.91,.005);
    box(root,oak,x,2.410,0,.067,.362,.07,.005);
    for(const y of [.19,.81,2.238])box(root,end,0,y,s*.455,2.1,.076,.082,.006);
    box(root,green,0,.875,s*.54,2.349,.094,.069,.009);
    box(root,brass,0,.904,s*.576,2.246,.009,.011);
    for(const q of [-1,1])stud(root,q*1.123,.866,s*.575,s,brass,.016);
    box(root,green,x*1.065,.878,0,.066,.083,1.105,.008);
  }
  for(let j=0;j<5;j++)box(root,board[j%4],0,.247,(j-2)*.171,2.102,.049,.166);
  for(let j=0;j<7;j++)box(root,board[j%4],0,.94,(j-3)*.17,2.408,.055,.166,.006);
  for(let j=0;j<14;j++) {
    const x=(j-6.5)*.146;
    box(root,board[(j*7+Math.floor(j/3))%4],x,.489,.462,.143,.64,.049,.004);
    // Individual nail heads and a few tapered grain marks.
    for(const y of [.249,.713])stud(root,x,y,.486,1,bronze,.008);
    const y=.29+rand()*.277;
    if(j%3)plaque(root,end,[[x-.048,y],[x-.043,y+.115],[x-.042,y+.043],[x-.034,y+.019],[x-.042,y+.032]],.487,.001);
  }
  for(const y of [.195,.781]){
    box(root,green,0,y,.507,2.124,.094,.064,.008);
    box(root,faded,0,y,.543,2.083,.029,.012);
    for(const s of [-1,1])stud(root,s*.995,y,.549);
  }
  for(const s of [-1,1]){
    beam(root,oak,[.042*s,.238,.516],[.877*s,.74,.516],.087,.051,.005);
    for(const [x,y] of [[.102,.273],[.809,.7]]) stud(root,x*s,y,.541,1,brass,.014);
  }
  box(root,end,0,.495,.526,.084,.547,.054,.004);
  // Reusable slatted produce boxes, open at the top.
  function crate(x,y,z,w,d,tilt,empty=false){
    const p=frame(root,x,y,z); p.rotation.x=tilt;
    box(p,end,0,.016,0,w,.033,d,.005);
    for(const s of [-1,1]){
      for(let j=0;j<(empty?3:2);j++){
        const h=.057+j*.065;
        box(p,j===0?golden:pine,0,h,s*(d*.5-.013),w,.058,.024);
        box(p,board[j],s*(w*.5-.015),h,0,.029,.057,d-.043);
      }
      for(const k of [-1,1]){
        const x=s*(w*.5-.036),z=k*(d*.5-.042);
        box(p,oak,x,empty?.122:.098,z,.045,empty?.228:.179,.046);
        if(!empty) stud(p,x,.115,k*d*.5,k,shoe,.009);
      }
    }
    return p;
  }
  for(const s of [-1,1]){
    crate(s*.669,.272,-.05,.603,.624,0,true);
    crate(s*.669,.515,-.037,.603,.624,0,true).rotation.y=.035*s;
  }
  crate(0,.272,-.075,.558,.578,0,true);
  box(root,oak,0,1.013,-.208,2.033,.114,.074,.006);
  // Each mound has a few stems and little lance-shaped leaves.
  function leaf(p,x,y,z,angle,r) {
    const t=frame(p,x,y,z); t.rotation.y=angle;t.rotation.z=.36;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(
      [0,0,0,r*.44,.09*r,r*.265,r,.08*r,0,r*.39,.17*r,0,r*.44,.09*r,-r*.265],3));
    g.setIndex([0,1,3,1,2,3,2,4,3,4,0,3]);
    g.computeVertexNormals();
    g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,.4,1,1,.5,.5,.5,.4,0],2));
    const m=leaves[rand()>.5?1:0];m.side=THREE.DoubleSide;
    mesh(t,g,m);
  }
  for(let k=0;k<3;k++){
    const fruits=[apples,citrus,greenApples][k];
    const p=crate((k-1)*.676,1.025,.152,.649,.696,.173);
    for(let layer=0;layer<2;layer++) {
      for(let j=0;j<4-layer;j++)for(let i=0;i<4-layer;i++){
        const x=(i-1.5+.5*layer)*.149+.011*(rand()-.5);
        const z=(j-1.5+.5*layer)*.154+.015*(rand()-.5);
        const y=.112+layer*.107+.012*rand();
        const r=.074+.009*rand(), mat=fruits[Math.floor(rand()*fruits.length)];
        const apple=ball(p,mat,x,y,z,r,k===1?r:r*.92,r,9,6);
        apple.rotation.y=rand()*PI;
        if(k!==1) {
          const geo=apple.geometry, v=geo.attributes.position;
          for(let l=0;l<v.count;l++){
            const f=v.getY(l);
            if(f>.99)v.setY(l,.81);
            if(f<-.99)v.setY(l,-.91);
            v.setX(l,v.getX(l)*(1+.132*f));
            v.setZ(l,v.getZ(l)*(1+.132*f));
          }
          geo.computeVertexNormals();
          if(layer||i===0||j===3){
            rod(p,end,[x,y+.056,z],[x+.011,y+.094,z+.006],.005,.004,5);
            if(rand()>.39)leaf(p,x+.008,y+.082,z,rand()*6.28,.067);
          }
        }else if(layer&&rand()>.55)leaf(p,x,y+.073,z,rand()*6.28,.069);
      }
    }
  }
  // A hanging grocer's spring balance with its indicator, bezel and pan.
  const scale=frame(root,-.644,0,.151);
  rod(root,oak,[-.644,2.255,-.449],[-.644,2.255,.45],.029,.029);
  path(scale,brass,[[0,2.232,0],[.044,2.258,0],[0,2.307,0],[-.044,2.27,0],[0,2.204,0],[0,1.97,0]],.01,18);
  function coin(m,z,d,r) {
    rod(scale,m,[0,1.845,z],[0,1.845,z+d],r,r,24);
  }
  coin(enamel,-.045,.09,.137);coin(brass,.045,.021,.123);coin(china,.066,.006,.109);
  for(let i=-5;i<=5;i++){
    const marker=frame(scale,0,1.845,.074);marker.rotation.z=i*.43;
    box(marker,shoe,0,.088,0,.006,i%2?.014:.024,.005);
  }
  beam(scale,enamel,[.01,1.825,.079],[-.041,1.919,.079],.009,.008);
  stud(scale,0,1.845,.076,1,brass,.013);
  rod(scale,shoe,[0,1.666,0],[0,1.725,0],.012);
  for(let i=0;i<3;i++){
    const a=i*PI*2/3-.46;
    rod(scale,bronze,[0,1.675,0],[.206*Math.cos(a),1.429,.206*Math.sin(a)],.006,.006,6);
  }
  rod(scale,brass,[0,1.377,0],[0,1.427,0],.093,.211,24);
  rod(scale,brass,[0,1.423,0],[0,1.434,0],.214,.214,24);
  // Garlic and onion braids hang by their twisted stalks at the far end.
  for(let i=0;i<2;i++){
    const x=i?.765:.535,z=i?.142:.056;
    rod(root,oak,[x,2.245,-.461],[x,2.245,.45],.022,.022);
    rod(root,twine,[x,1.5+i*.121,z],[x,2.259,z],.011,.011,7);
    for(let j=0;j<7;j++){
      const a=j*2.53,r=i?.057:.069;
      const y=1.502+i*.115+j*(i?.053:.065);
      const dx=x+Math.cos(a)*.053,dz=z+Math.sin(a)*.05;
      ball(root,i?garlic:onion,dx,y,dz,r,.921*r,r,9,6);
      rod(root,i?garlic:twine,[dx,y+.028,dz],[x,y+.088,z],.026,.008,7);
    }
    for(const s of [-1,1]) rod(root,twine,[x,1.911,z],[x+s*.021,2.21,z],.009,.006,6);
  }
  // A stitched tent fly. Each patch is cut from the same curved surface;
  // the bottom binding follows the cut points at both long eaves.
  const pitch=.305, half=4.5*pitch;
  function cloth(m,s,us,vs,fn) {
    const pos=[],uv=[],idx=[];
    for(let j=0;j<vs.length;j++)for(let i=0;i<us.length;i++){
      const p=fn(us[i],vs[j]);
      pos.push(p[0],p[1],s*p[2]);uv.push(us[i],vs[j]);
      if(j&&i){
        const d=j*us.length+i,b=d-us.length;
        idx.push(b-1,d-1,b,b,d-1,d);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals(); mesh(root,g,m);
  }
  for(const s of [-1,1]){
    rod(root,oak,[-half,2.238,s*.748],[half,2.238,s*.748],.035,.035,12);
    for(let i=0;i<9;i++){
      const us=[0,.11,.24,.5,.76,.89,1],patch=awning[i%3];
      function roof(u,v) {
        const x=(i+u-4.5)*pitch;
        const b=Math.sin(u*PI);
        return [x,2.689-v*.405-(.047+.011*b)*Math.sin(PI*v)-.009*b*v,.786*v];
      }
      function skirt(u,v) {
        const p=roof(u,1);
        const drop=.114+.058*(1-Math.abs(u*2-1));
        return [p[0],p[1]-v*drop,.786+.022*v+.007*Math.sin(PI*u)*v];
      }
      cloth(patch,s,us,[0,.125,.25,.42,.61,.79,.91,1],roof);
      cloth(patch,s,us,[0,.38,.77],skirt);
      cloth(braid,s,us,[.77,.89],skirt);
      cloth(linen,s,us,[.89,1],skirt);
      cloth(linen,s,us,[.87,.9],(u,v)=>{
        const p=roof(u,v); p[1]+=.003; return p;
      });
      const x=(i-4)*pitch;
      box(root,braid,x,2.215,s*.8,.041,.041,.014,.002).rotation.z=PI/4;
      if(!i||i===8){
        const points=[0,.17,.35,.55,.74,.88,1].map(v=>{
          const p=roof(i?1:0,v); p[2]*=s; return p;
        });
        path(root,linen,points,.012,12);
      }
    }
    for(const k of [-1,1]){
      const x=k*half;
      rod(root,bronze,[x-k*.053,2.237,s*.748],[x+k*.042,2.237,s*.748],.044,.044);
      ball(root,brass,x+k*.052,2.237,s*.748,.035,.033,.033);
    }
  }
  rod(root,end,[-half,2.624,0],[half,2.624,0],.043,.043,14);
  rod(root,faded,[-half,2.689,0],[half,2.689,0],.018,.018,10);
  for(const s of [-1,1]){
    rod(root,brass,[s*(half-.031),2.624,0],[s*(half+.026),2.624,0],.054,.051,12);
    ball(root,oak,s*(half+.056),2.624,0,.056,.049,.049,12,7);
  }
  return assemble();
}
