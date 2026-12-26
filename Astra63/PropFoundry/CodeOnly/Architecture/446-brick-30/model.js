import * as THREE from 'three';

// L-shaped corner insert. 2 m arms from the wall-centre intersection to the
// flush joints at X=-2 and Z=-2. Wall depth .35 m, full height 4 m, Y up.
export const view = [.85,.37,1];

export function createProp() {
  let seed = 446446;
  function rnd(a=0,b=1) {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    return a+(b-a)*seed/4294967296;
  }
  const pick = list => list[Math.floor(rnd(0,list.length))];
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  const root = new THREE.Group(), batches = [];
  function material(name,roughness=.86,metalness=0,options={}) {
    const mat = new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...options});
    const batch = {mat, pos:[], colors:[]};
    batches.push(batch);
    return batch;
  }
  function finish() {
    for (const {mat,pos,colors} of batches) {
      if (!pos.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
      geo.computeVertexNormals();
      const obj = new THREE.Mesh(geo,mat);
      obj.name = mat.name;
      root.add(obj);
    }
    return root;
  }
  let frame = new THREE.Matrix4();
  function at(x,y,z,rx,ry,rz,build) {
    const old = frame;
    frame = old.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
    build();
    frame = old;
  }
  function face(mat,col,points) {
    const v = points.map(p=>new THREE.Vector3(...p).applyMatrix4(frame));
    if(frame.determinant()<0) v.reverse();
    const c = new THREE.Color(col);
    for(let i=2; i<v.length; i++) {
      for(const p of [v[0],v[i-1],v[i]]) {
        mat.pos.push(p.x,p.y,p.z);
        mat.colors.push(c.r,c.g,c.b);
      }
    }
  }
  // Extrude a convex profile. Trim each arris and inset both end faces for a soft worn edge.
  function slab(points,z,d,b,m,c,trim=true) {
    if(points.reduce((s,p,i,a)=>s+p[0]*a[(i+1)%a.length][1]-p[1]*a[(i+1)%a.length][0],0)<0)
      points=points.slice().reverse();
    b=Math.min(b,d*.32);
    const body=[], cap=[];
    for (let i=0;i<points.length;i++) {
      const p=points[i], prev=points[(i+points.length-1)%points.length], next=points[(i+1)%points.length];
      const unit=q=>{
        const h=Math.hypot(q[0]-p[0],q[1]-p[1]);
        return [(q[0]-p[0])/h,(q[1]-p[1])/h,h];
      };
      const u=unit(prev), v=unit(next);
      const r=Math.min(b,u[2]*.2,v[2]*.2);
      for(const vec of (trim&&r>0?[u,v]:[[0,0]])){
        const x=p[0]+r*vec[0], y=p[1]+r*vec[1];
        body.push([x,y]);
        cap.push([x+r*(u[0]+v[0])*.75,y+r*(u[1]+v[1])*.75]);
      }
    }
    const rings = b ? [[cap,-d/2],[body,-d/2+b],[body,d/2-b],[cap,d/2]] : [[body,-d/2],[body,d/2]];
    const layers = rings.map(([pts,dz])=>pts.map(([x,y])=>[x,y,z+dz]));
    face(m,c,layers[0].slice().reverse());
    face(m,c,layers[layers.length-1]);
    for(let k=1;k<layers.length;k++){
      const low=layers[k-1], high=layers[k];
      for(let i=0;i<body.length;i++){
        const j=(i+1)%body.length;
        face(m,c,[low[i],low[j],high[j],high[i]]);
      }
    }
  }
  function block(x,y,z,w,h,d,b,m,c) {
    slab([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z,d,b,m,c,false);
  }
  function bar(x1,y1,x2,y2,z,w,d,b,m,c) {
    at((x1+x2)/2,(y1+y2)/2,z,0,0,Math.atan2(y2-y1,x2-x1),()=>{
      block(0,0,0,Math.hypot(x2-x1,y2-y1),w,d,b,m,c);
    });
  }
  function boss(x,y,z,r,d,b,m,c,n=8) {
    slab(Array.from({length:n},(_,i)=>[x+r*cos(2*pi*i/n),y+r*sin(2*pi*i/n)]),z,d,b,m,c,false);
  }

  root.name='Shattered corner of a mill';
  const clay=material('Red pressed factory brick',.89), fracture=material('Spalled brick heart',.97);
  const lime=material('Warm grey bedding mortar',.94), crack=material('Cracked mortar and soot',1);
  const stone=material('Quarry sandstone trim',.91), base=material('Dressed blue basalt plinth',.91);
  const enamel=material('Patinated bottle green rainwater goods',.47,.38);
  const brass=material('Weathered gunmetal bolts',.42,.59), iron=material('Oxidised iron ties',.69,.39);
  const reds=[0xa7543c,0x9f4a38,0xad593b,0x9b4936,0xa8563b,0xbc6243,0x9d4938,0xae583f,0xa85138,0xb06048];
  const oranges=[0xba6346,0xcf7954,0xda8457,0xca7052,0xad573c];
  const caps=[0xbda582,0xc9b18e,0xc1a98a,0xbca07d];
  const basalt=[0x766e60,0x777570,0x756a5d,0x7e776d];
  const grey=0x9b8a78, green=0x255052, copper=0x417475, verdigris=0x65948c, nut=0xb68b50, oxide=0x814430;
  const tint=(c,f)=>new THREE.Color(c).multiplyScalar(f);
  function wall(faceIndex,build){
    const old=frame;
    if(faceIndex===1)frame=old.clone().multiply(new THREE.Matrix4().makeRotationY(pi/2)).scale(new THREE.Vector3(-1,1,1));
    build();
    frame=old;
  }
  // Depth of the surviving outer leaf, by course; the rear leaf is exposed
  // inside the scar and finally breaks through in the middle of the gouge.
  const worn=[
    [0,0,0,0,-.12,-.33,-.49,-.41,-.54,-.73,-.64,-.81,-.65,-.62,-.41,-.29,-.46,-.18,-.04,0,0,0,0,0,0],
    [0,0,0,0,0,-.15,-.26,-.42,-.53,-.36,-.48,-.61,-.43,-.58,-.67,-.49,-.33,-.16,0,0,0,0,0,0,0]
  ];
  const throat=[0,0,0,0,0,0,0,-.092,-.213,-.256,-.391,-.46,-.33,-.242,-.184,-.085,0,0,0,0,0,0,0,0,0];

  function broken(x1,x2,y,z,d,c) {
    // Ring profiles lie in the YZ plane. Breaks run further back at the exposed face.
    const h=.073, r=d/2, h0=h-.009,r0=r-.011;
    const profile=[[h0,-r],[h,-r0],[h,r0],[h0,r],[-h0,r],[-h,r0],[-h,-r0],[-h0,-r]];
    const left=profile.map(([v,u])=>[x1,y+v,z+u]);
    const torn=profile.map(([v,u])=>[x2-Math.min((x2-x1)*.76,(.5+u/d)*rnd(.046,.129)+rnd(.004,.039)),y+v,z+u]);
    const raw=torn.map(([x,v,u])=>[x+rnd(.008,.029),y+(v-y)*rnd(.64,.94),z+(u-z)*rnd(.6,.91)]);
    const core=[x2-rnd(.008,.059),y+rnd(-.035,.035),z+rnd(-.044,.044)];
    face(clay,c,left.slice().reverse());
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      face(clay,c,[left[i],left[j],torn[j],torn[i]]);
      face(fracture,pick(oranges),[torn[i],torn[j],raw[j],raw[i]]);
      face(fracture,pick(oranges),[raw[i],raw[j],core]);
      if(i%2===1) {
        const blend=(a,b)=>core.map((k,l)=>k*(1-a-b)+raw[i][l]*a+raw[j][l]*b+(l===0?.001:0));
        face(fracture,pick([0xde9160,0xa94e35,0xf0b47f]),[blend(.25,.14),blend(.42,.14),blend(.34,.27)]);
      }
    }
  }
  function course(j,which,start,end,damaged=false,rear=false){
    if(end-start<.078)return;
    const y=(j+.5)*.16,plinth=j<3,band=j===20||j===24;
    const d=rear?.151:plinth?.401:band?.405:.35;
    const z=rear?-.098:0;
    const length=plinth?.55:band?.544:.343;
    const bedEnd=damaged?end-.15:end-.018, bedStart=start+.017;
    if (bedEnd>bedStart)block((bedEnd+bedStart)/2,j===24?y-.005:y,z,bedEnd-bedStart,j===24?.15:.16,d-.034,0,lime,grey);
    let x=start;
    while(end-x>.04){
      const phase=((j+which)%2)/2;
      let next=(Math.floor((x+2+.115)/length+phase)+1-phase)*length-2;
      if(next>end-(damaged?.235:.108))next=end;
      const c=band?pick(caps):plinth?pick(basalt):pick(reds);
      if(damaged&&next===end)broken(x+.004,next-.003,y,z,d,c);
      else {
        const seam=x===-2?.0055:0;
        block((x+next-seam)/2,j===24?y+.003:y,z,next-x-.011+seam,j===24?.154:.148,d+rnd(-.003,.003),band||plinth?.011:.007,band?stone:plinth?base:clay,rear?tint(c,.77):c);
      }
      x=next;
    }
  }
  for(let which=0;which<2;which++)wall(which,()=>{
    for(let j=0;j<25;j++) {
      const cut=worn[which][j], over=(which+j)%2===0;
      const lim=(over?1:-1)*(j<3||j===20||j===24?.201:.175);
      // An inset vent leaves a raw cast iron reveal on the return wall.
      if(which===1&&j>=12&&j<18){
        course(j,which,-2,-1.803);
        course(j,which,-1.036,cut,!!cut);
      } else course(j,which,-2,cut||lim,!!cut);
      if(cut){
        const chip=which===1?({7:-.039,8:-.159,9:-.199,10:-.253,11:-.335,12:-.225,13:-.31,14:-.279,15:-.174}[j]??0):throat[j];
        const sound=chip||(over?-.021:-.175);
        if(sound>cut-.108)course(j,which,cut-.13,sound,!!throat[j],true);
      }
    }
    // Offset teeth and narrow projecting weather courses wrap around the arris.
    for(const [y,h,d,tint0] of [[.484,.065,.443,0xa89a83],[3.176,.054,.413,0xb09170],[3.371,.047,.44,0xc9b390],[3.816,.092,.46,0xc39f78]]){
      const limit=which?-d/2:d/2;
      const w=(2+limit)/3;
      for(let k=0;k<3;k++)block(-2+w*(k+.5),y,0,w-.007,h,d,.008,stone,tint0);
    }
    for(let i=0;i<(which?8:9);i++){
      if(!which&&(i===1||i===2))continue;
      const x=-1.88+i*.228;
      block(x,3.689,.195,.139,.163,.077,.009,clay,pick(reds));
      block(x,3.74,.221,.153,.046,.049,.005,clay,0xbc6345);
    }
    // The fractures follow joints before cutting across a stretcher.
    function fissure(points,b=1,z=.176){
      for(let i=1;i<points.length;i++){
        const [a,y]=points[i-1],[p,q]=points[i];
        const width=(.029-.018*i/points.length)*b;
        bar(a,y,p,q,z,width,.014,0,crack,0x5d362b);
      }
    }
    if(which===0){
      fissure([[-.49,2.647],[-.603,2.72],[-.556,2.799],[-.732,2.876],[-.835,2.881],[-.875,3.028],[-1.089,3.061],[-1.167,3.157]]);
      fissure([[-.605,2.72],[-.692,2.64],[-.714,2.566],[-.83,2.505]],.54);
      fissure([[-.701,1.318],[-.799,1.278],[-.868,1.191],[-.814,1.11],[-.964,1.054],[-1.025,.95],[-1.14,.906]],.78);
    }else{
      fissure([[-.63,2.29],[-.731,2.247],[-.808,2.274],[-.897,2.149],[-1.035,2.144]]);
      fissure([[-.444,1.227],[-.597,1.164],[-.558,1.118],[-.725,1.058],[-.796,.951],[-.74,.866],[-.86,.778]]);
      fissure([[-.725,1.058],[-.89,1.082],[-.957,1.025]],.6);
    }
    // Interior ties on the return are visible from the opposite side.
    for(const y of [1.035,2.83]) {
      block(-.928,y,-.185,.122,.318,.039,.009,iron,0x565452);
      block(-.928,y,-.206,.21,.126,.025,.006,iron,0x6e5541);
      boss(-.928,y,-.239,.057,.048,.007,brass,0x99764f,6);
    }
  });
  // A pair of loose closers lodged in the throat, with slipped mortar still attached.
  at(-.131,1.22,.034,.145,-.24,-.28,()=>{
    broken(-.164,.17,0,0,.165,0xa34b38);
    block(-.054,.077,0,.178,.023,.153,.005,lime,0x95836d);
  });
  at(.053,2.32,-.25,-.426,1.089,.186,()=>{
    broken(-.19,.135,0,0,.146,0x964233);
  });
  at(-.312,1.018,.097,.12,.113,.219,()=>{
    broken(-.123,.166,0,0,.16,0xb96039);
  });
  // Cast vent with an inset shadow box, riveted jambs and individual sloped blades.
  wall(1,()=>{
    const x=-1.42,y=2.4;
    block(x,y,-.094,.767,.972,.103,.008,iron,0x354448);
    block(x,y,.031,.757,.958,.067,.004,crack,0x263537);
    for(const side of [-1,1]){
      block(x+side*.365,y,.111,.075,.98,.235,.009,enamel,green);
      block(x+side*.36,y,.228,.058,.962,.034,.005,enamel,copper);
      block(x,y+side*.445,.142,.727,.074,.15,.008,enamel,green);
      block(x,y+side*.512,.029,.949,.125,.425,.012,stone,pick(caps));
      for(const v of [-.344,.344])boss(x+side*.356,y+v,.251,.021,.023,.004,brass,nut,6);
    }
    for(let j=0;j<7;j++){
      at(x,2.047+.113*j,.158,.61,0,j===1?-.062:0,()=>{
        block(0,0,0,.669,.034,.182,.006,enamel,j%2?0x345d60:0x376567);
        block(0,0,.081,.666,.044,.027,.005,enamel,copper);
      });
    }
    block(x,y,-.148,.067,.935,.108,.007,iron,0x505c5b);
    for(const k of [-1,1])block(x,y+k*.32,-.156,.74,.052,.08,.006,iron,0x505c5b);
  });
  // Cast rainwater leader in three socketed lengths, with a deep open hopper above.
  at(-1.523,0,.334,0,0,0,()=>{
    const ring=(y,r,n=12)=>Array.from({length:n},(_,i)=>[r*cos(2*pi*i/n),y,-r*sin(2*pi*i/n)]);
    function wrap(a,b,m,c) {
      for(let i=0;i<a.length;i++) {
        const j=(i+1)%a.length;
        face(m,c,[a[i],a[j],b[j],b[i]]);
      }
    }
    function profile(rows,m,c) {
      for(let i=1;i<rows.length;i++)wrap(ring(...rows[i-1]),ring(...rows[i]),m,c);
    }
    profile([[.02,.091],[.042,.105],[.097,.105],[.118,.089],[3.349,.089]],enamel,green);
    for(const y of [.643,1.878,3.087]){
      block(0,y,-.141,.332,.124,.077,.008,iron,0x535353);
      profile([[y-.097,.089],[y-.079,.11],[y+.031,.115],[y+.041,.128],[y+.078,.128],[y+.091,.089]],enamel,copper);
      profile([[y+.04,.129],[y+.069,.129]],brass,0x98724f);
      for(const sign of [-1,1]){
        block(sign*.118,y,-.052,.071,.071,.15,.005,iron,0x58584d);
        boss(sign*.124,y,.029,.029,.029,.003,brass,nut,6);
      }
    }
    function rim(y,r,d){
      return [[r,y,d],[r,y,-d],[-r,y,-d],[-r,y,d]];
    }
    const corners=[rim(3.338,.091,.095),rim(3.559,.206,.14),rim(3.757,.21,.141),rim(3.757,.179,.113),rim(3.352,.077,.075)];
    for(let i=1;i<corners.length;i++) wrap(corners[i-1],corners[i],enamel,i<3?green:0x173b3f);
    for(const y of [3.567,3.743]){
      for(const s of [-1,1]){
        block(0,y,s*.142,.46,.043,.052,.006,enamel,copper);
        block(s*.204,y,0,.05,.043,.263,.006,enamel,copper);
      }
    }
    block(0,3.64,.146,.287,.098,.021,.009,iron,0x315153);
    for(const i of [-1,1])boss(i*.107,3.64,.166,.015,.022,.003,brass,nut,6);
    profile([[3.314,.089],[3.322,.113],[3.357,.113],[3.365,.092]],enamel,copper);
  });
  // Bent ends of a broken hoop and its surviving anchor bolts.
  for(const which of [0,1])wall(which,()=>{
    block(-.791,.868,.192,.271,.106,.044,.007,iron,0x6d4c3f);
    for(const x of [-.855,-.724])boss(x,.868,.231,.031,.042,.004,brass,0x9c7353,6);
    block(-.5,.868,.193,.393,.067,.035,.005,iron,0x665147);
    at(-.214,.828,.239,0,-.49,-.38,()=>{
      block(0,0,0,.241,.069,.034,.004,iron,oxide);
    });
  });
  // Fine interior cracking continues into the bond on either side.
  for(const side of [0,1])wall(side,()=>{
    const route=side ? [[-.27,2.36],[-.35,2.441],[-.314,2.551],[-.507,2.581],[-.55,2.69],[-.697,2.752]]
      : [[-.33,1.36],[-.533,1.273],[-.483,1.176],[-.602,1.134],[-.654,.988],[-.777,.945]];
    for(let k=1;k<route.length;k++){
      bar(...route[k-1],...route[k],-.174,.023-.002*k,.015,0,crack,0x693b2e);
    }
  });
  // The field of loose fragments stays close to the base of the scar.
  function rubble(x,y,z,w,h,d,yaw,tilt,roll,c) {
    at(x,y,z,tilt,yaw,roll,()=>{
      slab([[-w*.5,-h*.42],[w*.24,-h*.5],[w*.5,.16*h],[w*.362,h*.5],[-w*.46,.421*h]],0,d,.008,clay,c);
    });
  }
  rubble(-.13,.118,.349,.338,.153,.17,.255,.135,.197,0x9d4732);
  rubble(.206,.105,.331,.258,.143,.15,-.213,-.028,.249,0xb2583e);
  rubble(.35,.143,.033,.316,.169,.161,1.25,-.085,.403,0xb36343);
  rubble(.091,.262,.298,.30,.137,.165,.38,.13,-.30,0x984331);
  for(let i=0;i<29;i++){
    const a=rnd(-1.12,2.72),r=rnd(.345,.566);
    const s=rnd(.048,.127);
    rubble(cos(a)*r,s*.372,sin(a)*r,s,s*.58,s*.706,rnd(-pi,pi),.09,rnd(-.13,.13),pick([...reds,...caps]));
  }
  return finish();
}
