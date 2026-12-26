import * as T from 'three';

// Kestrel Bay transport. Coordinates in metres, +Z towards the nose.
export const view = [1, .301, .753];
const mainAngle = .287;
const tailAngle = .29;
const openDoorZ = -2.055;
const sides = [-1, 1];
const {PI, cos, sin} = Math;
const add = (a,b) => a.map((x,i) => x + b[i]);
const sub = (a,b) => a.map((x,i) => x - b[i]);
const mul = (a,k) => a.map(x => x * k);
const mix = (a,b,t) => add(a, mul(sub(b,a), t));
const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = ([x,y,z],[u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u];
const unit = a => mul(a, 1/Math.hypot(...a));
const mean = p => mul(p.reduce(add),1/p.length);
const shift = (p,d) => p.map(v => add(v,d));
const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];

export function setState(root,active) {
  root.getObjectByName('Lift rotor').rotation.y = active ? -.025 : mainAngle;
  root.getObjectByName('Tail rotor').rotation.x = active ? 1.045 : tailAngle;
  for (const s of sides) {
    const car = root.getObjectByName('Cargo slider ' + s);
    car.position.z = active ? 0 : openDoorZ;
    car.position.x = active ? -.045*s : 0;
  }
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Kestrel Bay | airlift';
  const frame = new T.Group();
  frame.name = 'Airframe';
  root.add(frame);
  function paint(name,color,metalness=.16,roughness=.65,emissive=0) {
    return new T.MeshStandardMaterial({name,color,metalness,roughness,emissive});
  }
  const olive = paint('Flight olive',0x697553);
  const light = paint('Sun faded enamel',0x899067);
  const dark = paint('Lower camouflage',0x425039);
  const fresh = paint('Replacement panels',0x556446);
  const pale = paint('Edge chips',0xb6b78a);
  const grey = paint('Armoured keel',0x343f3d,.38);
  const steel = paint('Milled steel',0x63716f,.65,.43);
  const bright = paint('Bare aluminium',0xa3aca0,.65,.32);
  const charcoal = paint('Blackened steel',0x283238,.45,.5);
  const rubber = paint('Rubber',0x1e2426,.06,.89);
  const deep = paint('Deep recesses',0x101a1c,.08);
  const sky = paint('Cobalt canopy',0x214757,.35,.27);
  const blue = paint('Skylight',0x366779,.35,.25);
  const glint = paint('Reflected horizon',0x5d95a4,.3,.26);
  const amber = paint('Rescue saffron',0xe9a431,.22,.48);
  const white = paint('Warm white',0xede4c5,.13);
  const khaki = paint('Webbing',0xc2a374,.05,.9);
  const pad = paint('Canvas',0x887e56,.04,.85);
  const signal = paint('Warning red',0xc94427,.21,.35,0x511204);
  const lamp = paint('Lamp glass',0xffeabd,.19,.24,0xdeb064);
  const green = paint('Emerald marker',0x48d29c,.2,.28,0x127b53);
  const lens = paint('Optics',0x317689,.25,.17,0x052637);

  // Batch all hard-surface triangles by articulated part and finish.
  const batches = new Map();
  let current;
  function part(name,position=[0,0,0],parent=frame) {
    current = new T.Group();
    current.name = name;
    current.position.fromArray(position);
    parent.add(current);
    batches.set(current,new Map());
    return current;
  }
  function face(p,m,n) {
    const bin = batches.get(current);
    if (!bin.has(m)) bin.set(m,[]);
    const vertices = bin.get(m);
    const a=p[0];
    for(let i=1; i<p.length-1; ++i) {
      const b=p[i],c=p[i+1];
      const normal = cross(sub(b,a),sub(c,a));
      if(dot(normal,normal)<1e-17) continue;
      if(dot(normal,n)>0) vertices.push(...a,...b,...c);
      else vertices.push(...a,...c,...b);
    }
  }
  function join(a,b,m) {
    const mid = mix(mean(a),mean(b),.5);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      const q=[a[i],a[j],b[j],b[i]];
      face(q, Array.isArray(m) ? m[i] : m, sub(mean(q),mid));
    }
  }
  function solid(p,d,m,side=m) {
    const q=shift(p,d);
    face(p,m,mul(d,-1));
    face(q,m,d);
    join(p,q,side);
  }
  function rect(a,b,w,h,r=0) {
    const l=a-w/2, t=b-h/2, u=a+w/2, v=b+h/2;
    return r ? [[l+r,t],[u-r,t],[u,t+r],[u,v-r],[u-r,v],[l+r,v],[l,v-r],[l,t+r]]
             : [[l,t],[u,t],[u,v],[l,v]];
  }
  function box(x,y,z,w,h,d,m,r=0) {
    solid(rect(x,z,w,d,r).map(([i,j])=>[i,y-h/2,j]),[0,h,0],m);
  }
  function sidePanel(s,x,y,z,h,d,depth,m,r=0,side=m) {
    solid(rect(z,y,d,h,r).map(([i,j])=>[s*x,j,i]),[s*depth,0,0],m,side);
  }
  function profile(a,b,points,m,n=10,offset=0,caps=true) {
    const axis=unit(sub(b,a));
    const u=unit(cross(axis, Math.abs(axis[1])>.95?Z:Y));
    const v=cross(axis,u);
    const pts=points.map(([f,r])=>{
      const center=mix(a,b,f);
      return Array.from({length:n},(_,i)=>{
        const ang = offset+i*2*PI/n;
        return add(center,add(mul(u,r*cos(ang)),mul(v,r*sin(ang))));
      });
    });
    const mats=Array.isArray(m)?m:points.slice(1).map(()=>m);
    for (let i=0;i<pts.length-1;i++){
      const ra=points[i][1], rb=points[i+1][1], delta=points[i+1][0]-points[i][0];
      if(delta===0){
        for(let j=0;j<n;j++){
          const k=(j+1)%n;
          face([pts[i][j],pts[i][k],pts[i+1][k],pts[i+1][j]],mats[i],mul(axis,ra>rb?1:-1));
        }
      }else join(pts[i],pts[i+1],mats[i]);
    }
    if(caps){
      face(pts[0],mats[0],mul(axis,-1));
      face(pts.at(-1),mats.at(-1),axis);
    }
  }
  const rod=(a,b,r,m,n=8,r1=r,cap=true)=>profile(a,b,[[0,r],[1,r1]],m,n,0,cap);
  const chock=(x,y,z,h,r,m,n=12,r1=r)=>rod([x,y,z],[x,y+h,z],r,m,n,r1);
  function bar(a,b,r,m) {
    const direction=unit(sub(b,a));
    const axis=unit(cross(direction,Math.abs(direction[1])>.95?Z:Y));
    const right=mul(axis,r);
    const up=mul(cross(direction,axis),r);
    solid([add(add(a,up),right),add(sub(a,up),right),sub(sub(a,up),right),sub(add(a,up),right)],sub(b,a),m);
  }
  function windowPane(points,outward,trim,inner=.9) {
    const inset=(p,k)=>p.map(a=>mix(mean(p),a,k));
    const normal=unit(outward);
    solid(points,mul(normal,.024),trim,charcoal);
    const gasket=shift(inset(points,.965),mul(normal,.0245));
    solid(gasket,mul(normal,.017),rubber);
    const pane=shift(inset(gasket,inner),mul(normal,.0175));
    face(pane,sky,normal);
    const sample=(u,v)=>mix(mix(pane[0],pane[1],u),mix(pane[3],pane[2],u),v);
    const band=(a,b,c,d,m,k)=>face(shift([sample(0,a),sample(1,b),sample(1,c),sample(0,d)],mul(normal,k)),m,normal);
    band(.47,.61,1,1,blue,.004);
    band(.83,.94,.969,.86,glint,.007);
  }

  // Plated fuselage below the cabin. A real cut-out runs through both sidewalls.
  part('Load floor and roof');
  const keel=[[1.58,1.44],[1.58,1.32],[1.36,1.08],[.96,.925],[-.96,.925],[-1.36,1.08],[-1.58,1.32],[-1.58,1.44]];
  const cap=[[1.58,3.17],[1.58,3.25],[1.39,3.48],[.97,3.63],[-.97,3.63],[-1.39,3.48],[-1.58,3.25],[-1.58,3.17]];
  const zring=(points,z)=>points.map(([x,y])=>[x,y,z]);
  solid(zring(keel,-2.82),[0,0,4.14],grey,[fresh,dark,grey,charcoal,grey,dark,fresh,grey]);
  solid(zring(cap,-2.82),[0,0,4.14],dark,[olive,light,olive,fresh,olive,light,olive,grey]);
  box(0,1.449,.26,3.08,.019,2.0,charcoal);
  for(let j=0;j<7;j++) box(0,1.466,-.56+j*.282,3.09,.016,.023,steel);
  for(const z of [1.294,-2.78]) box(0,2.29,z,3.13,1.78,.048,grey);
  for(const s of sides) {
    sidePanel(s,1.45,2.305,-1.745,1.73,2.15,.13,olive);
    sidePanel(s,1.575,2.54,-1.83,.84,1.42,.04,dark,.12);
    sidePanel(s,1.612,2.54,-1.83,.716,1.29,.015,sky,.09);
    face([[s*1.629,2.51,-2.475],[s*1.629,2.622,-1.185],[s*1.629,2.807,-1.185],
          [s*1.629,2.897,-1.275],[s*1.629,2.897,-2.385],[s*1.629,2.807,-2.475]],blue,[s,0,0]);
    sidePanel(s,1.62,2.54,-1.83,.78,.053,.022,grey);
    sidePanel(s,1.576,1.776,-1.84,.43,1.213,.022,fresh,.05);
    for(let j=0;j<3;j++)sidePanel(s,1.596,1.665+.102*j,-1.84,.046,1.014,.017,olive,.018);
    sidePanel(s,1.54,2.308,-.681,1.74,.085,.07,fresh);
    sidePanel(s,1.54,2.308,1.29,1.74,.088,.07,fresh);
    for(const y of [1.337,3.265]){
      sidePanel(s,1.568,y,-.704,.115,4.185,.132,charcoal,.035);
      sidePanel(s,1.677,y,-.704,.055,4.165,.04,steel);
      sidePanel(s,1.68,y+.049,-.704,.032,4.185,.038,light);
      for(const z of [-2.77,1.355]) sidePanel(s,1.646,y,z,.14,.128,.093,fresh,.025);
    }
    sidePanel(s,1.49,1.48,.307,.043,1.88,.113,amber);
    for (const z of [-.5,1.13]) {
      rod([s*1.33,1.15,z],[s*1.86,.913,z],.043,steel);
      rod([s*1.57,1.32,z],[s*1.86,.913,z],.034,grey);
    }
    box(s*1.84,.92,.315,.237,.075,1.85,grey,.062);
    for(let j=0;j<10;j++) box(s*1.846,.967,-.449+.17*j,.194,.021,.045,steel);
    box(s*1.958,.921,.312,.018,.054,1.327,amber);
  }

  part('Six folding jump seats');
  for (const z of [-.327,.306,.939]) {
    box(0,2.218,z,.2,1.502,.49,charcoal,.066);
    for (const s of sides) {
      sidePanel(s,.075,2.259,z,.908,.568,.149,pad,.062);
      sidePanel(s,.219,2.354,z,.577,.436,.036,khaki,.051);
      sidePanel(s,.118,2.827,z,.26,.395,.128,pad,.042);
      box(s*.432,1.815,z,.617,.083,.566,steel,.044);
      box(s*.442,1.909,z,.625,.134,.54,pad,.067);
      for(const d of sides){
        const j=z+d*.175;
        bar([s*.125,1.476,j],[s*.624,1.797,j],.027,charcoal);
        rod([s*.19,1.474,j],[s*.19,1.863,j],.032,steel);
        bar([s*.249,2.695,j],[s*.272,2.147,z+d*.065],.033,grey);
        bar([s*.272,2.147,z+d*.065],[s*.574,1.979,j],.028,khaki);
      }
      box(s*.287,2.193,z,.062,.091,.12,charcoal);
      box(s*.325,2.195,z,.019,.067,.078,signal);
      box(s*.156,3.062,z,.072,.222,.122,steel);
    }
  }
  for(const s of sides){
    part('Cargo slider ' + s,[0,0,openDoorZ]);
    sidePanel(s,1.655,2.309,.307,1.824,2.063,.09,olive,.075,grey);
    sidePanel(s,1.739,2.307,.307,1.721,1.963,.018,fresh,.079);
    sidePanel(s,1.753,2.307,.307,1.636,1.888,.02,olive,.065);
    sidePanel(s,1.77,2.61,.27,.872,1.529,.027,charcoal,.1);
    sidePanel(s,1.795,2.61,.27,.746,1.411,.012,sky,.079);
    face([[s*1.809,2.58,-.432],[s*1.809,2.69,.971],[s*1.809,2.903,.971],[s*1.809,2.98,.89],
          [s*1.809,2.98,-.353],[s*1.809,2.903,-.432]],blue,[s,0,0]);
    sidePanel(s,1.797,2.607,.266,.825,.075,.031,charcoal);
    sidePanel(s,1.77,1.762,.309,.336,1.562,.015,fresh,.049);
    for(let j=0;j<3;j++)sidePanel(s,1.785,1.671+.087*j,.31,.036,1.383,.018,olive,.016);
    for(const z of [-.47,1.08]) for(const y of [1.443,3.155]){
      sidePanel(s,1.648,y,z,.152,.199,.147,grey,.017);
      rod([s*1.79,y,z],[s*1.815,y,z],.038,steel);
    }
    sidePanel(s,1.773,2.048,1.046,.148,.351,.035,charcoal,.046);
    sidePanel(s,1.80,2.05,1.048,.057,.254,.046,amber,.019);
    for(const z of [-.351,-.163]){
      face([[s*1.777,2.002,z],[s*1.777,2.002,z+.101],[s*1.777,2.13,z+.192],[s*1.777,2.13,z+.091]],white,[s,0,0]);
    }
  }


  part('Armoured nose and wraparound canopy');
  const shell = [
    [.925,.96,3.094,.778,3.846,4.076],
    [1.08,1.36,3.37,.89,4.344,4.596],
    [1.32,1.58,3.458,1.04,4.736,5.022],
    [1.44,1.58,3.506,1.074,4.855,5.15],
    [1.862,1.58,3.663,1.107,4.972,5.277],
    [2.04,1.58,3.65,1.10,4.84,5.13],
    [3.17,1.58,2.90,1.30,3.59416667,3.93689394],
    [3.25,1.58,2.838,1.29,3.54,3.888],
    [3.48,1.39,2.695,1.149,3.293,3.571],
    [3.63,.97,2.55,.818,2.975,3.11]
  ].map(([y,w,z,u,v,t])=>[[w,y,1.32],[w,y,z],[u,y,v],[0,y,t]]);
  const tones=[grey,dark,fresh,olive,dark,rubber,fresh,olive,light];
  const crown = row=>[...row,...row.slice(0,3).reverse().map(([x,y,z])=>[-x,y,z])];
  face(crown(shell[0]),grey,[0,-1,0]);
  face(crown(shell.at(-1)),olive,Y);
  for (const s of sides) {
    const mirror = row=>row.map(([x,y,z])=>[s*x,y,z]);
    for(let i=0;i<shell.length-1;i++){
      const a=mirror(shell[i]),b=mirror(shell[i+1]);
      for(let j=0;j<3;j++){
        const outward=[[s,0,0],[s,0,.46],[s*.255,0,1]][j];
        const q=[a[j],a[j+1],b[j+1],b[j]];
        face(q,tones[i],outward);
        if(i===5){
          const n=unit(cross(sub(q[3],q[0]),sub(q[1],q[0])));
          const normal=dot(n,outward)<0?mul(n,-1):n;
          windowPane(q,normal,j===0?fresh:grey,j===1?.854:.906);
          if(j===2){
            const sample=(u,v,h)=>add(mix(mix(q[0],q[1],u),mix(q[3],q[2],u),v),mul(normal,h));
            const base=sample(.16,.018,.081);
            rod(sample(.16,.018,.015),base,.049,steel);
            rod(base,sample(.595,.258,.085),.023,charcoal);
            rod(sample(.46,.103,.078),sample(.824,.531,.078),.026,rubber);
          }
        }
      }
    }
    sidePanel(s,1.576,1.75,2.316,.569,1.813,.019,dark,.06);
    sidePanel(s,1.594,1.75,2.316,.52,1.758,.025,olive,.044);
    sidePanel(s,1.614,1.904,1.749,.135,.32,.022,grey,.033);
    sidePanel(s,1.631,1.906,1.759,.046,.245,.048,bright,.016);
    for(const z of [1.606,3.04]){
      sidePanel(s,1.613,1.562,z,.11,.138,.047,steel,.014);
      rod([s*1.511,1.286,z],[s*1.703,1.022,z],.039,grey);
    }
    rod([s*1.703,1.022,1.585],[s*1.703,1.022,3.067],.05,steel);
    for(let j=0;j<4;j++)sidePanel(s,1.618,1.732,2.473+.143*j,.212,.059,.013,fresh,.018);
    // Lower quarter ports are built into the chin facets.
    const f=mirror(shell[3]),g=mirror(shell[4]);
    const q=[f[1],f[2],g[2],g[1]];
    const outward=[s*.925,0,.38];
    const inset=q.map(a=>mix(mean(q),a,.765));
    solid(shift(inset,mul(outward,-.028)),mul(outward,.069),grey);
    face(shift(inset.map(a=>mix(mean(inset),a,.84)),mul(outward,.043)),sky,outward);
    // Forward outriggers and navigation lamps.
    rod([s*1.44,1.543,3.78],[s*1.734,1.539,3.877],.062,grey);
    rod([s*1.734,1.539,3.845],[s*1.726,1.52,4.541],.032,steel);
    rod([s*1.728,1.52,4.516],[s*1.727,1.51,4.664],.024,bright);
    sidePanel(s,1.567,3.264,2.48,.108,.253,.075,grey,.046);
    sidePanel(s,1.634,3.264,2.48,.076,.16,.039,s===1?signal:green,.03);
    const head=[s*.746,1.623,5.033];
    rod(add(head,[-s*.032,0,-.177]),head,.155,dark,12);
    rod(head,add(head,[s*.016,0,.068]),.117,charcoal,12);
    rod(add(head,[s*.016,0,.066]),add(head,[s*.019,0,.084]),.091,lamp,12);
    rod([s*.429,3.49,3.039],[s*.429,3.772,3.139],.031,charcoal);
    rod([s*.429,3.766,3.134],[s*.429,3.782,3.456],.041,steel);
  }
  // Under-chin gimbal with a pair of inset optics.
  part('Chin survey pod');
  chock(0,.979,4.344,.326,.446,grey,12,.575);
  chock(0,.889,4.344,.1,.312,steel);
  profile([0,.376,4.344],[0,.907,4.344],[[0,.18],[.252,.338],[.764,.345],[1,.245]],dark,12);
  solid(rect(0,.65,.578,.374,.052).map(([x,y])=>[x,y,4.537]),[0,0,.127],charcoal);
  for(const s of sides){
    rod([s*.129,.65,4.66],[s*.129,.65,4.71],.112,steel,10);
    rod([s*.129,.65,4.71],[s*.129,.65,4.729],.083,s===1?lens:deep,10);
  }

  // The faceted tail sweeps up clear of the back ramp.
  part('Tapered tail boom');
  function station(z,w,low,high) {
    const h=high-low;
    return [[1,.15],[1,.86],[.88,.945],[.606,1],[-.606,1],[-.88,.945],[-1,.86],[-1,.15],[-.86,.057],[-.606,0],[.606,0],[.86,.057]]
      .map(([x,y])=>[x*w,low+h*y,z]);
  }
  const aft=zring([[1.58,1.32],[1.58,3.25],[1.39,3.48],[.97,3.63],[-.97,3.63],[-1.39,3.48],
    [-1.58,3.25],[-1.58,1.32],[-1.36,1.08],[-.96,.925],[.96,.925],[1.36,1.08]],-2.82);
  const loft=[aft,station(-3.107,1.476,1.075,3.595),station(-4.16,.924,1.882,3.501),
    station(-5.082,.597,2.365,3.475),station(-7.373,.389,2.833,3.65),station(-9.602,.258,3.178,3.81),
    station(-9.838,.181,3.283,3.77)];
  const tonesBoom=[olive,light,olive,fresh,olive,light,olive,fresh,dark,grey,dark,fresh];
  for(let i=0;i<loft.length-1;i++) join(loft[i],loft[i+1],tonesBoom);
  face(loft.at(-1),fresh,[0,0,-1]);
  function cuff(i,t,w,m,spread=.012) {
    const ring=(k,d=spread)=>{
      const pts=loft[i].map((a,j)=>mix(a,loft[i+1][j],k));
      const c=mean(pts);
      return pts.map(a=>add(a,mul(unit(sub(a,c)),d)));
    };
    join(ring(t-.006,-.006),ring(t),m);
    join(ring(t),ring(t+w),m);
    join(ring(t+w),ring(t+w+.006,-.006),m);
  }
  cuff(1,.826,.067,fresh);
  cuff(2,.74,.133,dark);
  cuff(3,.035,.035,fresh);
  cuff(3,.776,.145,amber);
  cuff(3,.949,.039,white);
  cuff(4,.458,.063,fresh);
  cuff(4,.621,.178,dark);
  // Flush relief ribs on the ramp and lower tail.
  for(const s of sides) {
    rod([s*.945,.987,-2.865],[s*.522,1.952,-4.251],.055,steel);
    rod([s*.512,.913,-2.829],[s*.305,1.926,-4.246],.034,grey);
    rod([s*1.538,2.767,-2.865],[s*.907,3.117,-4.166],.061,fresh);
    rod([s*.907,3.117,-4.166],[s*.58,3.276,-5.129],.047,light);
    rod([s*.598,3.187,-5.134],[s*.399,3.465,-7.241],.032,dark);
    rod([s*.822,1.121,-2.966],[s*.63,1.062,-3.066],.05,steel);
    for(let j=0;j<4;j++){
      const q=loft[1][s===1?0:7],r=loft[2][s===1?0:7];
      const base=mix(q,r,.142+j*.142);
      const y=2.255+j*.076;
      const pt=[base[0],y,base[2]];
      bar(add(pt,[0,-.013,0]),add(pt,[s*.034,.302,-.013]),.048,grey);
    }
  }
  rod([-.938,.977,-2.94],[.938,.977,-2.94],.078,grey,10);
  for(const i of [-1,0,1]) rod([.595*i-.126,.977,-2.94],[.595*i+.126,.977,-2.94],.087,steel,10);
  rod([0,3.393,-4.77],[0,4.082,-5.136],.045,grey,6,.021);

  part('Empennage');
  function foil(outline,width,m) {
    solid(outline.map(([z,y])=>[-width/2,y,z]),[width,0,0],m,fresh);
  }
  foil([[-8.757,3.497],[-9.461,5.236],[-10.292,5.208],[-9.804,3.444]],.292,olive);
  foil([[-9.461,5.235],[-9.547,5.434],[-10.319,5.411],[-10.292,5.207]],.298,light);
  foil([[-8.897,3.401],[-9.789,3.507],[-9.612,2.631],[-9.165,2.612]],.191,dark);
  foil([[-9.165,2.616],[-9.612,2.636],[-9.588,2.499],[-9.219,2.501]],.198,amber);
  chock(0,5.411,-9.887,.081,.121,charcoal);
  chock(0,5.488,-9.887,.086,.085,signal,10,.063);
  rod([0,2.722,-9.46],[0,2.165,-9.783],.034,grey);
  rod([0,2.171,-9.753],[0,2.178,-9.993],.038,steel);
  for (const s of sides){
    const wing=(x1,x2,m)=>{
      const pts=[[x1,-7.147-.226*x1],[x2,-7.147-.226*x2],[x2,-8.136-.067*x2],[x1,-8.136-.067*x1]]
        .map(([x,z])=>[s*x,3.103+.103*x,z]);
      solid(pts,[0,.106,0],m,dark);
    };
    wing(.178,1.746,olive);
    wing(1.746,1.904,white);
    wing(1.904,2.132,amber);
    sidePanel(s,2.076,3.382,-7.976,.238,.807,.113,fresh,.109);
    sidePanel(s,2.167,3.416,-7.772,.105,.227,.057,s===1?signal:green,.036);
    solid([[-9.382,4.873],[-9.465,5.071],[-10.226,5.041],[-10.162,4.858]].map(([z,y])=>[s*.143,y,z]),[s*.012,0,0],amber);
    rod([s*.119,3.609,-9.697],[s*.138,4.979,-10.059],.024,grey);
  }


  // Fixed landing gear with a sprung trailing link, wheel wells and paired nose tyres.
  part('Landing gear');
  function tyre(x,y,z,w,r,s,bolts) {
    const at=k=>[x+s*w*k,y,z];
    const tyreProfile=[[0,.595],[.086,.874],[.253,.984],[.406,1],[.449,.965],[.545,.965],
                       [.592,1],[.804,.984],[.956,.848],[1,.634],[1,.55]].map(([a,b])=>[a,b*r]);
    profile(at(-.5),at(.5),tyreProfile,[rubber,rubber,rubber,deep,deep,deep,rubber,rubber,rubber,deep],20);
    rod(at(.472),at(.522),r*.59,steel,16);
    rod(at(.52),at(.552),r*.442,charcoal,16);
    rod(at(.545),at(.639),r*.24,bright,10,r*.2);
    rod(at(.625),at(.664),r*.124,grey,8);
    for(let i=0;i<bolts;i++){
      const a=i*2*PI/bolts;
      const offset=[0,r*.346*cos(a),r*.346*sin(a)];
      rod(add(at(.547),offset),add(at(.59),offset),r*.047,bright,6);
    }
  }
  for (const s of sides){
    sidePanel(s,1.115,1.102,-1.892,.382,2.0,.775,fresh,.134);
    sidePanel(s,1.779,1.081,-1.941,.356,1.823,.266,olive,.116);
    sidePanel(s,2.042,1.054,-1.945,.182,1.033,.027,dark,.048);
    for (let i=0;i<3;i++) sidePanel(s,2.065,1.057,-1.776-.169*i,.093,.079,.019,steel,.012);
    sidePanel(s,2.039,1.092,-1.276,.094,.206,.047,amber,.023);
    sidePanel(s,2.039,1.092,-2.59,.094,.159,.047,signal,.023);
    rod([s*1.238,1.027,-2.555],[s*1.817,.43,-1.981],.093,grey,8);
    rod([s*1.228,.969,-1.456],[s*1.817,.43,-1.981],.086,grey,8);
    rod([s*1.762,1.039,-1.697],[s*1.791,.698,-1.866],.116,charcoal,10);
    rod([s*1.791,.713,-1.859],[s*1.817,.43,-1.981],.084,bright);
    rod([s*1.714,.43,-1.981],[s*2.071,.43,-1.981],.106,steel,10);
    tyre(s*2.038,.43,-1.981,.361,.43,s,7);
    tyre(s*.215,.318,3.296,.242,.318,s,5);
  }
  rod([0,1.053,3.362],[0,.667,3.327],.138,grey,10);
  rod([0,.691,3.329],[0,.323,3.296],.088,bright,10);
  rod([-.173,.318,3.296],[.173,.318,3.296],.097,steel,10);
  rod([0,.978,2.542],[0,.489,3.281],.061,steel);
  rod([0,.985,2.511],[0,.73,2.897],.084,grey);
  box(0,.736,3.333,.323,.167,.258,grey,.057);
  rod([0,.738,3.435],[0,.738,3.515],.106,steel,12);
  rod([0,.738,3.511],[0,.738,3.538],.084,lamp,12);
  for(let i=0;i<3;i++)box(0,.913,.954-i*1.559,1.675,.074,1.255,grey,.202);

  part('Twin turbine nacelles');
  const topShell=([z,x,y,w,h])=>rect(x,y,w,h,Math.min(w,h)*.215).map(([u,v])=>[u,v,z]);
  for(const s of sides){
    const bays=[
      [2.356,s*.891,3.849,.888,.685],[2.192,s*.903,3.881,1.04,.829],
      [1.985,s*.903,3.897,1.047,.86],[1.286,s*.934,3.926,1.222,1.034],
      [-.523,s*.934,3.939,1.245,1.038],[-1.801,s*.881,3.972,1.124,.94],
      [-2.216,s*.83,3.963,.925,.815]
    ].map(topShell);
    for(let i=0;i<bays.length-1;i++){
      const m=[dark,fresh,olive,olive,fresh,dark][i];
      join(bays[i],bays[i+1],[grey,dark,m,m,m,m,m,dark]);
    }
    face(bays.at(-1),grey,[0,0,-1]);
    const vent=topShell([2.373,s*.891,3.849,.764,.553]);
    join(bays[0],vent,steel);
    face(vent,deep,Z);
    for (let i=-2;i<=2;i++) {
      box(s*.891,3.849+i*.093,2.389,.674-.031*i*i,.034,.041,charcoal);
    }
    box(s*.891,3.849,2.404,.038,.53,.046,steel);
    // Filter grilles, lifting points and heat-darkened nozzles.
    sidePanel(s,1.54,3.968,.699,.49,.796,.042,dark,.067);
    sidePanel(s,1.578,3.968,.699,.381,.692,.025,charcoal,.061);
    for(let i=0;i<6;i++) sidePanel(s,1.601,3.962,.433+.109*i,.338,.037,.026,steel);
    sidePanel(s,1.54,3.919,-.13,.375,.463,.038,fresh,.043);
    sidePanel(s,1.575,3.92,-.13,.103,.259,.026,light,.018);
    sidePanel(s,1.595,3.92,-.13,.045,.116,.021,amber);
    for(const z of [.953,-.196]){
      box(s*.941,4.444,z,.267,.063,.115,steel,.032);
      rod([s*.881,4.471,z],[s*.934,4.541,z],.024,steel);
      rod([s*.934,4.541,z],[s*1.004,4.471,z],.024,steel);
    }
    const throat=[s*.83,3.969,-2.176],end=[s*1.059,4.137,-3.108];
    profile(throat,end,[[0,.402],[.29,.408],[.355,.387],[.805,.362],[.816,.38],[.985,.38],[1,.308]],
      [charcoal,steel,grey,charcoal,steel,charcoal],14);
    rod(end,mix(throat,end,1.003),.301,deep,14);
    rod(end,mix(throat,end,1.012),.17,charcoal,12);
    rod(mix(throat,end,1.01),mix(throat,end,1.016),.103,deep,10);
  }
  box(0,3.96,.093,1.17,.79,2.237,fresh,.183);
  box(0,4.288,.07,1.004,.277,1.881,olive,.183);
  box(0,3.807,1.901,.954,.383,1.502,dark,.131);
  for(let j=0;j<6;j++)box(0,3.998,1.489+j*.165,.6,.066,.054,grey,.019);
  part('Transmission and rotor mast');
  chock(0,4.369,.042,.142,.594,grey,12,.443);
  chock(0,4.493,.042,.137,.369,steel);
  chock(0,4.572,.042,.445,.157,charcoal);
  chock(0,4.723,.042,.072,.373,bright,12,.371);
  chock(0,4.789,.042,.053,.342,grey);
  for (const s of sides) for(const d of sides){
    rod([s*.286,4.451,d*.393+.042],[s*.166,4.771,d*.166+.042],.044,bright);
  }

  // Slight blade droop, broken leading edges and high-visibility swept tips.
  part('Lift rotor',[0,5.013,.042]);
  chock(0,-.066,0,.16,.45,steel,12);
  chock(0,.082,0,.157,.352,grey,12,.25);
  chock(0,.22,0,.091,.258,olive,12,.178);
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    const turn=([x,y,z])=>[x*cos(a)-z*sin(a),y,x*sin(a)+z*cos(a)];
    const blade=(x,w,z,h)=>[[x,h-.035,z-w*.5],[x,h+.035,z-w*.5],[x,h+.041,z+w*.31],[x,h-.018,z+w*.5]].map(turn);
    const sections=[[.917,.259,0,0],[1.538,.447,.051,.004],[5.91,.437,.081,-.086],
                    [6.044,.426,.086,-.094],[6.178,.417,.091,-.102],[6.687,.39,.142,-.128],
                    [6.903,.337,.264,-.144],[7.156,.207,.386,-.161]].map(row=>blade(...row));
    face(sections[0],steel,turn([-1,0,0]));
    for(let j=0;j<sections.length-1;j++){
      const m=[grey,charcoal,white,charcoal,charcoal,amber,amber][j];
      join(sections[j],sections[j+1],[j<5?steel:m,m,m,m]);
    }
    face(sections.at(-1),amber,turn(X));
    rod(turn([.213,0,0]),turn([.622,0,0]),.122,grey);
    rod(turn([.527,0,0]),turn([1.077,0,0]),.086,bright);
    rod(turn([.789,0,0]),turn([1.047,0,0]),.128,steel);
    rod(turn([.546,-.115,0]),turn([.546,.136,0]),.125,steel,10);
    rod(turn([.546,.136,0]),turn([.546,.172,0]),.065,amber);
    rod(turn([.301,-.188,.037]),turn([.889,0,.071]),.031,bright);
    rod(turn([.302,.099,.019]),turn([.302,.174,.019]),.04,bright,6);
  }

  part('Tail gearbox');
  rod([-.237,4.33,-9.658],[.398,4.33,-9.658],.224,grey,12);
  rod([.354,4.33,-9.658],[.556,4.33,-9.658],.161,steel,12);
  part('Tail rotor',[.546,4.33,-9.658]);
  rod([-.074,0,0],[.135,0,0],.183,charcoal,12);
  rod([.134,0,0],[.203,0,0],.117,amber,10,.075);
  for(let j=0;j<4;j++){
    const a=j*PI/2;
    const turn=([x,y,z])=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
    const section=(l,w,t)=>[[-.033,l,-w/2+t],[.027,l,-w/2+t],[.027,l,w/2+t],[-.033,l,w/2+t]].map(turn);
    const blade=[[.187,.124,0],[.406,.194,.037],[.783,.194,.084],[.907,.19,.109],[1.023,.182,.125],[1.176,.145,.163]].map(r=>section(...r));
    for(let i=0;i<blade.length-1;i++)join(blade[i],blade[i+1],[steel,charcoal,white,signal,white][i]);
    face(blade.at(-1),white,turn(Y));
    rod(turn([0,.094,0]),turn([0,.303,0]),.073,steel);
    rod(turn([.039,.245,0]),turn([.087,.245,0]),.043,bright);
  }
  // A few chipped edges and painted maintenance dashes.
  part('Field marks');
  for (const s of sides) {
    const dash=(x,y,z,len,ht,m)=>{
      face([[s*x,y,z],[s*x,y+ht,z+.03],[s*x,y+ht,z+len],[s*x,y,z+len-.031]],m,[s,0,0]);
    };
    dash(1.581,3.185,1.654,.56,.041,white);
    dash(1.581,3.185,2.29,.164,.041,amber);
    for(const [x,y,z,w] of [[1.621,1.541,1.894,.147],[1.621,1.552,2.015,.082],
       [1.621,1.974,2.83,.131],[1.581,3.215,-2.585,.21],[2.047,1.182,-1.805,.16],[2.047,1.164,-1.842,.074]]) {
      dash(x,y,z,w,.017,pale);
    }
  }
  for(const [parent,materials] of batches) for(const [material,vertices] of materials) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    const uv=[];
    const n=geo.attributes.normal;
    for(let i=0;i<n.count;i++){
      const u=Math.abs(n.getX(i)),v=Math.abs(n.getY(i)),w=Math.abs(n.getZ(i));
      const k=i*3;
      uv.push(vertices[k+(u>v&&u>w?2:0)]/16+.5,vertices[k+(v>=u&&v>w?2:1)]/16+.5);
    }
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const mesh=new T.Mesh(geo,material);
    mesh.name=parent.name+' - '+material.name;
    parent.add(mesh);
  }
  setState(root,false);
  const center=new T.Box3().setFromObject(frame,true).getCenter(new T.Vector3());
  frame.position.set(-center.x,0,-center.z);
  root.updateMatrixWorld(true);
  return root;
}
