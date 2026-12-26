import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Drop into the 1.60 x 1.60 m factory opening. Origin at the sill centre.
// Rear rebate z=-.175, wall face z=.175. The drip and guard stand proud on +Z.
export const view=[.454,.284,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Guarded cellar window';
  const V=(...a)=>new THREE.Vector3(...a), pi=Math.PI;
  const batches=new Map();
  function finish(name,color,metalness=.12,roughness=.62) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const ashlar=finish('Warm granite ashlar','#998f80',0,.88);
  const bed=finish('Pointed bed joints','#736a59',.01,.92);
  const high=finish('Dressed granite edges','#bcaa8e',.02,.83);
  const teal=finish('Teal sash paint','#255052',.23,.48);
  const edge=finish('Rubbed enamel beads','#467572',.22,.48);
  const dark=finish('Black linseed putty','#243435',.08,.74);
  const glass=finish('Pale rolled glass','#699c9f',.18,.24);
  const steel=finish('Forged and blued iron','#293c46',.63,.44);
  const gun=finish('Cast guard rails','#374f58',.54,.47);
  const oxide=finish('Old rust in seams','#7e462e',.42,.55);
  const brass=finish('Aged bronze washers','#b07438',.69,.39);
  const bright=finish('Polished brass pins','#e0a45a',.72,.3);
  let state=557;
  const rand=()=> (state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
  function canvas(m,w,h,draw) {
    if(typeof document==='undefined')return;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    m.color.set(0xffffff);
    m.map=new THREE.CanvasTexture(c);
    m.map.colorSpace=THREE.SRGBColorSpace;
    m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;
  }
  canvas(ashlar,768,768,(c,w,h)=>{
    c.fillStyle='#998f80';c.fillRect(0,0,w,h);
    for(let i=0;i<240;i++){
      const x=rand()*w,y=rand()*h;
      const cloud=c.createRadialGradient(x,y,0,x,y,rand()*96+8);
      cloud.addColorStop(0,rand()>.44?'rgba(252,207,143,.19)':'rgba(83,63,46,.13)');
      cloud.addColorStop(1,'rgba(112,94,65,0)');c.fillStyle=cloud;c.fillRect(x-115,y-115,230,230);
    }
    for(let i=0;i<49000;i++) {
      c.fillStyle=rand()>.43?'rgba(255,236,211,.22)':'rgba(56,45,32,.23)';
      c.fillRect(w*rand(),h*rand(),1+rand()*3,1+rand()*1.6);
    }
    for(let i=0;i<230;i++){
      const x=w*rand(),y=h*rand(),r=rand()*4;
      c.fillStyle='#51433463';c.fillRect(x,y,r*1.53,r);
      c.fillStyle='#fbdfb68a';c.fillRect(x,y+r,1+r,1);
    }
  });
  canvas(glass,768,768,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [t,k] of [[0,'#354e5b'],[.19,'#618d9a'],[.44,'#a6c3bd'],[.64,'#7da8a7'],[1,'#3c6572']])g.addColorStop(t,k);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const x=w*i/4,y=h*j/2;
      const wash=c.createLinearGradient(x,y,x,y+h/2);
      wash.addColorStop(0,'rgba(20,49,57,.55)');
      wash.addColorStop(.17,'rgba(135,179,164,.05)');
      wash.addColorStop(.84,'rgba(135,179,164,.08)');
      wash.addColorStop(1,'rgba(25,40,42,.56)');
      c.fillStyle=wash;c.fillRect(x,y,w/4,h/2);
      c.fillStyle=rand()>.5?'rgba(244,226,163,.15)':'rgba(15,74,81,.17)';
      c.fillRect(x,y,w/4,h/2);
      for(let k=0;k<43;k++){
        const dx=x+rand()*w/4,dy=y+h/2,run=rand()**2*130;
        c.fillStyle='rgba(234,219,183,.13)';
        c.fillRect(dx,dy-run,1+rand()*4,run);
      }
    }
    for (let i=0;i<860;i++){
      c.fillStyle=rand()>.5?'rgba(236,251,227,.065)':'rgba(2,49,52,.06)';
      c.fillRect(rand()*w,rand()*h,rand()*3.4,rand()*126+5);
    }
    for(const [x,size] of [[80,31],[123,9],[681,79],[788,18]]){
      c.fillStyle='rgba(206,241,229,.17)';
      c.beginPath();c.moveTo(x,0);c.lineTo(x+size,0);c.lineTo(x+size-415,h);
      c.lineTo(x-415,h);c.fill();
    }
    for(let i=0;i<13400;i++){
      c.fillStyle=rand()>.5?'rgba(244,238,205,.19)':'rgba(6,43,47,.14)';
      c.fillRect(rand()*w,rand()*h,rand()*2.4,rand()*2.4);
    }
  });
  canvas(steel,512,512,(c,w,h)=>{
    c.fillStyle='#293c46';c.fillRect(0,0,w,h);
    for(let i=0;i<2800;i++){
      c.fillStyle=rand()>.5?'rgba(169,186,192,.15)':'rgba(8,15,21,.16)';
      c.fillRect(w*rand(),h*rand(),rand()*2,rand()*7);
    }
    for(let i=0;i<100;i++){
      const x=rand()*w,y=rand()*h;
      c.fillStyle='rgba(145,72,36,.49)';
      for(let j=0;j<14;j++)c.fillRect(x+rand()*8,y+rand()*13,rand()*3,rand()*2);
    }
  });

  function add(m,g,p=V()){
    g.translate(...p.toArray());
    if(m===ashlar||m===steel||m===glass){
      const {position,normal,uv}=g.attributes;
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
        const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));
        if(m===glass)uv.setXY(i,(x+.684)/1.368,(y-.134)/1.332);
        else {
          const scale=m===steel?1.87:1.16;
          uv.setXY(i,(nx>nz?z:x)*scale,(ny>nx&&ny>nz?z:y)*scale);
        }
      }
    }
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=.003,angle=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    if(angle)g.rotateZ(angle);
    add(m,g,V(x,y,z));
  }
  function pin(m,x,y,z,r,l,n=10){
    add(m,new THREE.CylinderGeometry(r,r,l,n).rotateX(pi/2),V(x,y,z));
  }
  function head(m,x,y,z,r){
    const g=new THREE.SphereGeometry(r,8,4,0,2*pi,0,pi/2);
    g.scale(1,.62,1).rotateX(pi/2);
    add(m,g,V(x,y,z));
  }
  function beam(m,a,b,r,n=8) {
    const d=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(r,r,d.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
    add(m,g,a.clone().lerp(b,.5));
  }

  // Stone liners, bed joints and weathered sloping sill with a drip groove.
  for(const s of [-1,1]){
    const x=s*.74;
    box(bed,x,.79,-.002,.107,1.34,.329,.001);
    for(let i=0;i<4;i++){
      box(ashlar,x,.126+i*.335+.165,0,.12,.33,.35,.008);
    }
  }
  box(ashlar,0,1.533,0,1.6,.134,.35,.009);
  box(ashlar,0,1.531,.18,1.598,.095,.038,.007);
  box(high,0,1.57,.196,1.596,.013,.024,.003);
  box(ashlar,0,.053,.016,1.598,.106,.382,.008);
  box(ashlar,0,.102,.028,1.6,.059,.405,.007);
  box(high,0,.105,.232,1.596,.014,.009,.002);
  box(ashlar,0,.064,.197,1.597,.02,.046,.004);
  const paneY=.798;
  // Eight lights, with a deep central transom and painted stops on both faces.
  box(glass,0,paneY,-.102,1.366,1.332,.012,0);
  for(const s of [-1,1]) {
    box(teal,s*.647,paneY,-.102,.07,1.344,.144,.006);
    box(teal,0,paneY+s*.632,-.102,1.251,.071,.144,.006);
  }
  for(const x of [-.31,0,.31]){
    box(teal,x,paneY,-.101,x===0?.061:.038,1.212,.088,.004);
  }
  box(teal,0,paneY,-.102,1.255,.062,.127,.006);
  for(const s of [-1,1]){
    const z=-.102+s*.04;
    for(const x of [-.606,-.31,0,.31,.606]){
      box(edge,x,paneY,z+s*.008,x===0?.028:.021,1.196,.022,.004);
    }
    for(const d of [-1,1]){
      box(edge,0,paneY+d*.589,z,1.225,.02,.025,.004);
      box(dark,0,paneY+d*.04,-.102+s*.014,1.229,.017,.022,.002);
    }
    box(edge,0,paneY,-.102+s*.066,1.249,.03,.017,.003);
  }
  for(const x of [-.466,.466]){
    box(steel,x,1.418,-.175,.103,.045,.018,.004);
    beam(brass,V(x-.058,1.407,-.19),V(x+.058,1.407,-.19),.013,10);
    for(const d of [-1,1])pin(bright,x+d*.027,1.427,-.187,.007,.01,8);
  }
  box(steel,0,.8,-.169,.137,.074,.022,.004);
  pin(brass,0,.8,-.196,.025,.05,16);
  box(brass,.044,.8,-.221,.129,.026,.018,.006);
  for(const s of [-1,1])pin(bright,s*.052,.822,-.187,.006,.017,8);

  // Exterior cage. The flat straps and their end dogs are let into the reveals.
  for(const s of [-1,1]){
    box(steel,s*.656,.799,.102,.044,1.341,.065,.005);
    for(const y of [.207,1.392]){
      box(gun,s*.653,y,.116,.054,.11,.073,.005);
      pin(oxide,s*.653,y,.156,.021,.013);
      pin(brass,s*.653,y,.169,.016,.019,6);
    }
  }
  for(const y of [.183,1.417]){
    box(gun,0,y,.096,1.305,.065,.069,.005);
    box(steel,0,y,.127,1.301,.024,.019,.003);
  }
  for(const y of [.377,1.221]){
    box(gun,0,y,.134,1.374,.071,.031,.005);
    for(const s of [-1,1]) {
      box(steel,.684*s,y,.149,.153,.107,.046,.006);
      box(gun,.72*s,y,.177,.081,.128,.029,.007);
      pin(oxide,.72*s,y,.194,.033,.017,12);
      pin(brass,.72*s,y,.207,.026,.017,6);
      pin(steel,.72*s,y,.219,.016,.011,8);
    }
  }
  // Hammered square pickets, with a single twist in the centre of every other bar.
  function twist(x,y0,y1) {
    const slices=22, vertices=[],normals=[],uv=[];
    function pt(side,i){
      const t=i/slices,angle=pi*(.25+side*.5)+pi*1.5*t;
      const r=.0265+.004*Math.pow(Math.sin(pi*t),2);
      return [x+Math.cos(angle)*r,y0+(y1-y0)*t,.093+Math.sin(angle)*r];
    }
    function faceNormals(j,i){
      const across=V(...pt(j+1,i)).sub(V(...pt(j,i)));
      return [j,j+1].map(k=>V(...pt(k,i+1)).sub(V(...pt(k,i-1))).cross(across).normalize().toArray());
    }
    for(let j=0;j<4;j++)for(let i=0;i<slices;i++){
      const a=pt(j,i),b=pt(j+1,i),c=pt(j+1,i+1),d=pt(j,i+1);
      vertices.push(...a,...d,...b,...b,...d,...c);
      const [na,nb]=faceNormals(j,i),[nd,nc]=faceNormals(j,i+1);
      normals.push(...na,...nd,...nb,...nb,...nd,...nc);
      uv.push(0,0,0,1,1,0,1,0,0,1,1,1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    add(steel,g);
  }
  for(let i=-4;i<=4;i++){
    const x=i*.144;
    if(i%2===0){
      box(steel,x,.323,.093,.04,.308,.04,.003);
      box(steel,x,1.276,.093,.04,.308,.04,.003);
      twist(x,.472,1.126);
      for(const y of [.471,1.127]){
        box(brass,x,y,.093,.057,.028,.059,.004);
        box(gun,x,y+(y>.8?.027:-.027),.093,.055,.026,.057,.003);
      }
    } else {
      box(steel,x,paneY,.093,.04,1.234,.04,.003);
      box(gun,x,paneY,.093,.062,.093,.065,.005);
      for(const d of [-1,1])box(brass,x,paneY+d*.044,.093,.067,.016,.071,.002);
      box(steel,x,paneY,.123,.048,.048,.014,.002,pi/4);
      head(brass,x,paneY,.13,.012);
    }
    for(const y of [.377,1.221]) {
      box(steel,x,y,.132,.066,.089,.043,.004);
      pin(i%2===0?brass:oxide,x,y,.154,.022,.009,10);
      head(i%2===0?bright:gun,x,y,.159,.016);
    }
    for(const y of [.183,1.417])head(steel,x,y,.136,.012);
  }
  // Forged rings fill the small gaps above and below the straps.
  for(let i=-4;i<4;i++){
    for(const y of [.279,1.319]){
      const ring=new THREE.TorusGeometry(.052,.009,6,16);
      ring.scale(1,1.21,1);
      add(steel,ring,V((i+.5)*.144,y,.094));
    }
  }
  for(const [mat,geos] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
