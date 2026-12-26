import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// An elevated mechanical signal cabin. Track side is +Z. The right hand
// stairs rise from the sleeper datum to a timber operating floor at 2.47 m.
export const view=[.57,.302,1];
export function createProp() {
  const root = new THREE.Group();
  const parts = new Map(), pi = Math.PI, V = THREE.Vector3;
  function mat(name,color,metalness=0,roughness=.72) {
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness});
    m.name=name;
    return m;
  }
  function add(m,g,x=0,y=0,z=0,rotation) {
    if(rotation) {
      if(rotation.isQuaternion) g.applyQuaternion(rotation);
      else g.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]);
    }
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function finish() {
    for(const [m,gs] of parts) {
      const geo=mergeGeometries(gs,false);
      const obj=new THREE.Mesh(geo,m);
      obj.name=m.name;
      root.add(obj);
    }
    return root;
  }
  function box(m,x,y,z,w,h,d,b=0,rotation) {
    const bevel=Math.min(b,w*.43,h*.43,d*.43);
    add(m,b>.009?new RoundedBoxGeometry(w,h,d,1,bevel):new THREE.BoxGeometry(w,h,d),x,y,z,rotation);
  }
  function rod(m,a,b,r,sides=10,r2=r) {
    const A=new V(...a),B=new V(...b),axis=B.clone().sub(A),center=A.lerp(B,.5);
    add(m,new THREE.CylinderGeometry(r2,r,axis.length(),sides),center.x,center.y,center.z,
      new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
  }
  function beam(m,a,b,w,d,bevel=0) {
    const A=new V(...a),B=new V(...b),axis=B.clone().sub(A),center=A.lerp(B,.5);
    box(m,center.x,center.y,center.z,w,axis.length(),d,bevel,
      new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
  }
  function panel(m,xy,z,depth,b=0) {
    const shape=new THREE.Shape(xy.map(([x,y])=>new THREE.Vector2(x,y)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1});
    add(m,geo,0,0,z-depth*.5+b);
  }
  function arc(m,x,y,z,a,b,r,R,d,n,bevel=0) {
    const p=[];
    for(let i=0;i<=n;i++) {
      let t=a+(b-a)*i/n;
      p.push([x+R*Math.cos(t),y+R*Math.sin(t)]);
    }
    for(let i=n;i>=0;i--) {
      let t=a+(b-a)*i/n;
      p.push([x+r*Math.cos(t),y+r*Math.sin(t)]);
    }
    panel(m,p,z,d,bevel);
  }
  root.name='Junction cabin and order signal';
  const iron=mat('Brunswick iron',0x28554f,.37,.43),
    jade=mat('Rail green woodwork',0x386f63,.12,.46),
    deep=mat('Dark green seatings',0x17363b,.28,.49),
    slate=mat('Blue grey iron',0x3c4d52,.48,.48),
    gold=mat('Brass edge trim',0xde9e46,.67,.32),
    bronze=mat('Bronze rivets',0xa77346,.54,.49),
    cream=mat('Aged ivory paint',0xebd5aa,.06,.51),
    ochre=mat('Golden ochre paint',0xcf9d62,.05,.55),
    oak=mat('Worn timber treads',0xab7042,.03,.61),
    lightOak=mat('Sawn oak ends',0xcf965a,.01,.54),
    sill=mat('Weathered sandstone',0xca9e71),
    coal=mat('Basalt foundations',0x63635e),
    joint=mat('Warm grey mortar',0xae8f78),
    brick=[0x984831,0xa9543a,0xba6145,0x934735,0xba593f,0xa95440].map((c,i)=>mat('Red common brick '+(i+1),c)),
    slateTile=[0x476071,0x4e6774,0x425c6b,0x526f7d,0x465f6d,0x526979].map((c,i)=>mat('Cumbrian slate '+(i+1),c,.11,.56)),
    red=mat('Signal vermilion enamel',0xc23a2d,.09,.38),
    blue=mat('Cobalt lock lever',0x336788,.22,.41),
    yellow=mat('Ochre distant lever',0xf3ba42,.21,.41),
    darkGlass=mat('Locking room windows',0x395a64,.26,.21),
    transom=mat('Sky reflected in transom glass',0x73979f,.35,.18),
    glass=mat('Greenish cylinder window glass',0x92b2b4,.15,.17);
  glass.transparent=true;
  glass.opacity=.37;
  glass.depthWrite=false;
  // English bond undercroft, with a continuous stone damp course.
  box(coal,0,.118,0,4.39,.236,3.166,.021);
  box(joint,0,1.262,0,4.194,2.094,2.979);
  function course(length,count,half,fn) {
    for(let i=0;i<count+half;i++) {
      const lo=Math.max(-length*.5,(i-.5*(count+half))*length/count);
      const hi=Math.min(length*.5,(i+1-.5*(count+half))*length/count);
      fn((lo+hi)*.5,hi-lo-.011,i);
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<18;j++) {
      const y=.292+.1137*j;
      course(4.25,13,j%2,(x,w,i)=>{
        const color=brick[(i*13+j*7+i*j*3+s+16)%6];
        box(color,x,y,s*1.487,w,.104,.067);
      });
      course(2.96,9,(j+1)%2,(z,d,i)=>{
        const color=brick[(i*11+j*11+i*i+s+12)%6];
        box(color,s*2.096,y,z,.051,.104,d);
      });
    }
    // The remote side has small air bricks and a double equipment access.
    for(const z of [-.728,.728]) {
      box(sill,s*2.129,1.539,z,.093,.125,1.104,.011);
      box(deep,s*2.147,1.161,z,.084,.631,.855,.009);
      for(let k=0;k<6;k++) box(jade,s*2.19,.929+k*.094,z,.098,.043,.763,0,[0,0,-.287*s]);
      box(sill,s*2.148,.788,z,.149,.104,1.002,.012);
    }
    for(const x of [-1.291,1.291]) {
      const z=1.534*s;
      box(deep,x,1.237,z,1.02,1.08,.083,.014);
      const fan=[[x-.513,1.724],[x+.513,1.724]];
      for(let i=0;i<=20;i++) {
        let t=.896+(pi-1.792)*i/20;
        fan.push([x+.822*Math.cos(t),1.103+.822*Math.sin(t)]);
      }
      panel(deep,fan,1.57*s,.07);
      arc(sill,x,1.103,1.552*s,.872,pi-.872,.816,.965,.135,16,.005);
      for(let k=0;k<7;k++) {
        const a=.876+(pi-1.752)*k/7,b=.876+(pi-1.752)*(k+1)/7;
        arc(k===3?cream:brick[(k+1)%5],x,1.103,1.59*s,a+.009,b-.009,k===3?.792:.82,k===3?1.025:.966,.089,2,.004);
      }
      box(darkGlass,x,1.253,1.585*s,.887,.927,.037);
      box(jade,x,1.36,1.619*s,.909,.048,.055);
      for(const a of [-1,0,1]) box(iron,x+.22*a,1.262,1.614*s,.036,.961,.041);
      box(sill,x,.687,1.587*s,1.104,.119,.212,.012);
      box(deep,x,.427,1.556*s,.853,.217,.088,.01);
      for(let k=0;k<9;k++) box(slate,x+(k-4)*.084,.422,1.61*s,.032,.19,.048);
    }
    box(coal,0,.124,1.617*s,1.422,.248,.425,.021);
    box(deep,0,1.186,1.546*s,1.219,1.982,.141,.014);
    box(sill,0,2.171,1.584*s,1.387,.171,.235,.014);
    for(let k=0;k<8;k++) box(jade,(k-3.5)*.127,1.165,1.628*s,.122,1.838,.063);
    for(const y of [.471,1.867]) {
      box(iron,0,y,s*1.663,1.034,.123,.058,.011);
      for(const a of [-1,1]) rod(bronze,[.431*a,y,s*1.68],[.431*a,y,s*1.72],.03,8);
    }
    beam(iron,[-.429,.522,1.664*s],[.429,1.818,1.664*s],.09,.062);
    box(deep,.386,1.183,s*1.69,.128,.259,.035,.011);
    rod(gold,[.386,1.198,s*1.692],[.386,1.198,s*1.773],.049,12);
  }
  box(iron,0,2.296,0,4.52,.145,3.26,.018);
  box(oak,0,2.405,0,4.471,.127,3.324,.013);
  box(ochre,0,2.46,0,4.547,.066,3.378,.009);
  // Overhanging timber cabin, cream featherboarding and tall sliding lights.
  for(let i=0;i<15;i++) box(oak,(i-7)*.277,2.494,0,.273,.037,3.126);
  function wall(s,side) {
    const span=side?3.167:4.346;
    const count=side?3:4,pitch=span/count;
    const face=side?2.173:1.585;
    const wallBox=(m,u,y,offset,w,h,d,b=0)=>{
      if(side) box(m,(face+offset)*s,y,u,d,h,w,b);
      else box(m,u,y,(face+offset)*s,w,h,d,b);
    };
    wallBox(iron,0,2.532,0,span+.046,.122,.16,.012);
    wallBox(iron,0,4.841,.004,span+.08,.157,.171,.015);
    for(let i=0;i<count;i++) {
      const u=(i-(count-1)*.5)*pitch;
      const entry=side&&s===1&&i===0;
      if(entry) {
        wallBox(deep,u,3.648,0,pitch,2.244,.104);
        wallBox(jade,u,3.651,.059,pitch-.11,2.164,.064,.014);
        wallBox(iron,u,3.082,.107,.721,.773,.059,.014);
        wallBox(jade,u,3.078,.15,.62,.675,.056,.013);
        wallBox(ochre,u,4.067,.096,.744,1.047,.083,.011);
        wallBox(transom,u,4.067,.149,.652,.949,.033);
        wallBox(iron,u,4.141,.175,.651,.042,.033);
        wallBox(iron,u,4.067,.175,.047,.96,.035);
        rod(gold,[2.23,3.403,u+.374],[2.357,3.403,u+.374],.042,10);
        continue;
      }
      wallBox(ochre,u,2.848,0,pitch-.015,.527,.126);
      for(let k=0;k<4;k++) wallBox(cream,u,2.645+.134*k,.063,pitch-.009,.132,.052);
      wallBox(jade,u,3.129,.036,pitch,.094,.204,.01);
      wallBox(cream,u,3.188,.092,pitch,.051,.197,.01);
      wallBox(glass,u,3.78,.006,pitch-.085,1.188,.045);
      wallBox(transom,u,4.57,.008,pitch-.093,.377,.054);
      for(const e of [-1,1]) wallBox(cream,u+e*(pitch*.5-.066),3.976,.033,.046,1.574,.096);
      wallBox(cream,u,3.972,.059,.043,1.589,.094);
      wallBox(cream,u,4.371,.055,pitch-.09,.053,.101);
      wallBox(jade,u,4.743,.048,pitch,.079,.127);
    }
    for(let i=0;i<=count;i++) {
      const u=(i-count/2)*pitch;
      wallBox(iron,u,3.645,.016,.096,2.273,.161,.013);
      if(i===0||i===count) wallBox(jade,u,3.643,.061,.121,2.339,.148,.011);
    }
  }
  for(const s of [-1,1]) {wall(s,false);wall(s,true)}
  // Interlocking frame, ribbed quadrants and sixteen colour-coded lever handles.
  box(deep,0,2.677,.984,3.096,.359,.46,.021);
  box(slate,0,2.891,.984,3.015,.116,.521,.013);
  box(gold,0,2.945,1.207,2.998,.041,.051);
  for(let i=0;i<16;i++){
    const x=(i-7.5)*.181,tip=i%5===1||i%7===2?.515:1.191;
    const c=[red,red,slate,blue,slate,yellow,red,deep][i%8];
    box(iron,x,2.994,.941,.129,.12,.461,.005);
    rod(c,[x,2.933,1.026],[x,3.75,tip],.038,8,.026);
    rod(gold,[x,3.743,tip],[x,3.792,tip],.044,10);
    rod(slate,[x,3.79,tip],[x,3.948,tip],.03,8,.039);
    add(c,new THREE.SphereGeometry(.049,10,6),x,3.956,tip);
  }
  // Wooden block shelf and brass bell instruments on the back wall.
  box(oak,0,3.211,-1.206,3.494,.089,.495,.014);
  for(let i=-2;i<=2;i++) {
    const x=i*.621;
    box(oak,x,3.488,-1.199,.332,.462,.249,.013);
    rod(bronze,[x,3.538,-1.104],[x,3.538,-1.025],.121,12);
    rod(cream,[x,3.538,-1.024],[x,3.538,-1.013],.093,12);
    box(deep,x,3.555,-1.005,.011,.116,.02,0,[0,0,i*.489]);
    rod(gold,[x,3.714,-1.2],[x,3.785,-1.2],.116,12,.059);
  }
  // Four planes of diminishing slate courses swept in toward a short ridge.
  box(oak,0,4.931,0,5.051,.119,3.928,.019);
  const base=5.025,halfX=2.57,halfZ=2.004,peak=6.153,end=.624;
  function tilePitch(yaw,span,run,top) {
    const lift=peak-base,len=Math.hypot(run,lift),angle=-Math.atan2(run,lift);
    const tile=(m,pts,thick,height)=>{
      const shape=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
      const g=new THREE.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false});
      g.rotateX(angle).translate(0,base+height,top===0?halfX:run).rotateY(yaw);
      add(m,g);
    };
    tile(deep,[[-span,0],[span,0],[top,len],[-top,len]],.04,-.046);
    for(let j=0;j<10;j++) {
      const wi=span+(top-span)*j*.1;
      const wo=span+(top-span)*(j+1)*.1;
      const n=Math.max(1,Math.round((wi+wo)/.341));
      for(let i=0;i<n;i++) {
        const a=2*i/n-1,b=2*(i+1)/n-1,y0=len*j*.1,y1=len*(j+1)*.1-.006;
        const pts=[[wi*a+.004,y0],[wi*b-.004,y0]];
        if(wo>.02) pts.push([wo*b-.004,y1],[wo*a+.004,y1]);
        else pts.push([0,y1]);
        tile(slateTile[(3*i*i+j*7+i*j+2*i+7)%6],pts,.038+.004*(j%2),-.002);
      }
    }
  }
  tilePitch(0,halfX,halfZ,end);
  tilePitch(pi,halfX,halfZ,end);
  tilePitch(pi/2,halfZ,halfX-end,0);
  tilePitch(-pi/2,halfZ,halfX-end,0);
  for(const s of [-1,1]) {
    box(iron,0,4.971,1.982*s,5.139,.156,.104,.012);
    box(iron,2.527*s,4.972,0,.104,.157,3.986,.013);
    box(cream,0,4.911,1.997*s,5.129,.041,.114);
    box(cream,2.538*s,4.911,0,.109,.041,4.013);
    rod(slate,[-2.586,5.024,2.046*s],[2.586,5.024,2.046*s],.064,10);
    for(let j=-4;j<=4;j++) box(jade,.551*j,4.835,s*1.797,.096,.126,.361,.01);
    for(let j=-3;j<=3;j++) box(jade,2.367*s,4.834,.578*j,.368,.119,.09,.011);
    for(const e of [-1,1]){
      const a=[s*halfX,base+.043,e*halfZ],b=[s*end,peak+.045,0];
      rod(slate,a,b,.066,10);
      for(let i=1;i<6;i++){
        const along=t=>a.map((v,j)=>v+(b[j]-v)*t);
        rod(slateTile[3],along(i/6-.008),along(i/6+.008),.076,10);
      }
    }
  }
  rod(slate,[-.716,6.211,0],[.716,6.211,0],.087,12);
  for(let i=-2;i<=2;i++) rod(slateTile[1],[i*.321-.026,6.211,0],[i*.321+.026,6.211,0],.101,10);
  // Flashing and brick stack with two flared fireclay pots.
  const cx=1.328,cz=-.837;
  box(slate,cx,5.573,cz,.787,.534,.642,.018);
  box(joint,cx,6.033,cz,.62,1.174,.473);
  for(let j=0;j<10;j++) for(const s of [-1,1]) {
    const y=5.513+.116*j;
    course(.659,2,j%2,(dx,w,k)=>box(brick[(j+3*k+1)%6],cx+dx,y,cz+.24*s,w,.107,.042));
    course(.477,2,(j+1)%2,(dz,d,k)=>box(brick[(j*5+k)%6],cx+.315*s,y,cz+dz,.044,.107,d));
  }
  box(brick[3],cx,6.614,cz,.726,.147,.59,.014);
  box(sill,cx,6.708,cz,.784,.089,.659,.012);
  for(const s of [-1,1]) {
    const x=cx+s*.167;
    rod(brick[0],[x,6.739,cz],[x,7.037,cz],.131,12,.092);
    rod(brick[2],[x,7,cz],[x,7.069,cz],.126,12);
    rod(deep,[x,7.066,cz],[x,7.074,cz],.086,12);
  }
  // Rear rainwater pipe, swan neck and wall straps.
  rod(slate,[-1.908,.202,-1.671],[-1.908,4.63,-1.671],.057,10);
  rod(slate,[-1.908,4.627,-1.671],[-1.908,4.923,-2.035],.061,10);
  rod(iron,[-1.908,4.835,-2.035],[-1.908,5.015,-2.035],.086,12,.143);
  rod(slate,[-1.908,.239,-1.671],[-1.908,.113,-1.931],.065,10);
  for(const y of [.604,2.41,4.56]){
    box(iron,-1.908,y,-1.61,.077,.099,.279);
    rod(bronze,[-1.908,y-.037,-1.671],[-1.908,y+.037,-1.671],.079,10);
  }
  // Timber flight with bolted stringers and a fully braced landing.
  const sx=2.914,landing=2.512,run=.25,rise=landing/13;
  box(iron,sx,2.377,-1.007,1.342,.136,1.532,.013);
  for(let i=0;i<7;i++) box(i%3?oak:lightOak,sx,2.465,-.355-i*.218,1.31,.094,.211,.011);
  for(let j=0;j<12;j++) {
    const y=rise*(j+1),z=2.625-j*run;
    box(j%4===1?lightOak:oak,sx,y-.046,z,1.169,.092,.272,.012);
    box(lightOak,sx,y-.026,z+.123,1.17,.056,.035,.008);
  }
  for(const s of [-1,1]) {
    const x=sx+s*.532;
    for(const z of [-1.642,-.371]) {
      box(coal,x,.122,z,.332,.244,.327,.017);
      box(iron,x,1.273,z,.14,2.157,.134,.01);
      box(jade,x,.379,z,.191,.344,.185,.01);
      box(bronze,x,.537,z,.201,.057,.204,.006);
    }
    beam(iron,[x,.593,-1.609],[x,2.355,-.37],.096,.086);
    beam(iron,[x,.593,-.37],[x,2.355,-1.612],.096,.086);
    box(iron,x,.091,2.649,.199,.182,.237,.011);
    beam(iron,[x,.111,2.682],[x,2.389,-.29],.121,.194,.012);
    beam(jade,[x,.184,2.665],[x,2.424,-.29],.145,.062);
    for(const j of [0,4,8,12]) {
      const z=2.625-j*run,y=(j+1)*rise;
      box(iron,x,y+.371,z,.075,1.109,.075,.009);
      rod(bronze,[x-.083,y-.094,z],[x+.083,y-.094,z],.03,8);
      box(ochre,x,y+.81,z,.084,.061,.081);
    }
    beam(iron,[x,rise+.419,2.625],[x,landing+.419,-.375],.042,.042);
    beam(lightOak,[x,rise+.911,2.689],[x,landing+.911,-.375],.086,.078,.013);
    box(iron,x,landing+.438,-1.642,.089,.919,.089,.011);
    if(s===1) {
      box(iron,x,landing+.414,-.991,.046,.049,1.27);
      box(lightOak,x,landing+.909,-.991,.091,.082,1.355,.013);
    }
  }
  box(iron,sx,landing+.414,-1.643,1.075,.048,.055);
  box(lightOak,sx,landing+.906,-1.643,1.16,.081,.098,.012);
  // Attached train-order spectacle. Mechanical linkage descends to the frame.
  const mx=-2.444,mz=1.968,my=4.511;
  box(iron,mx,2.363,1.701,.209,.212,.796,.013);
  beam(iron,[mx,2.366,mz],[-1.848,2.337,1.446],.113,.109);
  beam(iron,[mx,2.321,mz],[-2.052,1.765,1.446],.136,.128);
  rod(cream,[mx,2.279,mz],[mx,5.435,mz],.093,12,.067);
  for(const y of [2.409,3.184,4.49,5.015,5.334]) rod(deep,[mx,y-.036,mz],[mx,y+.036,mz],.112,12);
  rod(gold,[mx,5.41,mz],[mx,5.475,mz],.094,12);
  add(bronze,new THREE.SphereGeometry(.098,12,8),mx,5.526,mz);
  box(deep,mx-.656,my,mz+.142,1.501,.331,.081,.019);
  for(const f of [-1,1]) {
    box(red,mx-.658,my,mz+.142+.049*f,1.479,.294,.038,.012);
    box(cream,mx-1.091,my,mz+.142+.068*f,.189,.295,.013);
  }
  const disk=(m,x,y,z,r,d)=>rod(m,[x,y,z-d*.5],[x,y,z+d*.5],r,24);
  disk(iron,mx,my,mz+.162,.201,.192);
  disk(gold,mx,my,mz+.276,.093,.047);
  disk(deep,mx,my,mz+.312,.043,.036);
  panel(deep,[[mx,my-.142],[mx+.209,my-.339],[mx+.432,my-.322],[mx+.447,my+.136],[mx+.19,my+.208],[mx,my+.09]],mz+.156,.113,.014);
  for(const [dx,dy,c] of [[.326,.068,red],[.291,-.211,jade]]) {
    disk(deep,mx+dx,my+dy,mz+.158,.177,.144);
    disk(gold,mx+dx,my+dy,mz+.226,.133,.041);
    disk(c,mx+dx,my+dy,mz+.253,.108,.031);
  }
  rod(slate,[mx+.228,my-.246,mz+.087],[mx+.137,2.452,mz+.03],.018,8);
  box(iron,mx+.151,2.48,mz+.023,.241,.101,.14,.01);
  // Centre the ground pivot under the complete silhouette including fittings.
  for(const gs of parts.values()) for(const g of gs) g.translate(.11925,0,-.29475);
  return finish();
}
