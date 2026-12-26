import * as THREE from 'three';

// 4 m wide, 4 m horizontal run at 30 degrees before failure, eaves to +Z.
// X = +/-2 are the surviving verge faces. Pitch coordinates are measured up the rafters.
export const view = [.49,.83,1];

export function createProp() {
  let seed = 190190;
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
    const v = points.map(p=>{
      const a=new THREE.Vector3(...p).applyMatrix4(frame);
      return pitching ? roof(a.x,a.y,a.z) : a;
    });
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

  root.name='Caved in slate mill roof';
  const slate=material('Blue grey split slate',.68,.09), cleft=material('Freshly cleaved slate',.75);
  const wood=material('Oiled oak truss',.87), endgrain=material('Exposed sapwood',.92);
  const lead=material('Weathered copper flashing',.52,.45), iron=material('Wrought black iron',.49,.58);
  const clay=material('Red chimney brick',.9), stone=material('Stained sandstone',.94);
  const soot=material('Sooted flue',.99), lime=material('Lime mortar',.98);
  const blues=[0x405467,0x526a7d,0x495c72,0x4a6272,0x526776,0x476073,0x597181,0x536576];
  const browns=[0x925d38,0xa36b42,0x8c5534,0x9c603b,0x875131,0x925836];
  const red=[0xa7543c,0xb1583a,0xa05038,0xb46446,0x914433];
  const copper=0x447577, edge=0x70a499, brass=0xb99058;
  const L=4/cos(pi/6), step=L/15;
  let pitching=true;
  function roof(x,t,h) {
    const core=.08+Math.max(0,t-2.65)*.178;
    const broken=Math.max(0,1-Math.abs(x-core)/(x<core?core+1.96:1.96-core));
    const drop=Math.min(1.78,.465*t+.035)*broken*Math.min(1.06,(L-t)*.45+.69);
    return new THREE.Vector3(x,.323+t*.5+h*cos(pi/6)-drop,2-t*cos(pi/6)+h*.5);
  }
  // Exposed timbers have splintered pairs of tapered prongs.
  function rafter(x,a,b,split) {
    const w=.153, dz=-.118, d=.202;
    const steps=Math.ceil((b-a)/.6);
    for(let k=0;k<steps;k++) {
      block(x,a+(k+.5)*(b-a)/steps,dz,w,(b-a)/steps+.008,d,.004,wood,0x824c2e);
    }
    if(split){
      const y=split>0?b:a;
      for(let i=0;i<3;i++) {
        const left=x-w*.5+i*w/3;
        slab([[left,y],[left+w/3,y],[left+rnd(.012,.049),y+split*rnd(.07,.36)]],dz,d*rnd(.6,.97),.003,endgrain,pick([0xb47843,0xc98e56,0xa16235]));
      }
    }
  }
  for(const x of [-1.919,-1.377,1.377,1.919])rafter(x,0,L,0);
  for(const [x,lo,hi] of [[-.819,1.71,2.43],[-.27,.71,3.28],[.288,1.16,3.64],[.838,1.25,2.61]]) {
    rafter(x,0,lo,1);
    rafter(x,hi,L,-1);
  }
  const tear=[
    [0,0],[0,0],[-.165,.58],[-.36,.83],[-.68,1.03],[-.79,1.31],[-1.04,1.19],
    [-.9,1.28],[-.73,1.34],[-.88,1.09],[-.75,.88],[-.33,1.02],[-.36,.65],[-.18,.34],[0,0]
  ];
  function shingle(a,b,t,broken) {
    const w=b-a-.005,h=step+.043;
    if (w<.037)return;
    at((a+b)*.5,t+.5*h+.004,.063,0,0,broken?rnd(-.13,.13):rnd(-.009,.009),()=>{
      let points=[[-w/2,-h/2+.04],[-w/2+.036,-h/2],[w/2-.036,-h/2],[w/2,-h/2+.04],[w/2,h/2],[-w/2,h/2]];
      if(broken) {
        points=[[-w/2,-h/2+.033],[-w/2+.030,-h/2],[w*.05,-h/2],[w*.486,.013],[w*.34,h/2],[-w/2,h/2]];
        if(broken<0)points=points.map(([x,y])=>[-x,y]);
      }
      at(0,0,0,-.102,0,0,()=>{
        slab(points,0,.037,.004,slate,pick(blues),false);
        if (w>.19 && rnd()<.18) {
          const x=rnd(-w*.28,-w*.04), y=rnd(-h*.38,-h*.24);
          face(cleft,0x788996,[[x,y,.0191],[x+w*.26,y+.011,.0191],[x+w*.06,y+.022,.0191]]);
        }
      });
    });
  }
  // The sheathing splinters beyond the slates. Stagger the bond and chip the exposed ends.
  for(let j=0;j<15;j++) {
    const [l,r]=tear[j], t=step*j;
    for(const [a,b,broken] of (r>l?[[-2,l,1],[r,2,-1]]:[[-2,0,0],[0,2,0]])) {
      const loose=broken?rnd(.07,.29):0;
      const le=a-(broken<0?loose:0), ri=b+(broken>0?loose:0);
      const n=Math.ceil((ri-le)/.88);
      const color=pick(browns);
      for(let i=0;i<n;i++) {
        block(le+(i+.5)*(ri-le)/n,t+step/2,.009,(ri-le)/n,step-.014,.061,0,wood,color);
      }
      if (broken) {
        const xx=broken>0?ri:le;
        for(let i=0;i<2;i++){
          const v=t+.024+i*.13;
          slab([[xx,v],[xx+broken*rnd(.052,.204),v+.062],[xx,v+.121]],.008,.054,.003,endgrain,0xba8252);
        }
        boss(xx-broken*.07,t+.113,.045,.017,.023,.003,iron,0x59504a);
      }
      let x=a;
      while(x<b-.02) {
        const stagger=(j%2)*.182;
        let end=(Math.floor((x+2+.083+stagger)/.364)+1)*.364-2-stagger;
        if (end>b-.128)end=b;
        const cut=(broken>0&&end===b)||(broken<0&&x===a);
        shingle(x,end,t,cut?broken:0);
        x=end;
      }
    }
  }
  // Ridge flashing is torn in two; each standing seam wraps its surviving batten.
  for(let i=0;i<10;i++){
    const x=-1.8+i*.40;
    if(i===5||i===6) continue;
    block(x,L-.073,.108,.394,.182,.052,.008,lead,copper);
    block(x,L-.012,.151,.393,.048,.058,.007,lead,edge);
    block(x-.166,L-.069,.143,.029,.189,.047,.004,lead,0x548e85);
    boss(x+.115,L-.124,.142,.019,.02,.002,iron,brass);
  }
  for(const side of [-1,1]) {
    for(let k=0;k<5;k++) {
      const x=1.95*side, t=(k+.5)*L/5;
      block(x,t,.089,.093,L/5-.005,.056,.009,lead,copper);
      block(x+side*.028,t,.114,.026,L/5-.005,.046,.004,lead,edge);
      boss(x,t,.126,.019,.028,.003,iron,brass);
    }
  }
  pitching=false;
  // Straight timber members survive underneath the sheathing, held by iron gusset plates.
  function beam(a,b,w,h,mat,tint,bevel=.008){
    const dir=b.clone().sub(a), len=dir.length(), center=a.clone().lerp(b,.5);
    const old=frame;
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),dir.normalize());
    frame=new THREE.Matrix4().makeRotationFromQuaternion(q).setPosition(center);
    block(0,0,0,len,h,w,bevel,mat,tint);
    frame=old;
  }
  const V=(...xyz)=>new THREE.Vector3(...xyz);
  for(const side of [-1,1]){
    const x=side*1.854;
    block(x,.098,0,.188,.196,3.917,.009,wood,0x7a472f);
    block(x,1.26,-1.878,.161,2.36,.167,.012,wood,0x8f5533);
    beam(V(x,.148,.98),V(x,1.919,-1.867),.132,.148,wood,0x9a623b);
    beam(V(x,.136,-.79),V(x,1.25,-1.887),.12,.13,wood,0x7d472e);
    for(const [y,z] of [[.145,.965],[.151,-1.848],[1.913,-1.875]]) {
      at(side*1.9575,y,z,0,side*pi/2,0,()=>{
        block(0,0,0,.225,.207,.036,.012,iron,0x455052);
        for(const i of [-1,1])boss(.068*i,.036*i,.027,.024,.031,.003,iron,0xb28157,6);
      });
    }
  }
  // Buckled eaves, with a crumpled return and a lip of green copper.
  for(const [x1,y1,x2,y2] of [[-1.9985,.176,-.52,.153],[-.52,.153,.1,.092],[.235,.123,.73,.167],[.73,.167,1.9985,.176]]){
    bar(x1,y1,x2,y2,1.968,.179,.17,.011,wood,0x8c5733);
    bar(x1,y1+.078,x2,y2+.078,2.096,.106,.101,.012,lead,copper);
    bar(x1,y1+.125,x2,y2+.125,2.147,.031,.041,.005,lead,edge);
    bar(x1,y1+.014,x2,y2+.014,2.073,.036,.097,.004,lead,0x30595a);
    for(const f of [.19,.84]){
      const x=x1+(x2-x1)*f, y=y1+(y2-y1)*f;
      block(x,y+.054,2.143,.053,.149,.018,.004,iron,0x61584c);
      boss(x,y+.034,2.157,.016,.019,.003,iron,brass);
    }
  }
  // The collapsed middle traps part of a cross tie and several broken laths.
  beam(V(-1.47,.951,-.23),V(.45,.143,.635),.17,.19,wood,0x76412d);
  beam(V(1.525,1.146,-.627),V(-.596,.133,.521),.145,.149,wood,0xa66a41);
  beam(V(-1.26,1.073,-.767),V(.782,.158,.178),.079,.094,endgrain,0xb87b4a);
  beam(V(1.174,.886,-.492),V(-.506,.224,1.292),.109,.079,wood,0x845533);
  beam(V(-.843,.236,.973),V(.873,.148,.851),.082,.107,wood,0x955934);
  for(let i=0;i<15;i++){
    const w=rnd(.11,.36), h=rnd(.136,.415);
    at(rnd(-.63,.75),.034,rnd(-.565,.775),-pi/2+rnd(-.10,.10),rnd(-2,2),rnd(-.32,.36),()=>{
      slab([[-w/2,-h/3],[.35*w,-h/2],[w/2,.1*h],[.18*w,.5*h],[-.5*w,.4*h]],0,.035,.004,slate,pick(blues),false);
    });
  }
  // A shutter of tiles slid into the hole and came to rest against the cross tie.
  at(.394,.595,-.561,-1.078,-.49,-.456,()=>{
    for(let k=-1;k<=1;k++){
      block(0,k*.305,-.074,1.012,.29,.079,.004,wood,pick(browns));
      for(let u=-1;u<=1;u++){
        if(u===-1&&k===1)continue;
        at(u*.314,k*.305,-.006,-.104,0,rnd(-.08,.08),()=>{
          slab([[-.15,-.119],[-.105,-.172],[.119,-.172],[.15,-.12],[.15,.172],[-.15,.172]],0,.044,.005,slate,pick(blues),false);
        });
      }
    }
    block(.261,.18,-.149,.093,1.421,.105,.006,wood,0x855037);
  });
  at(.195,1.595,-1.745,-.72,-.18,-.51,()=>{
    block(0,0,0,.764,.212,.043,.011,lead,copper);
    block(0,.082,.046,.764,.047,.066,.005,lead,edge);
    for(const x of [-.23,.238])boss(x,-.03,.031,.021,.023,.003,iron,brass);
  });
  // A square flue marks the original pitch, with corbelled bands and an open sooted throat.
  at(-1.403,0,-1.254,0,0,0,()=>{
    block(0,2.07,0,.646,1.044,.642,.009,lime,0x9a8b78);
    block(0,2.56,0,.564,.726,.566,0,soot,0x352e2b);
    for(let i=0;i<9;i++){
      const y=1.64+i*.15, size=(i===6||i===8)?.749:.679;
      for(let k=0;k<4;k++)at(0,y,0,0,k*pi/2,0,()=>{
        const n=(i+k)%2?3:2;
        for(let j=0;j<n;j++)block(-size/2+(j+.5)*(size-.16)/n,0,size/2-.08,(size-.16)/n-.012,.141,.16,.007,clay,i===8?pick([0x8e513d,0x884634,0x975239]):pick(red));
      });
    }
    block(0,2.923,0,.454,.025,.454,.004,soot,0x302b2b);
    for(let s=0;s<4;s++)at(0,3.006,0,0,s*pi/2,0,()=>{
      block(-.09,0,.301,.60,.124,.181,.012,stone,0xb8a384);
      block(-.084,-.105,.302,.553,.051,.157,.006,stone,0x8f806e);
    });
    block(0,1.828,.357,.79,.355,.071,.009,lead,copper);
    block(0,2.015,.377,.785,.045,.069,.007,lead,edge);
    for(const s of [-1,1]) {
      boss(s*.248,1.962,.399,.022,.022,.003,iron,brass);
      at(s*.353,2.018,0,pi/6,0,0,()=>block(0,0,0,.051,.268,.82,.007,lead,copper));
    }
  });
  return finish();
}
