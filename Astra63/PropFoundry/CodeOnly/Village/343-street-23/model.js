import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.247,.24,1];

export function createProp() {
  const prop = new THREE.Group();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi;
  const mat = (name,color,roughness=.74,metalness=0) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const parts = new Map();
  let local = new THREE.Matrix4();
  function frame(x,y,z,yaw,fn) {
    const previous=local;
    local=previous.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z));
    fn();
    local=previous;
  }
  function put(m,g,x=0,y=0,z=0,rot) {
    if(rot) {
      if(rot.isQuaternion) g.applyQuaternion(rot);
      else g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    }
    g.translate(x,y,z).applyMatrix4(local);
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

  prop.name='Quayside public conveniences';
  const dark=mat('Bottle green cast iron','#204646',.56,.32),
    black=mat('Inside painted grille','#253638',.8,.21),
    body=mat('Municipal green enamel','#316760',.47,.17),
    trim=mat('Raised ribs and mouldings','#528477',.53,.17),
    edge=mat('Chalked edges','#86a597',.56,.09),
    teal=mat('Oxidised copper roofing','#437a73',.53,.41),
    seam=mat('Patina on standing seams','#71a796',.48,.32),
    brass=mat('Burred brass','#d39b4b',.33,.7),
    copper=mat('Burnished copper','#a85d3b',.46,.62),
    ashlar=mat('Threshold granite','#918777',.89),
    granite=mat('Sawn gritstone','#b6a991',.88),
    ochre=mat('Lacquered oak','#a35b31',.57),
    honey=mat('Oiled timber highlights','#bd7845',.5),
    seat=mat('Dark mahogany seat','#653321',.45),
    cream=mat('Salt glaze ivory','#e3dac1',.49),
    china=mat('Sanitary porcelain','#f2efdf',.23),
    tiles=mat('Celadon wash tile','#b2c6b6',.32),
    glaze=mat('Turquoise dado','#528882',.33),
    glass=mat('Textured opal glass','#b1cbc2',.28,.11),
    signal=mat('Red enamel indicator','#c6523c',.44),
    pool=mat('Water in trap','#6f9b9c',.19,.1),
    drain=mat('Leaded waste pipe','#586363',.51,.45);
  const ball=(m,x,y,z,r,n=12)=>put(m,new THREE.SphereGeometry(r,n,8),x,y,z);
  const post=(m,x,z,low,high,r,r2=r,n=12)=>rod(m,[x,low,z],[x,high,z],r,n,r2);
  const disc=(m,x,y,z,r,d,n=16)=>rod(m,[x,y,z-d/2],[x,y,z+d/2],r,n);
  // Taper the upper ring of a closed prism, retaining crisp faces.
  function taper(m,x,y,z,w,h,d,w2,d2){
    const g=new THREE.BoxGeometry(w,h,d);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++) if(p.getY(i)>0){
      p.setX(i,p.getX(i)*w2/w);
      p.setZ(i,p.getZ(i)*d2/d);
    }
    g.computeVertexNormals();
    put(m,g,x,y,z);
  }
  box(ashlar,0,.073,0,2.93,.146,1.983,.028);
  box(granite,0,.159,0,2.83,.075,1.906,.017);
  box(dark,0,.202,0,2.787,.052,1.816,.009);
  for(const s of [-1,1]) {
    box(granite,s*.656,.202,.852,1.107,.081,.259,.013);
    for(let i=-1;i<=1;i++)box(ashlar,s*.656,.243,.859+i*.042,.99,.006,.012);
    box(cream,s*.656,.217,0,1.219,.031,1.601);
  }

  // Integral partition and cast wall panels, glazed dado inside each stall.
  box(cream,0,1.364,0,.085,2.328,1.671);
  for(const s of [-1,1]) {
    box(tiles,s*.045,.693,0,.021,.916,1.608);
    box(glaze,s*.051,1.16,0,.022,.052,1.621);
  }
  function panel(w) {
    box(body,0,1.222,0,w,2.074,.081);
    box(cream,0,1.686,-.049,w,1.13,.022);
    box(tiles,0,.698,-.049,w,.912,.024);
    box(glaze,0,1.16,-.055,w,.057,.029);
    box(dark,0,.285,.044,w,.171,.052,.01);
    for(const [y,h] of [[.749,.637],[1.638,.827]]){
      box(dark,0,y,.044,w-.113,h,.042,.018);
      box(trim,0,y,.069,w-.159,h-.05,.026,.01);
      box(body,0,y,.086,w-.214,h-.103,.03,.013);
    }
    for(const y of [.38,1.138,2.12]) {
      box(trim,0,y,.064,w,.057,.056,.009);
      box(dark,0,y-.032,.059,w,.019,.046);
    }
    // Pressed lozenge on the upper panel
    box(trim,0,1.638,.097,.232,.232,.026,.012,[0,0,pi/4]);
    box(body,0,1.638,.116,.173,.173,.023,.009,[0,0,pi/4]);
    disc(brass,0,1.638,.137,.039,.019,8);
  }
  function transom(w) {
    box(dark,0,2.338,0,w,.361,.126);
    box(glass,0,2.343,.05,w-.087,.232,.051,.012);
    box(glass,0,2.343,-.068,w-.087,.232,.035);
    for(let i=-2;i<=2;i++)box(body,i*(w-.071)/6,2.343,.083,.032,.253,.033,.006);
    box(trim,0,2.471,.073,w,.036,.049,.005);
    box(trim,0,2.205,.073,w,.034,.047,.005);
  }
  for(const s of [-1,1]) {
    frame(s*.653,0,-.831,pi,()=>{panel(1.257);transom(1.257)});
    for(const t of [-1,1]) frame(1.306*s,0,.414*t,s*pi/2,()=>{
      panel(.793);
      transom(.793);
    });
    frame(.653*s,0,.831,0,()=>transom(1.281));
    box(dark,s*1.306,1.371,0,.139,2.331,.08);
    box(trim,s*1.387,1.369,0,.032,2.301,.048,.008);
  }

  // Ribbed corner posts and flared capitals. Each door closes against a recessed rebate.
  for(const side of [-1,1]) for(let i=-1;i<=1;i++){
    const x=i*1.306,z=.831*side;
    box(dark,x,1.368,z,.149,2.341,.154,.011);
    box(trim,x,1.352,z+.079*side,.054,1.856,.018,.005);
    if(i!==0)box(trim,x+i*.079,1.352,z,.018,1.856,.054,.005);
    box(body,x,.334,z,.176,.249,.18,.009);
    box(trim,x,.455,z,.186,.048,.189,.009);
    taper(body,x,2.373,z,.146,.127,.151,.219,.224);
    box(trim,x,2.448,z,.225,.047,.229,.007);
    for(const y of [.335,2.337])disc(brass,x,y,z+.095*side,.025,.015,8);
  }

  // One door is swung outward to reveal a high-level chain cistern and the porcelain bowl.
  for(const s of [-1,1]) {
    const open=s<0;
    const left=s*.653-.556;
    frame(left,0,.872,open?-1.509:0,()=>{
      const x=.556;
      box(ochre,x,1.229,0,1.117,1.858,.067,.012);
      for(const t of [-1,1]){
        for(const [y,h] of [[.725,.583],[1.604,.837]]){
          box(seat,x,y,t*.032,.881,h,.019,.008);
          box(honey,x,y,t*.044,.841,h-.044,.023,.011);
          box(ochre,x,y,t*.057,.782,h-.105,.017,.007);
          for(let j=-2;j<=2;j++)
            box(seat,x+j*.129,y,t*.067,.006,h-.115,.005);
        }
        box(honey,x,1.102,t*.041,1.097,.119,.023,.007);
        box(brass,x,.366,t*.037,1.084,.098,.016,.005);
        box(honey,x,2.087,t*.034,1.099,.093,.018,.006);
        // Framed louvres
        box(dark,x,1.724,t*.072,.697,.39,.028,.014);
        box(black,x,1.724,t*.087,.627,.326,.016);
        for(let i=0;i<5;i++)
          box(trim,x,1.602+i*.061,t*.109,.604,.029,.069,.005,[t*.451,0,0]);
        box(seat,.972,1.099,t*.051,.107,.247,.019,.009);
        disc(brass,.972,1.111,t*.071,.059,.033);
        disc(brass,.972,1.111,t*.109,.026,.066);
        ball(brass,.972,1.111,t*.151,.045);
        disc(brass,.97,1.284,t*.053,.057,.031);
        disc(cream,.97,1.284,t*.072,.047,.016);
        disc(open?body:signal,.97,1.284,t*.082,.033,.011);
      }
      for(const y of [.566,1.923]){
        box(dark,.075,y,.063,.182,.068,.034,.009);
        post(brass,-.005,.058,y-.082,y+.082,.026);
        for(const xx of [.048,.135])disc(brass,xx,y,.085,.012,.013,8);
      }
    });
  }
  for(const s of [-1,1]) frame(s*.653,0,0,0,()=>{
    box(cream,0,1.803,-.604,.596,.368,.266,.026);
    box(dark,0,1.999,-.604,.631,.057,.297,.012);
    box(china,0,1.974,-.601,.63,.023,.301,.009);
    box(glaze,0,1.793,-.469,.449,.206,.031,.014);
    box(cream,0,1.793,-.447,.418,.175,.03,.012);
    disc(brass,0,1.793,-.425,.043,.025,12);
    pipe(copper,[[0,1.654,-.587],[0,1.467,-.587],[0,.745,-.587],[0,.653,-.571],
      [0,.631,-.471],[0,.611,-.35]],.033,15,10);
    for(const y of [.782,1.084,1.563])post(brass,0,-.587,y-.031,y+.031,.052);
    box(brass,-.311,1.853,-.596,.305,.031,.039,.007,[0,0,-.19]);
    post(brass,-.451,-.596,1.064,1.886,.007,.007,8);
    post(ochre,-.451,-.596,.937,1.097,.027,.021);
    ball(brass,-.451,.94,-.596,.028,8);
    const lathe=(m,profile,w=1,z=-.207)=>{
      const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),24);
      put(m,g.scale(1,1,w),0,0,z);
    };
    lathe(china,[[.153,.231],[.161,.255],[.154,.282],[.107,.303],[.119,.391],
      [.179,.465],[.198,.532],[.215,.544],[.215,.574],[.201,.591],[.167,.591],
      [.157,.562],[.128,.489],[.057,.435],[.054,.417]],1.286);
    lathe(seat,[[.163,.59],[.206,.59],[.217,.602],[.216,.62],[.205,.638],[.161,.638],
      [.15,.622],[.151,.606],[.163,.59]],1.29);
    box(china,0,.555,-.426,.314,.067,.184,.026);
    post(pool,0,-.207,.425,.45,.081);
    for(const x of [-.118,.118])post(brass,x,-.409,.574,.631,.022);
  });

  // Rolled eaves, two nested hipped covers and a ventilated monitor.
  function hip(y,w,d,rw,rd,h,n){
    taper(teal,0,y+h/2,0,w,h,d,rw,rd);
    for(const s of [-1,1]){
      for(const t of [-1,1])
        rod(seam,[s*w/2,y,t*d/2],[s*rw/2,y+h,t*rd/2],.019,8);
      for(let i=1;i<n;i++){
        const a=i/n-.5;
        rod(seam,[w*a,y,s*d/2],[rw*a,y+h,s*rd/2],.012,7);
      }
      for(let i=-1;i<=1;i++) rod(seam,[s*w/2,y,.306*i*d],
        [s*rw/2,y+h,.306*i*rd],.012,7);
    }
  }
  box(dark,0,2.519,0,2.977,.098,2.022,.016);
  box(trim,0,2.583,0,3.046,.067,2.1,.015);
  box(seam,0,2.616,0,3.074,.038,2.134,.009);
  hip(2.629,3.083,2.147,1.882,.829,.322,8);
  box(dark,0,2.964,0,1.96,.046,.891,.009);
  box(black,0,3.094,0,1.821,.235,.752,.008);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      box(trim,0,3.03+.067*i,s*.392,1.784,.031,.079,.005,[.48*s,0,0]);
      box(trim,.915*s,3.03+.067*i,0,.079,.031,.762,.005,[0,0,-s*.48]);
    }
    for(let i=-1;i<=1;i++)box(body,.878*i,3.09,s*.369,.068,.247,.092,.009);
  }
  box(dark,0,3.227,0,2.035,.058,.959,.009);
  hip(3.254,2.048,.971,1.303,.061,.192,6);
  rod(seam,[-.694,3.441,0],[.694,3.441,0],.038);
  for(const s of [-1,1])ball(brass,s*.683,3.446,0,.051);
  // Rainwater leaders and flush supply at the rear
  for(const s of [-1,1]){
    const x=s*1.201;
    post(drain,x,-.987,0,2.394,.048);
    for(const y of [.169,1.101,2.087]){
      box(dark,x,y,-.926,.154,.053,.112,.006);
      post(copper,x,-.987,y-.041,y+.041,.062);
    }
    post(dark,x,-.987,2.352,2.506,.058,.119);
    post(trim,x,-.987,2.489,2.554,.119);
    post(copper,s*.691,-.969,0,1.815,.028);
    for(const y of [.143,.866,1.733]) {
      post(brass,s*.691,-.969,y-.023,y+.023,.039);
      box(dark,s*.691,y,-.925,.092,.036,.091);
    }
    rod(copper,[s*.691,1.816,-.969],[s*.691,1.816,-.839],.028);
  }
  return finish();
}
