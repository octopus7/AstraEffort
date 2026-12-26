import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.48,.57,1];

// Fine, wavering fibres and a few small knots along the length of a plank.
function woodgrain(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=512;c.height=512;
  const p=c.getContext('2d');
  p.fillStyle='#f7e8d4';p.fillRect(0,0,512,512);
  const knots=[[63,115],[212,358],[381,246],[469,451]];
  for(let i=0;i<309;i++){
    const x=i*1.72-10+1.3*Math.cos(i*47.1);
    p.beginPath();
    p.lineWidth=.4+(1+Math.sin(i*19.27))*.94;
    p.strokeStyle=i%4?'rgba(104,45,22,.14)':'rgba(255,255,219,.57)';
    for(let j=0;j<=128;j++){
      const y=4*j,t=j*.049087;
      let u=x+1.25*Math.sin(4*t+.48*i)+2.5*Math.sin(t+.23*i)+1.2*Math.sin(.08*i+2*t);
      for(const [a,b] of knots){
        const d=x-a;
        u+=Math.sign(d)*12*Math.exp(-Math.abs(d)/26-((y-b)**2)/1300);
      }
      p.lineTo(u,y);
    }
    p.stroke();
  }
  for(const [x,y] of knots){
    for(const r of [4,6,8,11]){
      p.beginPath();p.ellipse(x,y,r,r*2.3,.04,0,Math.PI*2);
      p.strokeStyle='rgba(89,38,19,.35)';p.lineWidth=1.3;p.stroke();
    }
  }
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
  return t;
}

