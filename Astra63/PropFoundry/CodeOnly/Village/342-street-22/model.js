import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.62,.49,1];

export function createProp(){
  const root=new THREE.Group(), batches=new Map();
  root.name='Four way telegraph saddle and double petticoat insulators';
  const vec=(...p)=>new THREE.Vector3(...p), Y=vec(0,1,0);
  const pi=Math.PI, tau=pi*2;
  const surface=(name,color,roughness=.42,metalness=.58)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const steel=surface('Dark oxidised iron',0x334853);
  const zinc=surface('Galvanised steel',0x91a5a4,.37,.72);
  const paint=surface('Deep viridian stove enamel',0x19605d,.37,.32);
  const bronze=surface('Weathered brass',0xb38042,.39,.7);
  const copper=surface('Drawn copper binding',0xd07a45,.34,.7);
  const wood=surface('Honey oak',0xae6033,.74,0);
  const cut=surface('Oak end grain',0x824531,.83,0);
  const glint=surface('Lighter fibres',0xde9253,.74,0);
  const blue=surface('Aquamarine pressed glass',0x329e98,.14,.21);
  const pool=surface('Moulded jade glass beads',0x67c9b3,.18,.17);
  const cream=surface('Warm salt glazed porcelain',0xf3dbaf,.24,.04);
  const clay=surface('Buff glazed stoneware',0xcd9e68,.26,.08);
  const gasket=surface('Tarred leather washers',0x483a31,.82,.07);
  const bolt=surface('Blued nuts',0x515d68,.41,.73);
  function add(m,g,x=0,y=0,z=0,q) {
    if(q)g.applyQuaternion(q);
    g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=.006){
    add(m,new RoundedBoxGeometry(w,h,d,1,r),x,y,z);
  }
  function pin(m,x,y,z,r,h,n=16,r2=r){
    add(m,new THREE.CylinderGeometry(r,r2,h,n),x,y,z);
  }
  function post(m,a,b,r,n=12){
    const p=vec(...a),v=vec(...b),mid=p.clone().lerp(v,.5);
    add(m,new THREE.CylinderGeometry(r,r,p.distanceTo(v),n),...mid.toArray(),
        new THREE.Quaternion().setFromUnitVectors(Y,v.sub(p).normalize()));
  }
  function tube(m,pts,r,n=18){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>vec(...p))),n,r,8));
  }
  function turned(m,x,y,z,profile,n=24,a=0,s=tau){
    add(m,new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n,a,s),x,y,z);
  }
  function stud(x,y,z,d=1,r=.029){
    const p=t=>[x,y,z+d*t*r];
    post(bronze,p(-.09),p(.22),r*1.4,16);
    post(bolt,p(.21),p(.77),r,6);
    post(zinc,p(.74),p(.88),r*.49,10);
  }
  function sliver(m,a,b,c){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c],3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1],2));
    g.computeVertexNormals();
    add(m,g);
  }
  // Oak web with rolled enamel edge protectors. The rear pole socket takes a 270 mm trunk.
  const z=.128;
  box(wood,0,.724,z,2.288,.17,.187,.009);
  for(const y of [.627,.821]) {
    box(paint,0,y,z,2.31,.037,.218,.008);
    box(zinc,0,y,z+.106,2.266,.009,.008,.002);
  }
  for(const d of [-1,1]){
    for(let j=0;j<32;j++){
      const x=-1.02+j*.064;
      const y=.724+.058*Math.cos(j*2.76), f=z+d*.094, t=.047+.047*Math.abs(Math.cos(j));
      sliver(j%3?cut:glint,[x-d*t,y-.003,f],[x+d*t,y+.001,f],[x,y+.004,f]);
    }
    const x=d*1.058;
    box(cut,d*1.145,.724,z,.01,.164,.18,.004);
    box(paint,x,.724,z,.085,.256,.23,.009);
    for(const s of [-1,1]) {
      stud(x,.724,z+s*.114,s,.025);
      stud(d*.525,.724,z+s*.094,s,.021);
    }
    box(steel,d*.725,.724,z,.081,.235,.226,.008);
    stud(d*.725,.723,z+.112,1,.027);
    stud(d*.725,.723,z-.112,-1,.027);
  }

  // Two complete slip collars behind the arm and a cast bed between them.
  box(steel,0,.414,.047,.183,.774,.114,.019);
  for(const y of [.099,.715]){
    turned(paint,0,y,-.12,[[.135,-.067],[.16,-.067],[.166,-.06],[.166,.06],
           [.16,.067],[.135,.067],[.135,-.067]],28);
    for(const s of [-1,1]){
      const v=y+s*.048;
      turned(bronze,0,v,-.12,[[.164,-.01],[.17,-.01],[.17,.01],[.164,.01]],28);
      box(steel,s*.178,y,-.12,.083,.118,.064,.01);
      stud(s*.195,y,-.151,-1,.02);
      stud(s*.195,y,-.088,1,.02);
    }
    box(paint,0,y,.141,.253,.198,.214,.023);
    box(steel,0,y,.25,.18,.157,.032,.017);
    stud(0,y,.265,1,.052);
  }
  // Tapering angle braces and cast concave ribs.
  for(const s of [-1,1]){
    const start=vec(s*.061,.102,.122),end=vec(s*.74,.633,.122),mid=start.clone().lerp(end,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(Y,end.clone().sub(start).normalize());
    const length=start.distanceTo(end);
    add(paint,new RoundedBoxGeometry(.079,length,.097,1,.012),...mid.toArray(),q);
    for(const f of [-1,1]){
      add(zinc,new RoundedBoxGeometry(.025,length-.04,.013,1,.004),mid.x,mid.y,mid.z+f*.048,q);
    }
    const path=[[.061,.174],[.1,.33],[.147,.431],[.283,.549],[.5,.619]];
    tube(paint,path.map(([x,y])=>[s*x,y,.121]),.031);
    tube(bronze,path.map(([x,y])=>[s*x,y,.147]),.009);
    box(paint,s*.713,.596,.123,.16,.062,.148,.012);
    for(const t of [.16,.7]){
      const p=start.clone().lerp(end,t);
      stud(p.x,p.y,.177,1,.017);
    }
  }

  function insulator(x,green){
    const body=green?blue:cream,edge=green?pool:clay;
    const h=.884;
    // Through shank, locking nut and bedding washers.
    pin(steel,x,.777,z,.032,.48,12);
    pin(bronze,x,.599,z,.06,.021);
    pin(bolt,x,.563,z,.047,.051,6);
    pin(zinc,x,.533,z,.024,.014,12);
    pin(gasket,x,.844,z,.073,.011);
    pin(bronze,x,.863,z,.076,.028,20,.083);
    pin(zinc,x,.906,z,.037,.068,14);
    // Nested hollow skirts and flared drip rims, grooved copper tie saddle.
    turned(body,x,h,z,[[.035,.111],[.062,.103],[.063,.021],[.083,.021],[.089,.031],
       [.088,.071],[.084,.12],[.099,.115],[.122,.034],[.145,.029],[.152,.036],
       [.153,.062],[.136,.087],[.115,.157],[.106,.18],[.123,.19],[.137,.204],
       [.137,.218],[.126,.228],[.093,.234],[.082,.247],[.082,.282],[.094,.29],
       [.115,.299],[.118,.317],[.11,.337],[.089,.36],[.057,.372],[.001,.376]],26);
    for(const [y,r] of [[.054,.151],[.213,.136],[.316,.117]]){
      turned(edge,x,h+y,z,[[r-.005,-.011],[r+.003,-.006],[r+.003,.006],[r-.005,.011]],26);
    }
    // Hand tied coils pass over the service groove, then loop back behind the head.
    const wrap=[];
    for(let i=0;i<=54;i++){
      const t=i/54,a=t*tau*2.2+.7;
      wrap.push([x+.088*Math.sin(a),h+.244+.039*t,z+.088*Math.cos(a)]);
    }
    tube(copper,wrap,.0095,52);
    tube(bronze,[[x-.09,h+.271,z+.045],[x-.076,h+.28,z+.068],
      [x-.051,h+.294,z+.083],[x-.03,h+.268,z+.087]],.008,9);
  }
  for(const s of [-1,1]){
    insulator(s*.285,false);
    insulator(s*.855,true);
  }
  for(const [m,geos] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);
    mesh.name=m.name;root.add(mesh);
  }
  return root;
}
