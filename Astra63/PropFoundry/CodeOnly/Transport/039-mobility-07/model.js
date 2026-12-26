import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-.67,.405,1];

// Turn-of-the-century horse-drawn steam fire engine, dimensions in metres.
export function createProp() {
  const parts = new Map();
  const pi = Math.PI, tau = 2 * pi;
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const paint = (name, color, roughness=.42, metalness=.08) =>
    new THREE.MeshStandardMaterial({ name, color, roughness, metalness });
  function place(mat, geo, pos, rot) {
    if (rot) geo.applyQuaternion(rot);
    geo.translate(...pos);
    if (!parts.has(mat)) parts.set(mat,[]);
    parts.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
  }
  const along = d => new THREE.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize());
  function box(m,p,w,h,d,r=0,a=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    if (a) g.rotateZ(a);
    place(m,g,p);
  }
  function rod(m,a,b,r,t=r,n=10) {
    const dir = v(...b).sub(v(...a));
    place(m,new THREE.CylinderGeometry(t,r,dir.length(),n),
      a.map((x,i)=>(x+b[i])/2),along(dir));
  }
  function turn(m,p,profile,n=24,axis=[0,1,0]) {
    const g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    place(m,g,p,along(v(...axis)));
  }
  function ring(m,p,r,t,n=24,axis=[0,0,1],k=6) {
    const g=new THREE.TorusGeometry(r,t,k,n).rotateX(-pi/2);
    place(m,g,p,along(v(...axis)));
  }
  function pipe(m,r,points,n=16,k=8) {
    const c = new THREE.CatmullRomCurve3(points.map(p=>v(...p)));
    place(m,new THREE.TubeGeometry(c,n,r,k,false),[0,0,0]);
  }
  function oval(m,p,w,h=w,d=w,n=12) {
    place(m,new THREE.SphereGeometry(1,n,8).scale(w,h,d),p);
  }

  const red=paint('Coach vermilion lacquer',0xb93623,.32,.18);
  const scarlet=paint('Bright wheel rouge',0xd84427,.36,.14);
  const wine=paint('Oxblood chassis undercoat',0x722420);
  const gold=paint('Polished fire brass',0xeeb65a,.27,.72);
  const line=paint('Ochre gold lining',0xffd888,.39,.4);
  const bronze=paint('Cast bronze fittings',0x9a6131,.42,.58);
  const copper=paint('Hammered copper pipes',0xcd7844,.31,.68);
  const gun=paint('Blue black firebox enamel',0x25434b,.34,.51);
  const iron=paint('Forged iron tyres and springs',0x39434c,.54,.49);
  const silver=paint('Planished steel piston rods',0xaab6b4,.27,.72);
  const shade=paint('Recesses and soot',0x1e2428,.63,.18);
  const oak=paint('Linseed oiled ash',0xaa6536,.54);
  const leather=paint('Polished saddle leather',0x482927,.49);
  const ivory=paint('Porcelain instrument dial',0xffefd0);

  // Wheels use turned felloe and rolled iron tyre profiles. The nave projects
  // outboard; the two axles leave the front truck free to steer.
  for(const [x,R,count] of [[-1.04,.445,12],[1.09,.648,14]]) {
    rod(iron,[x,R,-.9],[x,R,.9],.055,.055,12);
    for (const s of [-1,1]) {
      const z=s*.833, c=[x,R,z], axis=[0,0,s];
      const axle=(m,d1,d2,r,t=r,n=16)=>rod(m,[x,R,z+s*d1],[x,R,z+s*d2],r,t,n);
      turn(iron,c,[[R-.033,-.051],[R-.007,-.051],[R,-.042],[R,.042],[R-.007,.051],[R-.033,.051]],40,axis);
      turn(scarlet,c,[[R-.026,-.045],[R-.085,-.045],[R-.092,-.038],[R-.092,.038],[R-.085,.045],[R-.026,.045]].reverse(),40,axis);
      turn(line,[x,R,z+s*.046],[[R-.044,0],[R-.055,0]],40,axis);
      for (let i=0;i<count;i++) {
        const a=i*tau/count, pt=(r,w=0)=>[x+r*Math.cos(a),R+r*Math.sin(a),z+w*s];
        rod(scarlet,pt(.086,.014),pt(R-.083),R>.5?.032:.028,.019,7);
        rod(red,pt(R-.117),pt(R-.089),.024,.028,7);
      }
      axle(wine,-.115,.089,.097,.103);
      axle(gold,-.078,-.051,.105);
      axle(scarlet,-.04,.058,.119);
      axle(gold,.057,.092,.105,.093);
      axle(gun,.092,.11,.077);
      axle(gold,.11,.14,.069,.052,8);
      axle(line,.14,.145,.032,.03,8);
      // Semi-elliptic leaves, clamps, and axle boxes
      const zi=s*.565;
      for(let j=0;j<3;j++){
        const reach=(R>.5?.46:.36)-j*.074, top=.792-j*.064;
        pipe(iron,.019,[[x-reach,top,zi],[x-reach*.6,(R+top)/2,zi],
          [x,R+.04-j*.025,zi],[x+reach*.6,(R+top)/2,zi],[x+reach,top,zi]],10,5);
      }
      box(wine,[x,R,zi],.17,.14,.159,.02);
      for(const u of [-1,1]) box(bronze,[x+u*.063,R,zi],.024,.157,.17,.004);
    }
  }
  box(wine,[.025,.779,0],3.39,.137,1.33,.035);
  box(red,[.025,.873,0],3.48,.088,1.378,.024);
  for (const s of [-1,1]){
    box(line,[.025,.875,s*.691],3.40,.018,.008);
    box(red,[.02,.73,s*.622],3.23,.09,.07,.018);
    for (const x of [-1.49,-.675,.64,1.55]) {
      rod(gold,[x,.73,s*.648],[x,.73,s*.672],.024,.024,8);
    }
  }
  // Paired horse thills and splinter bar with bronze sockets.
  rod(iron,[-1.28,.525,-.55],[-1.28,.525,.55],.048);
  rod(oak,[-1.81,.606,-.46],[-1.81,.606,.46],.04);
  for (const s of [-1,1]){
    const a=[-1.04,.452,s*.31], b=[-1.83,.612,s*.433], d=[-3.53,.788,s*.398];
    rod(wine,a,b,.071,.051);
    rod(red,b,d,.051,.032);
    for (const u of [0,.12,.69,.94]) {
      const pt=t=>b.map((w,i)=>w+t*(d[i]-w));
      rod(u===.69?leather:gold,pt(u),pt(u+(u===.69?.155:.062)),.055-.019*u);
    }
    ring(bronze,[-3.557,.787,s*.398],.043,.011,12);
    rod(iron,[-1.18,.48,s*.36],[-1.92,.618,s*.437],.019);
    ring(iron,[-1.81,.577,s*.316],.04,.01,12);
  }
  // Coachman's forward footboard and panelled seat locker
  box(oak,[-1.54,1.006,0],.445,.074,1.22,.021,-.13);
  box(red,[-.987,1.121,0],.688,.43,1.14,.042);
  box(gold,[-.987,1.338,0],.72,.031,1.17,.012);
  box(leather,[-1.018,1.413,0],.626,.149,1.165,.065);
  box(red,[-.665,1.53,0],.088,.45,1.161,.032,-.138);
  box(leather,[-.716,1.57,0],.092,.32,1.09,.042,-.138);
  for(const s of [-1,1]){
    const z=s*.573;
    box(wine,[-.98,1.13,z],.542,.294,.023,.011);
    box(line,[-.98,1.13,z+s*.013],.5,.256,.012,.006);
    box(red,[-.98,1.13,z+s*.021],.471,.228,.014,.006);
    rod(gold,[-.988,1.178,z+s*.026],[-.988,1.178,z+s*.06],.037,.032);
    pipe(gold,.022,[[-1.251,1.365,z],[-1.242,1.556,z],[-1.147,1.604,z],[-.836,1.616,z],[-.654,1.702,z]],14);
    for(const x of [-1.67,-1.48]) box(iron,[x,1.048-(x+1.54)*.13,0],.034,.015,1.21);
  }
  rod(gold,[-.625,1.746,-.577],[-.625,1.746,.577],.023);
  // Warning bell, above the near footboard
  rod(bronze,[-1.58,1.04,.49],[-1.58,1.824,.49],.027);
  rod(gold,[-1.57,1.80,.49],[-1.57,1.80,.275],.023);
  turn(gold,[-1.57,1.561,.292],[[.112,0],[.139,0],[.142,.02],[.113,.042],[.084,.099],[.079,.164],[.057,.193],[.027,.2],[.024,.25],[0,.25]],20);
  oval(bronze,[-1.57,1.55,.292],.037);
  oval(gold,[-1.58,1.854,.49],.04);

  // Boiler lagging and tapered smokestack with annular, open lip.
  const bx=1.064;
  const band=(m,y,h,r,t=r,n=32)=>rod(m,[bx,y,0],[bx,y+h,0],r,t,n);
  band(wine,.91,.162,.57);
  band(bronze,1.045,.074,.568,.538);
  band(gun,1.116,.835,.512,.511,36);
  for(const y of [1.137,1.384,1.735,1.907]) {
    band(gold,y-.026,.052,.526);
    band(line,y+.017,.009,.527);
  }
  for(let i=0;i<18;i++){
    const a=(i+.5)*tau/18;
    const p=(r,h)=>[bx+Math.cos(a)*r,h,Math.sin(a)*r];
    for (const y of [1.202,1.848]) rod(bronze,p(.508,y),p(.527,y),.017,.014,7);
    if(i%3===0){
      for(const y of [1.388,1.736]) rod(bronze,p(.511,y),p(.567,y),.019);
      rod(copper,p(.563,1.345),p(.563,1.783),.022);
    }
  }
  turn(copper,[bx,1.927,0],[[.52,0],[.515,.048],[.487,.082],[.426,.126],[.339,.159],[.292,.177],[.254,.218]],36);
  band(gold,2.106,.058,.318,.288);
  turn(gun,[bx,2.155,0],[[.248,0],[.318,.383],[.279,.383],[.229,.07]],36);
  band(bronze,2.162,.06,.263,.276);
  band(gold,2.444,.026,.317,.32);
  turn(gold,[bx,2.5,0],[[.308,0],[.348,.026],[.359,.044],[.355,.069],[.333,.083],[.284,.083],[.276,.068],[.278,.034]],36);
  band(shade,2.472,.012,.281);
  // Rear cleanout and folding fireman's step
  rod(bronze,[1.53,1.528,0],[1.617,1.528,0],.235,.222,24);
  rod(iron,[1.617,1.528,0],[1.651,1.528,0],.188,.168,24);
  rod(gold,[1.652,1.528,-.142],[1.652,1.528,.143],.022);
  box(iron,[1.834,.748,0],.317,.065,1.3,.022);
  for(const s of [-1,1]) {
    pipe(gold,.023,[[1.879,.77,s*.562],[1.88,1.367,s*.562],
      [1.85,1.442,s*.562],[1.725,1.483,s*.562],[1.545,1.48,s*.428],[1.45,1.48,s*.33]],14);
    box(wine,[1.691,.661,.49*s],.43,.058,.058,.013,.394);
  }
  // Brass air chamber, piston pair and suction manifold.
  box(red,[-.047,1.035,0],1.015,.234,1.06,.049);
  turn(gold,[-.257,1.145,0],[[.207,0],[.205,.07],[.164,.101],[.161,.16],[.206,.235],
      [.232,.308],[.237,.41],[.228,.548],[.198,.626],[.154,.687],[.091,.728],[.044,.74],[.037,.778],[0,.778]],28);
  ring(bronze,[-.257,1.536,0],.233,.014,28,[0,1,0]);
  oval(gold,[-.257,1.94,0],.051);
  for(const s of [-1,1]){
    const z=.352*s;
    const piston=(m,y,h,r,t=r)=>rod(m,[.18,y,z],[.18,y+h,z],r,t,16);
    piston(bronze,1.143,.067,.165);
    piston(gold,1.207,.344,.135);
    piston(gun,1.289,.188,.138);
    piston(gold,1.539,.053,.163);
    piston(silver,1.588,.24,.054);
    piston(gold,1.774,.089,.124);
    piston(bronze,1.862,.049,.114,.072);
    for(const off of [-.12,.12])
      rod(silver,[.18+off,1.584,z],[.18+off,1.824,z],.014);
    pipe(copper,.053,[[.18,1.819,z],[.18,1.962,z],[.228,2.03,z],[.416,2.03,z*.827],
        [.642,1.968,z*.635],[.819,1.878,z*.572]],16,10);
    pipe(copper,.044,[[.181,1.359,z],[.181,1.359,.544*s],[.238,1.241,.61*s],[.447,1.129,.61*s],[.657,1.128,.397*s]],14);
    const q=(m,w,e,r,t=r,n=16)=>rod(m,[-.232,1.119,s*w],[-.232,1.119,s*e],r,t,n);
    q(bronze,.43,.683,.14,.119);
    q(gold,.68,.781,.142);
    q(bronze,.777,.804,.135,.11,10);
    q(gun,.805,.813,.087);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      box(gold,[-.232+.139*Math.sin(a),1.119+.139*Math.cos(a),s*.729],.034,.042,.095,.005,-a);
    }
    rod(gold,[-.232,1.186,s*.53],[-.232,1.376,s*.53],.034);
    const center=[-.232,1.377,s*.585];
    ring(red,center,.118,.015,18);
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      rod(gold,center,[-.232+.117*Math.cos(a),1.377+.117*Math.sin(a),center[2]],.009,.011,6);
    }
    rod(gold,[-.232,1.377,.528*s],[-.232,1.377,.62*s],.028);
    for (const x of [-.462,.365]) box(wine,[x,.635,.684*s],.044,.308,.044);
    box(iron,[-.048,.515,.746*s],.879,.05,.218,.012);
    box(gold,[-.048,.514,.852*s],.885,.024,.018);
  }
  // Forward pressure dial and twin whistles
  rod(bronze,[-.258,1.781,.144],[-.258,1.781,.32],.115,.125,20);
  rod(ivory,[-.258,1.781,.32],[-.258,1.781,.332],.097,.097,20);
  rod(gun,[-.258,1.781,.336],[-.313,1.828,.336],.011,.004,6);
  for (const [x,h] of [[.048,2.191],[.167,2.276]]) {
    rod(bronze,[x,1.151,0],[x,h,0],.028);
    rod(gold,[x,1.968,0],[x,h,0],.056,.056,14);
    ring(bronze,[x,2.019,0],.056,.01,14,[0,1,0]);
    oval(gold,[x,h,0],.049,.035,.049);
  }
  const root = new THREE.Group();
  for (const [m, geos] of parts) {
    const geom = mergeGeometries(geos,false);
    geom.translate(.809,0,0);
    const part = new THREE.Mesh(geom,m);
    part.name = m.name;
    root.add(part);
  }
  return root;
}
