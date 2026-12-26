import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.785,.395,1];

// Four-metre through bay. Align the two open ends at x = +/-2 m with the
// factory floors at y = 0. The +Z side faces the street. 2 m overall width,
// clear walk between handrails 1.50 m. No end wall or projecting connector.
export function createProp() {
  const root=new THREE.Group();
  root.name='Glazed iron factory link bridge';
  const vec=(...p)=>new THREE.Vector3(...p);
  const Y=vec(0,1,0), Z=vec(0,0,1);
  function paint(name,color,metalness,roughness,opts={}) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...opts});
  }
  const teal=paint('Bottle teal ironwork',0x255052,.42,.42);
  const rolled=paint('Worn edges of rolled iron',0x457774,.48,.37);
  const steel=paint('Blue grey steel web',0x394e58,.54,.43);
  const shadow=paint('Black iron in lap joints',0x26383e,.56,.53);
  const red=paint('Oxide red lattice braces',0xa44930,.44,.43);
  const rim=paint('Rubbed red oxide flanges',0xcb7147,.52,.37);
  const rivet=paint('Bronze capped rivets',0xd0985a,.72,.31);
  const zinc=paint('Galvanized gutter lining',0x849092,.67,.41,{side:THREE.DoubleSide});
  const rail=paint('Worn chestnut rail',0xb76831,.09,.38);
  const timber=[0xb47d4d,0xc28c56,0xc68e57,0xaf774a].map((color,i)=>
    paint('Waxed oak decking '+(i+1),color,.04,.58));
  const glassOpts={transparent:true,depthWrite:false,side:THREE.DoubleSide};
  const panes=paint('Pale blue rolled window glass',0x9ddde6,.23,.165,{...glassOpts,opacity:.36});
  const clerestory=paint('Sea green wired transom glass',0x55a9aa,.2,.21,{...glassOpts,opacity:.56});
  const roof=paint('Frosted barrel roof lights',0x92c9d1,.19,.21,{...glassOpts,opacity:.47});
  const reflection=paint('Bright streaks on rolled glass',0xe8fbfb,.04,.15,
    {transparent:true,opacity:.23,depthWrite:false,side:THREE.DoubleSide});
  const batches=new Map();
  function solid(g,m,pos,rotation) {
    if(rotation?.isQuaternion) g.applyQuaternion(rotation);
    else if(rotation) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)));
    g.translate(...pos);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function box(m,x,y,z,w,h,d,r=0,rot) {
    const geo=r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    solid(geo,m,[x,y,z],rot);
  }
  function beam(m,a,b,w,d,r=0) {
    const p=vec(...a), q=vec(...b), dir=q.clone().sub(p);
    const angle=new THREE.Quaternion().setFromUnitVectors(Y,dir.clone().normalize());
    box(m,...p.lerp(q,.5).toArray(),w,dir.length(),d,r,angle);
  }
  function cap(x,y,z,axis=Z,r=.018) {
    const g=new THREE.CylinderGeometry(r*.72,r,r*.57,7,1,false);
    solid(g,rivet,[x,y,z],new THREE.Quaternion().setFromUnitVectors(Y,axis));
  }
  function flatGlass(m,g,p,r=0,order=1) {
    const obj=new THREE.Mesh(g,m);
    obj.name=m.name;
    obj.position.fromArray(p);
    obj.rotation.y=r;
    obj.renderOrder=order;
    root.add(obj);
  }
  function shape(m,outline,z,depth) {
    const s=new THREE.Shape(outline.map(a=>new THREE.Vector2(...a)));
    const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1});
    solid(g,m,[0,0,z-depth/2]);
  }

  // Timber deck on steel joists. Diagonal straps, bottom flanges and
  // bearing seats remain visible from the pavement underneath the bridge.
  box(shadow,0,-.077,0,3.974,.036,1.83);
  for(let i=0;i<20;i++) {
    const shift=i===0 ? .048 : i===19 ? -.048 : 0;
    box(timber[(i*7+(i*i>>2))%4],-1.9+i*.2+shift,-.031,0,.198-2*Math.abs(shift),.062,1.79,.004);
  }
  for(let j=-2;j<=2;j++) {
    const x=j*.973;
    box(steel,x,-.162,0,.048,.164,1.8);
    box(rolled,x,-.245,0,.105,.027,1.79);
  }
  for(const sign of [-1,1]) {
    const n=vec(0,0,sign);
    for(let k=0;k<2;k++) {
      const y=sign>0 ? -.259 : -.285;
      const angle=Math.atan2(1.58*sign,1.93);
      box(steel,-.965+1.93*k,y,0,Math.hypot(1.93,1.58),.026,.062,.004,[0,angle,0]);
    }
    const at=(m,x,y,z,w,h,d,r=0)=>box(m,x,y,z*sign,w,h,d,r);
    // Riveted lower plate girder with an arched haunch over each bearing.
    at(steel,0,-.149,.879,4,.263,.076);
    at(teal,0,-.279,.88,4,.052,.202,.007);
    at(rolled,0,-.031,.884,4,.065,.196,.008);
    at(shadow,0,-.077,.921,4,.018,.026);
    at(rolled,0,-.25,.925,4,.018,.038);
    for(const end of [-1,1]) {
      const haunch=[[.97,-.299],[1.16,-.324],[1.35,-.356],[1.52,-.424],
        [1.68,-.511],[1.82,-.632],[1.885,-.697],[2,-.697],[2,-.29]];
      shape(teal,haunch.map(([a,b])=>[a*end,b]),.88*sign,.084);
      for(let i=1;i<7;i++) {
        const a=haunch[i-1],b=haunch[i];
        beam(rolled,[a[0]*end,a[1],.88*sign],[b[0]*end,b[1],.88*sign],.036,.161);
      }
      at(steel,end*1.94,-.493,.88,.12,.43,.194,.007);
      for(const y of [-.36,-.49,-.62]) cap(end*1.94,y,sign*.982,n,.021);
      for(const s of [-1,1]) cap(end*1.693,-.411+s*.047,sign*.924,n,.014);
    }
    for(let j=-4;j<=4;j++) {
      const x=j*.484;
      at(rolled,x,-.154,.94,.062,.215,.045);
      for(const y of [-.21,-.106]) cap(x,y,sign*.963,n);
    }
    // Uprights, toe guards and the deep rail-height girder.
    at(teal,0,.072,.892,4,.153,.112,.008);
    at(rolled,0,.152,.904,4,.032,.126);
    at(teal,0,1.003,.892,4,.103,.119,.009);
    at(rolled,0,1.054,.897,4,.024,.137);
    at(teal,0,1.824,.895,4,.052,.092);
    at(rolled,0,1.848,.927,4,.014,.039);
    at(teal,0,2.202,.883,4,.139,.152,.009);
    at(rolled,0,2.132,.909,4,.019,.098);
    at(shadow,0,2.161,.962,4,.021,.011);
    for(let j=-2;j<=2;j++) {
      const x=j*(Math.abs(j)===2 ? .958:1), main=j%2===0;
      const w=main ? .124:.081;
      at(teal,x,1.127,.884,w,2.23,.132,.008);
      at(rolled,x,1.592,.946,w*.45,1.08,.022);
      at(teal,x,1.001,.814,.054,.135,.154);
      at(rolled,x,1.004,.818,.046,.03,.171);
      // Rectangular shoe and a gusset where the post meets the eave.
      at(rolled,x,.171,.883,w+.006,.226,.17,.004);
      at(steel,x,2.123,.9,w+.006,.205,.148,.005);
      if(main) {
        for(const y of [2.09,2.181]) cap(x,y,sign*.976,n);
        for(const side of [-1,1]) {
          if(j*side>0) continue;
          shape(teal,[[x,2.146],[x+side*.244,2.146],[x+side*.055,1.968],[x,1.968]],
            sign*.948,.031);
          cap(x+side*.107,2.097,sign*.965,n,.0135);
        }
      }
      if(j<2) {
        at(teal,j+.5,1.993,.9,.03,.287,.063);
      }
    }
    at(rail,0,1.068,.778,4,.067,.063,.018);
    // Alternating diagonals form a Warren truss outside the glazing;
    // the two narrow lips follow the rolled angle on each member.
    for(let j=-2;j<2;j++) {
      const a=[Math.max(-1.925,j),j%2===0 ? .117:1.006,sign*.952];
      const b=[Math.min(1.925,j+1),j%2===0?1.006:.117,sign*.952];
      beam(red,a,b,.093,.05,.006);
      const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
      for(const edge of [-.035,.035]) {
        const p=[a[0]-dy/l*edge,a[1]+dx/l*edge,sign*.981];
        const q=[b[0]-dy/l*edge,b[1]+dx/l*edge,sign*.981];
        beam(rim,p,q,.014,.014);
      }
    }
    for(let j=-2;j<=2;j++) {
      const x=j*(Math.abs(j)===2 ? .951:1),h=j%2===0 ? .13:.98;
      at(red,x,h,.978,.185,.15,.034,.007);
      for(const d of [-1,1]) cap(x+d*.05,h,sign*.994,n,.018);
    }
    // Long sloping reflections are on the glass behind the iron stiles.
    flatGlass(panes,new THREE.PlaneGeometry(3.87,1.68),[0,.984,sign*.895]);
    flatGlass(clerestory,new THREE.PlaneGeometry(3.87,.313),[0,1.991,sign*.895]);
    const streaks=new THREE.BufferGeometry(), pos=[],uv=[],index=[];
    for(const [x,w] of [[-1.72,.16],[-1.45,.049],[-.4,.065],[.58,.244],[.91,.061]]) {
      const q=pos.length/3;
      pos.push(x,.175,0,x+w,.175,0,x+w+.797,1.81,0,x+.797,1.81,0);
      uv.push(0,0,1,0,1,1,0,1);
      index.push(q,q+1,q+2,q,q+2,q+3);
    }
    streaks.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    streaks.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    streaks.setIndex(index);
    streaks.computeVertexNormals();
    flatGlass(reflection,streaks,[0,0,sign*.897],0,2);

    // Both factory thresholds and the visible end return of each post.
    box(steel,sign*1.952,-.033,0,.096,.066,1.666,.005);
    box(steel,sign*1.963,-.163,0,.044,.176,1.776);
    box(rolled,sign*1.979,-.078,0,.042,.033,1.77);
    box(rolled,sign*1.981,-.244,0,.038,.029,1.79);
    for(let j=-2;j<=2;j++) {
      box(teal,sign*1.984,-.16,j*.348,.017,.148,.074);
      cap(sign*1.993,-.16,j*.348,vec(sign,0,0),.021);
    }
    for(const side of [-1,1]) {
      const axis=vec(sign,0,0);
      box(rolled,sign*1.985,1.18,side*.885,.014,1.86,.087,.003);
      for(const h of [.272,.773,1.237,1.962,2.081]) cap(1.993*sign,h,.879*side,axis,.021);
      for(const z of [.27,.72]) cap(1.956*sign,-.005,z*side,Y,.017);
    }
  }
  // Curved roof. All five ribs and the six courses of glazing share a
  // common cylindrical centre, with a clear opening below at either end.
  const radius=1.306, base=1.302, limit=Math.asin(.901/radius);
  const arc=(r,a)=>[base+r*Math.cos(a),r*Math.sin(a)];
  for(let j=0;j<6;j++) {
    const f0=(j/3-1)*limit,f1=((j+1)/3-1)*limit;
    const p=[],u=[],idx=[];
    for(let i=0;i<=6;i++) {
      const a=f0+(f1-f0)*i/6;
      for(const x of [-1.956,1.956]) {
        p.push(x,...arc(radius,a));
        u.push(x/3.912+.5,i/6);
      }
      const q=2*i;
      if(i) idx.push(q-2,q,q-1,q-1,q,q+1);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    flatGlass(roof,geo,[0,0,0]);
  }
  for(let j=-3;j<=3;j++) {
    const a=j*limit/3;
    box(j===0?teal:rolled,0,...arc(radius,a),3.937,j===0 ? .086:.047,j===0 ? .106:.049,.007,[a,0,0]);
  }
  for(let j=-2;j<=2;j++) {
    const broad=j%2===0,x=j*(Math.abs(j)===2 ? .956:1);
    const path=[];
    for(let i=-15;i<=15;i++) path.push(arc(radius+.03,limit*i/15));
    for(let i=15;i>=-15;i--) path.push(arc(radius-(broad ? .117:.066),limit*i/15));
    // Extrusion runs along X. Local XY maps to world YZ.
    const thickness=broad ? .127:.073;
    const geo=new THREE.ExtrudeGeometry(new THREE.Shape(path.map(p=>new THREE.Vector2(...p))),
      {depth:thickness,bevelEnabled:false});
    solid(geo,teal,[x-thickness/2,0,0],new THREE.Quaternion(.5,.5,.5,.5));
    if(Math.abs(j)===2) {
      const side=Math.sign(j);
      const profile=[];
      for(let i=-15;i<=15;i++) profile.push(arc(radius+.006,limit*i/15));
      for(let i=15;i>=-15;i--) profile.push(arc(radius-.087,limit*i/15));
      const band=new THREE.ExtrudeGeometry(new THREE.Shape(profile.map(p=>new THREE.Vector2(...p))),
        {depth:.019,bevelEnabled:false});
      solid(band,rolled,[side*1.982-.0095,0,0],new THREE.Quaternion(.5,.5,.5,.5));
      for(let i=-4;i<=4;i++) cap(side*1.991,...arc(radius-.044,limit*i/4.65),vec(side,0,0),.025);
    }
    if(broad) {
      for(const side of [-1,1]) {
        const up=[x,2.35,side*.557], down=[x,1.948,side*.84];
        beam(teal,up,down,.071,.067,.005);
      }
    }
  }
  // Shallow half-round rain channels tucked against the outer eaves.
  for(const side of [-1,1]) {
    const gutter=new THREE.CylinderGeometry(.09,.09,4,12,1,true,0,Math.PI);
    gutter.rotateZ(Math.PI/2);
    gutter.rotateX(Math.PI);
    solid(gutter,zinc,[0,2.273,side*.91]);
    box(rim,0,2.274,side*.988,4,.024,.024,.006);
  }
  for(const [m,geometries] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(geometries,false),m);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