export function createProp(){
  const group=new THREE.Group();
  group.name='Zinc scrub board and coopered washtub';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=2*Math.PI;
  const batches=new Map(), grain=woodgrain();
  const mat=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const staves=[mat('Warm oak heartwood',0xa36335,.56,0,grain),mat('Caramel oak staves',0xb27443,.52,0,grain),
    mat('Golden oak sapwood',0xbd8050,.54,0,grain),mat('Oiled dark oak',0x995932,.56,0,grain)];
  const joint=mat('Tarred joints',0x4d3426,.74);
  const ash=mat('Pale ash side rails',0xd8a062,.49,0,grain);
  const cherry=mat('Waxed cherry cross pieces',0x98452d,.42,0,grain);
  const steel=mat('Blued iron cooper hoops',0x415262,.4,.67);
  const worn=mat('Rubbed steel edges',0x96a2a1,.33,.78);
  const brass=mat('Copper rivet heads',0xe2a15b,.32,.68);
  const dark=mat('Recessed hardware',0x554538,.59,.28);
  const zinc=mat('Rolled corrugated zinc',0x99adb8,.33,.71);
  const ridge=mat('Buffed zinc on the crests',0xc5caca,.29,.72);
  const water=mat('Pale green wash water',0x387a7c,.3,.19);
  const lather=mat('Soap suds',0xaacac6,.51);
  const bubbles=mat('Thin pearly bubbles',0x93bec1,.22,.23);
  const towel=mat('Petrol dyed huckaback',0x167c7b,.89);
  const stripe=mat('Natural flax border',0xf2d3a0,.86);
  const hem=mat('Reinforced blue green hem',0x125254,.85);
  const soap=mat('Amber laundry soap',0xeeb663,.55);
  function add(g,m,at,axis){
    if(axis)g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis.clone().normalize()));
    if(at)g.translate(at.x,at.y,at.z);
    if(!m.map)g.deleteAttribute('uv');
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function ball(m,c,r,h=r,q=r,n=10){
    add(new THREE.SphereGeometry(1,n,6).scale(r,h,q),m,c);
  }
  function pin(m,c,n,r,h){
    add(new THREE.CylinderGeometry(r*.88,r,h,12),m,c,n);
  }
  function surface(rows,m,loop=false){
    const w=rows[0].length,pts=[],idx=[];
    for(const row of rows)for(const v of row)pts.push(v.x,v.y,v.z);
    for(let i=1;i<rows.length;i++)for(let j=0;j<w-(loop?0:1);j++){
      const a=w*(i-1)+j,b=w*(i-1)+(j+1)%w;
      idx.push(a,b,a+w,b,b+w,a+w);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
    add(g,m);
  }
  // A stave is a bevelled tapered wedge in an elliptical rather than circular tub.
  const count=26,step=TAU/count,height=.27;
  const rim=(a,y,d=0)=>V((.307+y*.175+d)*Math.sin(a),y,(.247+y*.175+d)*Math.cos(a));
  const normal=a=>V(Math.sin(a),-.175,1.2*Math.cos(a)).normalize();
  for(let i=0;i<count;i++){
    const h=height+.0018*Math.cos(31.43*i)+.0012*Math.sin(44*i);
    const g=new RoundedBoxGeometry(.078,h,.022,1,.0035);
    const {position:p,normal:n,uv}=g.attributes;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j)+h/2,z=p.getZ(j);
      const a=(i+.5)*step+x/.078*(step-.0025);
      const q=rim(a,y,z-.011);
      p.setXYZ(j,q.x,q.y,q.z);
      uv.setXY(j,.367*i+(x+z*.47)*1.81,y*1.96+.132*i+.18*Math.sin(i*2.71)-z*.83);
      const nn=normal(a),t=V(nn.z,0,-nn.x).normalize(),u=nn.clone().cross(t);
      const nrm=V(0,0,0).addScaledVector(t,n.getX(j)).addScaledVector(u,n.getY(j)).addScaledVector(nn,n.getZ(j)).normalize();
      n.setXYZ(j,nrm.x,nrm.y,nrm.z);
    }
    add(g,staves[[0,1,0,2,3,1,2,1,0][i%9]]);
  }
  const ellipse=(h,d,n=78)=>Array.from({length:n},(_,i)=>rim(i*TAU/n,h,d));
  surface([ellipse(.004,-.013),ellipse(.264,-.013)],joint,true);
  add(new THREE.CylinderGeometry(1,1,.023,72).scale(.294,1,.235),joint,V(0,.016,0));
  // Heavy blued strap iron, with a folded lip on either edge and a riveted lap.
  for(const h of [.051,.214]){
    const r=.018;
    surface([[h-r,-.004],[h-r,.0035],[h-r+.003,.006],[h+r-.003,.006],[h+r,.0035],[h+r,-.004]]
      .map(([y,d])=>ellipse(y,d)),steel,true);
    for(const s of [-1,1]){
      const y=h+s*(r-.003);
      surface([ellipse(y-.001,.0064),ellipse(y+.001,.0064)],worn,true);
    }
    for(let k=0;k<13;k++){
      const a=step*(.5+2*k);
      pin(brass,rim(a,h,.007),normal(a),.0058,.0045);
    }
    const angle=step*2.5;
    const lap=y=>Array.from({length:7},(_,i)=>rim(angle+(i-3)*.026,y,.009));
    surface([lap(h-r+.001),lap(h+r-.001)],steel);
    for(const a of [angle-.051,angle+.051])pin(brass,rim(a,h,.011),normal(a),.006,.005);
  }
  // Forged loop handles with separate pivots, spigots and wooden grips.
  for(const s of [-1,1]){
    for(const sign of [-1,1]){
      const a=s*Math.PI/2+sign*.21;
      const c=rim(a,.215,.011);
      pin(steel,c,normal(a),.014,.022);
      pin(brass,rim(a,.215,.023),normal(a),.01,.01);
      const points=[c,V(.364*s,.224,c.z),V(.387*s,.247,c.z),V(.395*s,.258,c.z*.87),V(.396*s,.259,c.z*.6)];
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),10,.006,7),steel);
    }
    const grip=new THREE.LatheGeometry([[-.049,.004],[-.049,.011],[-.045,.014],[-.038,.014],
      [-.032,.012],[.032,.012],[.038,.014],[.045,.014],[.049,.011],[.049,.004]].map(([h,r])=>new THREE.Vector2(r,h)),16);
    add(grip,staves[0],V(.396*s,.259,0),V(0,0,1));
    for(const z of [-.044,.044])pin(brass,V(.396*s,.259,z),V(0,0,1),.0145,.005);
  }

  // The board sits on its feet and leans against the rear staves.
  const tilt=-.52, pivot=V(-.022,.035,-.071);
  const front=V(0,0,1).applyAxisAngle(V(1,0,0),tilt);
  const local=(x,y,z)=>V(x,y,z).applyAxisAngle(V(1,0,0),tilt).add(pivot);
  function put(g,m,x=0,y=0,z=0,horiz=false){
    if(m.map){
      const {position:p,uv}=g.attributes;
      for(let i=0;i<p.count;i++){
        const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
        uv.setXY(i,(horiz?b:a)*2.13+c+x*1.81,(horiz?a:b)*1.51+c+y);
      }
    }
    add(g.rotateX(tilt),m,local(x,y,z));
  }
  function plank(m,x,y,z,w,h,d,r=.003,across=false){
    put(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z,across);
  }
  for(const s of [-1,1]){
    plank(ash,.139*s,.357,0,.036,.714,.041,.006);
    plank(staves[1],.126*s,.358,.017,.004,.433,.008,.002);
    plank(staves[1],.126*s,.358,-.017,.004,.433,.008,.002);
    for(const y of [.107,.601,.686]){
      for(const f of [-1,1]){
        const n=front.clone().multiplyScalar(f);
        pin(dark,local(.139*s,y,.0205*f),n,.0063,.002);
        pin(brass,local(.139*s,y,.022*f),n,.005,.003);
      }
    }
  }
  plank(cherry,0,.105,0,.255,.061,.037,.006,true);
  plank(ash,0,.137,.026,.252,.021,.051,.004,true);
  const crest=new THREE.Shape();
  crest.moveTo(-.125,.572);crest.lineTo(.125,.572);crest.lineTo(.125,.695);
  crest.bezierCurveTo(.054,.694,.092,.733,0,.733);
  crest.bezierCurveTo(-.092,.733,-.054,.694,-.125,.695);crest.closePath();
  const hole=new THREE.Path();
  hole.moveTo(-.051,.649);hole.absarc(-.051,.666,.017,-Math.PI/2,-Math.PI*1.5,true);
  hole.lineTo(.051,.683);hole.absarc(.051,.666,.017,Math.PI/2,-Math.PI/2,true);
  hole.closePath();crest.holes.push(hole);
  put(new THREE.ExtrudeGeometry(crest,{depth:.028,curveSegments:10,bevelSize:.003,bevelThickness:.003,bevelSegments:2}),
    cherry,0,0,-.014,true);
  for(const f of [-1,1]){
    plank(ash,0,.589,.018*f,.248,.024,.012,.003,true);
    plank(staves[2],0,.611,.017*f,.231,.004,.003,.001,true);
  }
  // Deep-pressed zinc sheet. A single folded cross section continues around
  // the top edge and down the back so both board faces have working ribs.
  const folds=[];
  for(let j=0;j<=176;j++){
    const h=.134+.448*j/176,z=.009*Math.cos(j*TAU/8);
    folds.push([local(-.123,h,z+.0015),local(.123,h,z+.0015)]);
  }
  for(let j=176;j>=0;j--){
    const h=.134+.448*j/176,z=.009*Math.cos(j*TAU/8);
    folds.push([local(-.123,h,z-.0015),local(.123,h,z-.0015)]);
  }
  surface(folds,zinc);
  for(let j=1;j<22;j++){
    const y=.134+j*(.448/22);
    surface([[local(-.123,y-.001,.0106),local(.123,y-.001,.0106)],
      [local(-.123,y+.001,.0106),local(.123,y+.001,.0106)]],ridge);
  }
  plank(soap,-.037,.165,.031,.097,.037,.044,.011,true);

  // An opaque laundry-water surface, with islands of suds at the board.
  const level=.121;
  const pool=[];
  for(let j=0;j<=22;j++){
    const r=(22.001-j)/22;
    pool.push(Array.from({length:64},(_,k)=>{
      const a=TAU*k/64;
      const x=.31*r*Math.sin(a),z=.252*r*Math.cos(a);
      const d=Math.hypot(x-.02,z+.058);
      const ripple=.0019*Math.sin(d*102+x*13)+.0009*Math.cos(108*z+31*x);
      return V(x,level+ripple,z);
    }));
  }
  surface(pool,water,true);
  for(const [x,z,rx,rz] of [[-.155,-.051,.094,.035],[.09,-.037,.125,.044],[.223,.05,.04,.07],[-.19,.112,.056,.033]]){
    ball(lather,V(x,level,z),rx,.01,rz,18);
    for(let j=0;j<14;j++){
      const r=.006+.011*(1+Math.cos(j*31.1+x*4))*.5;
      const t=j*2.4,rad=Math.sqrt((j+1)/14);
      ball(j%4?lather:bubbles,V(x+Math.cos(t)*rx*rad,level+.005,z+Math.sin(t)*rz*rad),r,r*.85,r,8);
    }
  }
  // A wet striped hand towel follows the tapered wall, curling over the rim.
  towel.side=stripe.side=hem.side=THREE.DoubleSide;
  const drape=[[.139,-.076],[.197,-.055],[.248,-.039],[.268,-.035],[.279,-.025],
    [.282,-.013],[.281,.003],[.274,.014],[.247,.022],[.208,.029],[.162,.036],
    [.144,.041],[.139,.041],[.13,.042],[.115,.043],[.106,.044],[.101,.044],[.088,.045]];
  const rows=drape.map(([h,d],i)=>Array.from({length:31},(_,k)=>{
    const u=k/30;
    const a=-.55+(u-.5)*.612+.04*Math.sin(i*.34);
    const w=.007*Math.cos(21*u+i*.28)+.003*Math.sin(34*u-i*.24);
    const y=h+.0055*Math.sin(10*u+i*.3)*(i<8?.34:1)+.011*u*Math.max(0,i-8)/9;
    return rim(a,y,d+w*(i<8?.41:1));
  }));
  for(const [a,b,m] of [[0,11,towel],[11,12,stripe],[12,13,towel],[13,14,stripe],
     [14,15,towel],[15,16,stripe],[16,17,hem]])surface(rows.slice(a,b+1),m);
  for(const k of [0,30])add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rows.map(r=>r[k])),30,.0019,5),hem);
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rows[17]),32,.0021,5),hem);
  for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);
    mesh.name=m.name;group.add(mesh);
  }
  return group;
}
