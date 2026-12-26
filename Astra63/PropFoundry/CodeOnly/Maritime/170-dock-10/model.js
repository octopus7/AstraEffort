import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[1.115,.916,1];

// Open, clinker-built ferry. +Z is the narrow landing end.
export function createProp(){
  const G=new THREE.Group(),byPaint=new Map(),PI=Math.PI;
  const V=(...p)=>new THREE.Vector3(...p), up=V(0,1,0);
  const finish=(name,color,roughness=.58,metalness=.01)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,side:THREE.DoubleSide});
  const boards=[finish('Pine strake, honey',0xc68b4e),finish('Pine strake, straw',0xd19c5f),
    finish('Pine strake, golden',0xcb9156),finish('Pine strake, amber',0xbc7a42)];
  const sides=[finish('Sea-green hull paint',0x17575b,.43),finish('Weathered sea-green paint',0x246766,.48),
    finish('Fresh green sheer strake',0x14494d,.41)];
  const bottom=finish('Brick red antifouling',0x944635),lead=finish('Charcoal tar',0x2e383a),
    line=finish('Cream boot stripe',0xffe8af),bright=finish('Enamel blade red',0xb83f29,.42),
    lap=finish('Pitch in plank lap',0x543222),frame=finish('Bent oak framing',0x975128),
    oak=finish('Rubbed oil on oak',0xaf622f,.42),rim=finish('Worn gunwale edges',0xeaa551),
    ash=finish('Polished ash',0xecba72,.43),gr=finish('Dark summer grain',0x9b5f30),
    leather=finish('Oar leathers',0x683d2a), brass=finish('Cast bronze fittings',0xd09548,.32,.62),
    iron=finish('Black iron hardware',0x354548,.4,.53),hemp=finish('Honey hemp painter',0xdfb871,.82),
    old=finish('Weathered rope',0xba8c52,.77), light=finish('Scraped marine paint',0x58918b),
    knot=finish('Knots and dark grain',0x734426);
  const put=(m,g,p,q)=>{
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!byPaint.has(m))byPaint.set(m,[]);
    byPaint.get(m).push(g);
  };
  function box(m,p,d,r=0,q){put(m,r?new RoundedBoxGeometry(...d,1,r):new THREE.BoxGeometry(...d),p,q);}
  function rod(m,a,b,r,rb=r,n=10){
    const A=V(...a),B=V(...b),delta=B.clone().sub(A);
    put(m,new THREE.CylinderGeometry(rb,r,delta.length(),n),A.lerp(B,.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(up,delta.normalize()));
  }
  function beam(m,a,b,w,d){
    const A=V(...a),B=V(...b),delta=B.clone().sub(A);
    box(m,A.lerp(B,.5).toArray(),[w,delta.length(),d],0,new THREE.Quaternion().setFromUnitVectors(up,delta.normalize()));
  }
  function rope(m,points,r,n=18,k=6){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    put(m,new THREE.TubeGeometry(curve,n,r,k,false));
  }
  function strip(m,A,B){
    const arr=[];
    for(let i=1;i<A.length;i++)arr.push(...A[i-1],...A[i],...B[i-1],...B[i-1],...A[i],...B[i]);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));g.computeVertexNormals();put(m,g);
  }
  // Square stern, rising apron and raked bow. u runs from garboard to sheer.
  const width=t=>1.068*(1-.372*t*t-(t>0?.514:.209)*t**4);
  const x=(t,u)=>width(t)*(.574+.426*Math.sin(u*1.55));
  const y=(t,u)=>.075+.766*u+(.222*t*t+.123*t**6)*(.75+.25*u);
  const z=(t,u)=>t*(2.912+.445*u);
  const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>THREE.MathUtils.lerp(a,b,i/n));
  const side=(s,t,u,dx=0,dy=0)=>[s*(x(t,u)+dx),y(t,u)+dy,z(t,u)];
  const course=(s,u,dx=0,dy=0,a=-1,b=1,n=32)=>range(a,b,n).map(t=>side(s,t,u,dx,dy));
  const coats=[bottom,bottom,sides[0],sides[1],sides[0],line,sides[2]];
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const a=j/7,b=(j+1)/7;
      const outerLow=course(s,a,.034),outerTop=course(s,b,.012),inside=course(s,a,-.039);
      strip(coats[j],outerLow,outerTop);
      strip(j<2?lead:j===5?oak:sides[2],course(s,a,-.013,-.007),outerLow);
      strip(boards[(j+1)%4],inside,course(s,b,-.039));
      strip(lap,inside,course(s,a+.009,-.042));
      if(j===5)strip(bright,course(s,b-.03,.018),course(s,b-.015,.016));
    }
    // Continuous molded cap rail, dark seam below the bright rubbing strip.
    const cap=[[.966,-.073],[1.036,-.073],[1.063,-.054],[1.063,.067],
      [1.04,.086],[.989,.086],[.967,.059],[.967,-.073]];
    for(let i=1;i<cap.length;i++)strip([null,frame,rim,oak,rim,oak,frame,lap][i],
      course(s,...cap[i-1]),course(s,...cap[i]));
    strip(lead,course(s,.918,.032),course(s,.954,.027));
    strip(ash,course(s,.945,.033),course(s,.961,.029));
    strip(frame,course(s,.53,-.048),course(s,.597,-.047));
    for(let j=0;j<15;j++){
      // Weathered scars in the old sea-green lapstrake paint.
      const a=-.923+(j*.293+1.42*s+3)%1.74,b=a+.038+(j*11%7)*.009;
      const row=2+j%3,u=(row+.22+(j*.387)% .53)/7;
      const path=k=>range(a,b,5).map((t,i)=>{
        const h=u+.004*Math.cos(i*2.46+j)+k*(.00028+.00572*Math.sin(i*PI/5));
        return side(s,t,h,.037-.022*(h*7-row));
      });
      strip(j%3?light:rim,path(-1),path(1));
    }
  }
  strip(frame,course(-1,0),course(1,0));
  strip(lap,course(-1,0,0,.051),course(1,0,0,.051));
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const a=j/7,b=(j+1)/7;
      const point=(u,off)=>[[-x(s,u)-.032,y(s,u),z(s,u)+s*off],[x(s,u)+.032,y(s,u),z(s,u)+s*off]];
      strip(coats[j],point(a,.035),point(b,.022));
      strip(boards[j%4],point(a,-.036),point(b,-.036));
      strip(frame,point(a,-.036),point(a,.035));
    }
    box(oak,[0,y(s,1)+.013,s*3.371],[width(s)*2+.158,.085,.161],.019);
    for(const k of [-1,1]){
      const edge=u=>[k*(x(s,u)+.006),y(s,u),z(s,u)+.017*s];
      for(let j=0;j<4;j++)beam(frame,edge(j/4),edge((j+1)/4),.093,.115);
      box(brass,[k*(width(s)-.014),y(s,1)+.058,s*3.374],[.087,.02,.159],.008);
    }
    const tip=(u,off)=>[0,y(s,u),z(s,u)+s*off];
    beam(lap,tip(0,.05),tip(1.136,.05),.142,.134);
    beam(brass,tip(.038,.124),tip(1.102,.124),.071,.028);
    box(brass,tip(1.126,.046),[.151,.059,.167],.014);
    for(let i=0;i<5;i++)rod(iron,tip(.106+i*.217,.12),tip(.106+i*.217,.15),.015,.015,7);
  }
  // Keel shoe and individual bent frames. Fastenings follow the frame stations.
  for(const s of [-1,1]){
    const a=range(-1,1,32).map(t=>[s*.058,y(t,0),z(t,0)]);
    const b=a.map(([u,v,w])=>[u,v-.075,w]);
    strip(lead,a,b);if(s>0)strip(lead,b,b.map(([u,v,w])=>[-u,v,w]));
  }
  for(let j=-7;j<=7;j++){
    const t=j*.125;
    box(frame,[0,y(t,0)+.068,z(t,0)],[2*x(t,0)-.046,.061,.079]);
    for(const s of [-1,1]){
      for(let k=0;k<5;k++){
        const p=u=>side(s,t,u,-.069);
        beam(k===4?oak:frame,p(k*.194),p((k+1)*.194),.064,.073);
      }
      for(const k of [2,4,6]){
        const u=(k+.553)/7;
        rod(k===6?brass:iron,side(s,t,u,.013),side(s,t,u,.036),.019,.015,7);
      }
    }
  }
  // Late summer grain and pin knots on the horizontal woodwork.
  function vein(p,width,length,salt,alongX=false,shade=gr){
    const A=[],B=[];
    for(let i=0;i<=6;i++){
      const a=(i/6-.5)*length,delta=.006*Math.sin(i*1.42+salt),b=width*(.15+.85*Math.sin(PI*i/6));
      const point=t=>[p[0]+(alongX?a:t+delta),p[1],p[2]+(alongX?t+delta:a)];
      A.push(point(-b));B.push(point(b));
    }
    strip(shade,A,B);
  }
  for(let k=-4;k<=4;k++){
    const u=k*.132,l=4.18-.11*k*k;
    box(boards[(k+5)%4],[u,.259,0],[.127,.061,l],.011);
    for(let j=-2;j<=2;j++)vein([u+.033*Math.sin(k*4+j*2),.2899,j*.167*l+k*.018],.004,.39+.104*Math.sin(k+j),k+2*j);
    for(const h of [-1,1])rod(iron,[u,.284,h*(l/2-.097)],[u,.294,h*(l/2-.097)],.011,.011,6);
  }
  for(const [i,zz] of [-1.765,-.231,1.342].entries()){
    const w=x(zz/3.23,.689)-.056;
    for(const s of [-1,1]){
      box(frame,[s*(w-.101),.543,zz],[.146,.098,.472],.022);
      beam(frame,[s*(w-.14),.578,zz],[s*(w-.339),.278,zz],.078,.105);
      box(boards[(i+1+(s>0?1:0))%4],[0,.631,zz+s*.107],[2*w,.083,.208],.017);
      for(let j=0;j<4;j++){
        const dx=(j-1.5)*w*.407,zp=zz+s*.105+.056*Math.cos(4.277*j+i*36+s);
        vein([dx,.6729,zp],j===1?.008:.004,.304,j-i,true);
        if(j===1)vein([dx+.032,.6732,zp],.004,.079,j-i,true,knot);
      }
      for(const k of [-1,1])rod(brass,[k*(w-.095),.667,zz+s*.109],[k*(w-.095),.676,zz+s*.109],.02);
    }
  }
  // Raised landing boards with a painter made fast around the bow bitt.
  for(const s of [-1,1]){
    const count=s===1?6:5;
    for(let i=0;i<count;i++){
      const az=3.144-i*.159,bz=az-.078;
      const w=x(az/3.23,.714)-.031;
      const end=(a,b)=>{
        const u=.714+.176*Math.min(1,(3.221-a)*1.26), h=x(a/z(1,u),u)-.027;
        return [[-h,b,s*a],[h,b,s*a]];
      };
      strip(boards[i%4],end(bz,.951),end(az+.078,.951));
      strip(frame,end(bz,.951),end(bz,.886));
      strip(frame,end(bz,.886),end(az+.078,.886));
      vein([0,.9513,s*az],.005,w*1.59,i,true);
    }
    const lockerZ=s*(3.144-(count-1)*.159-.078);
    for(let k=0;k<5;k++){
      const edge=u=>{
        const t=lockerZ/z(1,u),w=x(t,u)-.033;
        return [[-w,y(t,u),lockerZ],[w,y(t,u),lockerZ]];
      };
      strip(boards[(k+2)%4],edge(.046+k*.177),edge(.223+k*.177));
      strip(lap,edge(.218+k*.177).map(([x,y,z])=>[x,y,z-s*.002]),edge(.225+k*.177).map(([x,y,z])=>[x,y,z-s*.002]));
    }
    box(frame,[0,.901,lockerZ],[2*width(lockerZ/3.32)-.084,.081,.061],.011);
    box(iron,[0,.847,lockerZ-s*.043],[.087,.173,.03],.01);
    rod(brass,[0,.82,lockerZ-s*.049],[0,.82,lockerZ-s*.082],.026);
    box(lap,[0,.97,s*2.995],[.137,.413,.142],.023);
    box(brass,[0,1.192,s*2.995],[.18,.049,.187],.016);
    rod(iron,[-.173,1.09,s*2.995],[.173,1.09,s*2.995],.031);
  }
  const coil=range(0,PI*8,48).map(a=>{
    const r=.091+.00532*a;
    return [r*Math.cos(a),.971+.0014*Math.cos(1.5*a),2.52+r*.88*Math.sin(a)];
  });
  rope(hemp,coil,.0165,109);
  rope(hemp,[coil.at(-1),[.27,.98,2.693],[.12,.99,2.948],[.073,1.01,3.093],
    [-.083,1.027,3.07],[-.084,1.021,2.912],[.091,1.048,2.92],[.11,1.055,3.071]],.017,30);

  // Bronze thole sockets, with removable iron forks.
  for(const s of [-1,1]){
    const xx=s*width(-.226),zz=-.755,h=y(-.226,1)+.041;
    box(brass,[xx,h,zz],[.162,.032,.253],.013);
    rod(iron,[xx,h,zz],[xx,h+.152,zz],.032);
    rod(brass,[xx,h+.018,zz],[xx,h+.088,zz],.048);
    rope(iron,range(-1.97,1.97,12).map(t=>[xx,h+.203-.089*Math.cos(t),zz+.089*Math.sin(t)]),.023,15);
  }
  // Two removable sweeps. Broad, hollow-faced blades carry the ferry's red tips.
  function sweep(dx,dz,angle){
    const p=(x,h,z)=>[dx+x*Math.cos(angle)+z*Math.sin(angle),.724+h,dz+z*Math.cos(angle)-x*Math.sin(angle)];
    const shaft=(m,a,b,r,q=r)=>rod(m,p(0,0,a),p(0,0,b),r,q,14);
    shaft(ash,-1.69,1.264,.036,.049);
    shaft(oak,-1.838,-1.59,.034,.033);
    shaft(brass,-1.641,-1.582,.042);
    shaft(leather,-.753,-.357,.052);
    for(const a of [-.759,-.392])shaft(brass,a,a+.04,.055);
    shaft(ash,.963,1.399,.046,.018);
    const sec=[[1.094,.046,.046],[1.257,.09,.04],[1.391,.131,.031],[1.82,.141,.026],
      [1.885,.138,.025],[1.97,.137,.022],[2.047,.127,.017],[2.064,.104,.014]];
    const shape=([l,w,r])=>[[w,.012],[0,r],[-w,.012],[-w,-.012],[0,-r],[w,-.012],[w,.012]].map(([x,y])=>p(x,y,l));
    for(let k=1;k<sec.length;k++)strip(k<4?boards[1]:k===4?line:bright,shape(sec[k-1]),shape(sec[k]));
    const end=shape(sec.at(-1));
    strip(bright,end.slice(0,3),end.slice(3,6).reverse());
    strip(ash,[p(-.021,.036,1.36),p(-.007,.0269,1.791)],[p(.021,.036,1.36),p(.007,.0269,1.791)]);
  }
  sweep(.044,-.09,-.204);sweep(-.281,-.176,-.204);
  // Two long woven side pads keep the painted strakes off the landing.
  for(const t of [-.477,.412]){
    const h=y(t,1),xx=width(t),zz=z(t,1);
    const C=[xx+.119,h-.251,zz],p=(dy,k=0)=>[C[0]+.16*dy,C[1]+dy,C[2]+k];
    rope(old,[[xx-.081,h-.127,zz],[xx-.088,h+.063,zz],[xx+.087,h+.068,zz],p(.14)],.019,13);
    rod(old,p(-.156),p(.159),.084,.083,12);
    for(let i=-4;i<=4;i++){
      const g=new THREE.TorusGeometry(.074-.0018*i*i,.027,5,12);
      g.rotateX(PI/2);g.rotateZ(-.16);put(i===3||i===-3?leather:hemp,g,p(i*.041));
    }
    rod(old,p(-.181),p(-.133),.033,.064);
  }
  for(const [m,shapes] of byPaint){
    const part=new THREE.Mesh(mergeGeometries(shapes),m);part.name=m.name;G.add(part);
  }
  return G;
}
