import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Curb inlet, longitudinal direction X. Seat the casting 0.15 m below road level
// so the grate is flush. The upright throat backs onto the curb on the -Z side.
export const view=[.47,.93,1];

export function createProp() {
  const prop = new THREE.Group();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi;
  const mat = (name,color,roughness=.74,metalness=0) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const parts = new Map();
  function put(m,g,x=0,y=0,z=0,rot) {
    if(rot) {
      if(rot.isQuaternion) g.applyQuaternion(rot);
      else g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    }
    g.translate(x,y,z);
    if(m.vertexColors) {
      // Oxide gathers on the bottom faces and at the ends of the castings.
      const p=g.attributes.position,n=g.attributes.normal;
      const rgb=[];
      for(let i=0;i<p.count;i++) {
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const wave=Math.sin(27*x+17*z)*Math.sin(43*y-21*z+8*x);
        const v=.76+.22*n.getY(i)+.08*wave;
        const rust=Math.max(0,(wave-.41)*.53)+Math.max(0,.116-y)*.8;
        rgb.push(v+rust*1.7,v-rust*.29,v-rust*.62);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    }
    if(!parts.has(m)) parts.set(m,[]);
    const geom=g.index ? g.toNonIndexed() : g;
    parts.get(m).push(geom);
  }
  function box(m,x,y,z,w,h,d,r=0,rot) {
    put(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rot);
  }
  function rod(m,a,b,r,n=12,rb=r) {
    const p=V(...a), q=V(...b), mid=p.clone().lerp(q,.5), delta=q.sub(p);
    put(m,new THREE.CylinderGeometry(rb,r,delta.length(),n),...mid.toArray(),
        new THREE.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
  }
  function pipe(m,pts,r,n=10,sides=7) {
    const c=new THREE.CatmullRomCurve3(pts.map(v=>V(...v)));
    put(m,new THREE.TubeGeometry(c,n,r,sides,false));
  }
  function sheet(m,outline,d,bevel,x,y,z,rot) {
    const s=new THREE.Shape(outline.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!bevel,
      bevelSegments:1,bevelSize:bevel,bevelThickness:bevel});
    put(m,g.translate(0,0,-d/2),x,y,z,rot);
  }
  function finish() {
    for(const [m,geos] of parts) {
      const mesh=new THREE.Mesh(mergeGeometries(geos,false),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }

  prop.name='Dock street • combined curb inlet and rain grate';
  const outer=mat('Seasoned blue cast iron','#4a5a61',.53,.58),
    arch=mat('Verdigris on cast iron','#3d5e60',.52,.52),
    inside=mat('Dark well casting','#26393f',.75,.37),
    iron=mat('Grate bars in pewter gray','#68777b',.47,.57),
    abraded=mat('Polished high spots','#83918e',.44,.57),
    scale=mat('Flaking oxide','#8a5040',.76,.36),
    brass=mat('Old bronze hinge pins','#aa7847',.45,.61),
    head=mat('Dark forged bolt heads','#525553',.51,.62),
    pool=mat('Standing rainwater','#183c40',.23,.11),
    ripple=mat('Stray glints on water','#467371',.23,.25),
    shadow=mat('Recess in curb opening','#1d2e31',.96),
    ochre=mat('Old sycamore leaf','#c47d37',.85),
    yellow=mat('Dry ochre veins','#e2ac5d',.83),
    brown=mat('Red fallen leaf','#9e492f',.84);
  for(const m of [outer,arch,iron,abraded])m.vertexColors=true;
  const screw=(x,y,z,r,rot)=>{
    rod(scale,[x,y-.002,z],[x,y+.001,z],r*1.39,13);
    rod(inside,[x,y,z],[x,y+.003,z],r*1.17,13);
    rod(head,[x,y+.002,z],[x,y+.008,z],r,6,r*.88);
    box(inside,x,y+.0081,z,r*1.51,.0012,.003,0,[0,rot,0]);
  };
  // A radiused picture-frame casting with an actual open center.
  function rim(m,outerW,outerD,innerW,innerD,zOutside,zInside,y,d,b,r) {
    function outline(w,l,z){
      const path=new THREE.Shape(),x=w/2,h=l/2,a=r;
      path.moveTo(-x+a,-z-h);
      path.lineTo(x-a,-z-h);
      path.quadraticCurveTo(x,-z-h,x,-z-h+a);
      path.lineTo(x,-z+h-a);
      path.quadraticCurveTo(x,-z+h,x-a,-z+h);
      path.lineTo(-x+a,-z+h);
      path.quadraticCurveTo(-x,-z+h,-x,-z+h-a);
      path.lineTo(-x,-z-h+a);
      path.quadraticCurveTo(-x,-z-h,-x+a,-z-h);
      return path;
    }
    const s=outline(outerW,outerD,zOutside);
    s.holes.push(outline(innerW,innerD,zInside));
    const g=new THREE.ExtrudeGeometry(s,{depth:d,steps:1,curveSegments:4,
      bevelSize:b,bevelThickness:b,bevelSegments:1,bevelEnabled:true});
    put(m,g,0,y,0,[-pi/2,0,0]);
  }
  // Sump, seating shoulder and inlet lip
  box(inside,0,.021,0,.855,.042,.604,.014);
  rim(outer,.842,.597,.764,.453,0,.034,.028,.077,.006,.025);
  rim(inside,.878,.619,.677,.363,0,.034,.085,.024,.004,.024);
  rim(outer,.917,.661,.772,.478,0,.036,.112,.031,.006,.035);
  rim(iron,.735,.439,.681,.377,.036,.036,.115,.026,.006,.024);
  box(pool,0,.047,.032,.764,.013,.483,.003);
  for(let i=0;i<3;i++)put(ripple,new THREE.TorusGeometry(.065+.033*i,.0015,5,24,4.95),
    -.129,.055,.12,[-pi/2,0,.82*i]);
  for(const s of [-1,1]){
    for(let i=-3;i<=3;i++)
      box(outer,.116*i,.064,.302*s,.031,.075,.015,.005);
    for(let i=-1;i<=1;i++)
      box(outer,.429*s,.067,.172*i,.019,.081,.04,.005);
    for(const z of [-.168,.278]) screw(s*.414,.149,z,.017,s*z*3);
    for(let i=-3;i<=3;i++){
      box(abraded,s*.416,.149,.052+i*.047,.022,.004,.022,.002,[0,pi/4,0]);
    }
    box(outer,.374*s,.141,.036,.008,.008,.389,.003);
  }

  // Two banks of sweep bars, staggered openings and a strong central spine.
  box(iron,0,.129,.036,.71,.035,.052,.006);
  box(outer,0,.144,.036,.658,.007,.018,.003);
  for(let i=-5;i<=5;i++) {
    const x=i*.0591;
    for(const s of [-1,1]){
      const z=.036+s*.102;
      const yaw=s*(i%2===0?.115:.11);
      box(iron,x,.127,z,.029,.039,.185,.0055,[0,yaw,0]);
      box(abraded,x,.146,z,.011,.0022,.142,.001,[0,yaw,0]);
      for(const t of [-1,1])
        box(iron,x+s*t*.009,.125,z+t*.076,.035,.032,.025,.005,[0,yaw,0]);
    }
    if(i!==0)box(abraded,x,.148,.036,.012,.003,.012,.001,[0,pi/4,0]);
  }
  // Recessed lifting eye folded into a cup in the center rib
  rod(outer,[0,.118,.036],[0,.149,.036],.045,24,.041);
  rod(inside,[0,.147,.036],[0,.15,.036],.033,24);
  put(brass,new THREE.TorusGeometry(.022,.004,7,24),
    0,.153,.036,[-pi/2,0,0]);
  rod(abraded,[-.014,.153,.014],[.014,.153,.014],.006,10);

  // Hinges, chisel recesses and worn perimeter
  for(const s of [-1,1]){
    const x=.242*s;
    box(outer,x,.144,-.178,.144,.015,.052,.005);
    rod(brass,[x-.081,.15,-.192],[x+.081,.15,-.192],.011,10);
    for(let j=-1;j<=1;j++){
      const cx=x+j*.047;
      rod(j?arch:iron,[cx-.021,.15,-.192],[cx+.021,.15,-.192],.018,12);
    }
    box(inside,s*.245,.147,.258,.073,.005,.019,.002);
    box(abraded,s*.245,.15,.267,.075,.004,.005,.001);
    for(let i=0;i<9;i++) {
      const t=(i+.5)*.041*s;
      box(abraded,t,.149,.302,.019,.004,.019,.002,[0,pi/4,0]);
    }
  }

  // Recessed curb hood. Rolled bottom edges and a cambered rain cap.
  box(arch,0,.219,-.311,.86,.156,.055,.012);
  box(shadow,0,.21,-.281,.746,.129,.031,.008);
  for(const s of [-1,1]){
    sheet(arch,[[.182,.139],[.323,.139],[.323,.284],[.231,.281],
      [.22,.261],[.22,.223],[.212,.187],[.182,.152]],.064,.005,
      s*.394,0,0,[0,pi/2,0]);
    box(outer,s*.395,.214,-.243,.053,.143,.055,.008,[.092,0,0]);
    rod(inside,[s*.395,.232,-.224],[s*.395,.232,-.208],.019,12);
    rod(brass,[s*.395,.232,-.212],[s*.395,.232,-.203],.014,6);
    box(arch,s*.394,.218,-.337,.037,.133,.009,.004);
  }
  for(let i=-3;i<=3;i++){
    const x=i*.093;
    box(arch,x,.205,-.235,.026,.13,.053,.006,[-.08,0,0]);
    box(iron,x,.204,-.21,.011,.099,.009,.004,[-.08,0,0]);
    for(const y of [.159,.267])
      box(outer,x,y,-.234,.037,.021,.062,.004);
  }
  const crown=[[-.443,.268],[-.443,.288],[-.427,.302],[-.173,.302],
    [-.138,.318],[-.082,.339],[0,.348],[.082,.339],[.138,.318],[.173,.302],
    [.427,.302],[.443,.288],[.443,.268],[.412,.26],[-.412,.26]];
  sheet(arch,crown,.124,.006,0,0,-.272);
  box(iron,0,.27,-.205,.849,.017,.014,.005);
  box(iron,0,.27,-.338,.849,.017,.012,.004);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      box(iron,s*(.187+i*.036),.308,-.273,.014,.004,.086,.002);
    }
    rod(scale,[s*.382,.306,-.267],[s*.382,.31,-.267],.021,14);
    rod(head,[s*.382,.31,-.267],[s*.382,.316,-.267],.015,6);
  }
  // Cast fan of short flutes set into the high point of the rain hood.
  for(let i=-3;i<=3;i++){
    const a=i*.367;
    rod(iron,[.043*Math.sin(a),.269+.025*Math.cos(a),-.203],
      [.119*Math.sin(a),.269+.066*Math.cos(a),-.203],.004,7,.006);
  }
  rod(outer,[0,.287,-.21],[0,.287,-.195],.025,16);
  rod(brass,[0,.287,-.197],[0,.287,-.192],.016,8);

  // Folded leaves caught on the bars. Low relief veins follow the curled blade.
  function leaf(m,x,y,z,angle,w,l,flip) {
    const q=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),angle);
    const pt=(u,v,h)=>V(w*u,l*h*flip,l*v).applyQuaternion(q).add(V(x,y,z)).toArray();
    const profile=[[0,-.55],[.39,-.367],[.27,-.313],[.52,-.203],[.427,-.102],
      [.39,.079],[.408,.151],[.28,.217],[0,.504]];
    const crest=v=>.043+.17*v*v+.021*Math.sin(v*7);
    for(let i=0;i<profile.length-1;i++)for(const s of [-1,1]){
      const [u,v]=profile[i],[a,b]=profile[i+1];
      const pos=[],add=(p,q,r)=>pos.push(...p,...q,...r);
      const mid=pt(0,v,crest(v)),end=pt(0,b,crest(b));
      const p=pt(s*u,v,crest(v)-.084*u+.018*s*u),q=pt(s*a,b,crest(b)-.084*a+.018*s*a);
      if(u>0)add(mid,p,q);
      if(a>0)add(mid,q,end);
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.computeVertexNormals();
      m.side=THREE.DoubleSide;
      put(m,g);
      if(i%2&&i<7)rod(yellow,pt(0,v-.1,crest(v-.1)+.007),q,.00072,5,.00034);
    }
    pipe(yellow,[-.79,-.55,-.17,.11,.45].map(v=>pt(0,v,crest(v)+.005)),.001,9,5);
  }
  leaf(ochre,-.233,.145,.162,.8,.084,.147,1);
  leaf(brown,.265,.146,-.103,-1.13,.058,.108,1);
  leaf(ochre,.284,.151,-.125,-.552,.037,.084,1);
  return finish();
}
