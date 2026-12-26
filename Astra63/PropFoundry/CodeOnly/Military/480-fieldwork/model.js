import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 봉화대. Stone tower centred at the ground origin, with an approach ladder on
// the near face. Leave 2.6 m clear along +Z. The beacon is shown alight.
export const view=[.45,.30,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='봉화대';
  let state=8491;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Y=V(0,1);
  const C=(hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
  const tau=Math.PI*2;
  const rad=(a,r=1,h=0)=>V(Math.sin(a)*r,h,Math.cos(a)*r);
  const local=(a,x,h,z)=>rad(a,z,h).add(rad(a+Math.PI/2,x));
  const metal='#363a41',iron='#535057',bronze='#b2763c',coals='#fb6e16';
  const slate=['#777777','#817f7a','#747478','#746f6d','#76787b','#89857a','#7f7c76'];
  const trim=['#958d80','#9e9380','#8e8b82','#968979','#948676'];
  const timber=['#9b542a','#7c4125','#93532d','#8c4d29'];
  const buffers=Array.from({length:6},()=>({pos:[],uv:[],rgb:[],nor:[]}));
  function tri(m,a,b,c,x,y=x,z=x,na,nb,nc){
    const n=b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq()<1e-15)return;
    n.normalize();
    const buf=buffers[m],up=Math.abs(n.y)>.577;
    for(const [p,t,k] of [[a,x,na],[b,y,nb],[c,z,nc]]){
      buf.pos.push(...p.toArray());buf.rgb.push(...t.toArray());
      buf.nor.push(...(k||n).toArray());
      buf.uv.push(!up&&Math.abs(n.x)>.707?p.z:p.x,up?p.z:p.y);
    }
  }
  function append(m,g,p,t,q){
    if(g.index)g=g.toNonIndexed();
    if(q)g.applyQuaternion(q);
    g.translate(...p.toArray());
    const b=buffers[m];
    b.pos.push(...g.attributes.position.array);
    b.nor.push(...g.attributes.normal.array);
    b.uv.push(...g.attributes.uv.array);
    for(let i=0;i<g.attributes.position.count;i++)b.rgb.push(t.r,t.g,t.b);
  }
  const orientation=(a=0,pitch=0,roll=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,a,roll,'YXZ'));
  const align=d=>new THREE.Quaternion().setFromUnitVectors(Y,d.clone().normalize());
  function box(m,p,size,t,r=.018,q){
    append(m,r ? new RoundedBoxGeometry(...size,1,r) : new THREE.BoxGeometry(...size),p,C(t),q);
  }
  function cyl(m,a,b,ra,rb,c,n=9){
    const d=b.clone().sub(a);
    append(m,new THREE.CylinderGeometry(rb,ra,d.length(),n),a.clone().lerp(b,.5),C(c),align(d));
  }
  function stud(a,r,h,d=.046){
    cyl(2,rad(a,r,h),rad(a,r+.039,h),d,d*.72,bronze,8);
  }
  // Rings run clockwise seen from above on the XZ plane. The battens, basket
  // hoops and dressed masonry all use closed bevel profiles.
  function bridge(m,row,next,s,t){
    for(let i=0;i<row.length;i++){
      const j=(i+1)%row.length;
      tri(m,row[i],next[i],row[j],s[i],t[i],s[j]);
      tri(m,next[i],next[j],row[j],t[i],t[j],s[j]);
    }
  }
  function cap(m,pts,tones,top){
    const mid=pts.reduce((s,p)=>s.add(p),V()).divideScalar(pts.length);
    for(let i=0;i<pts.length;i++){
      const j=(i+1)%pts.length;
      if(top)tri(m,mid,pts[j],pts[i],tones[i],tones[j],tones[i]);
      else tri(m,mid,pts[i],pts[j],tones[i],tones[i],tones[j]);
    }
  }
  function courseBlock(a,b,y,h,r,s,inner,tint,bevel=.032){
    const wobble=.017*(rand()-.5);
    const corner=[rand(),rand(),rand(),rand()].map(v=>bevel*(.5+v*1.54));
    const colors=Array.from({length:10},()=>.89+.19*rand());
    let prior,shade;
    for(const [fraction,inset,light] of [[0,.88,.55],[bevel/h,0,.78],[1-bevel/h,0,.92],[1,1,1.14]]){
      const l=a+(inset*bevel+.006)/r,k=b-(inset*bevel+.006)/r;
      const rad0=inner+inset*bevel,rad1=r+(s-r)*fraction-inset*bevel;
      const q=corner.map(d=>d/r);
      const path=[[l+q[0],rad0],[(l+k)/2,rad0],[k-q[1],rad0],[k,rad0+corner[1]],
        [k,rad1-corner[2]],[k-q[2],rad1],[(l+k)/2,rad1+wobble],[l+q[3],rad1],[l,rad1-corner[3]],[l,rad0+corner[0]]];
      const row=path.map(([theta,d],i)=>rad(theta,d,y+h*fraction+(fraction>.5?wobble*Math.cos(i):0)));
      const tones=colors.map((k,i)=>C(tint,light*k*(i<3?.78:1)));
      if(!prior)cap(0,row,tones,false);
      else bridge(0,prior,row,shade,tones);
      if(fraction===1)cap(0,row,tones,true);
      prior=row;shade=tones;
    }
  }
  const theta=.715;
  function course(count,y,h,r,s,inside,palette,phase=0,b=.036){
    for(let i=0;i<count;i++){
      const a=phase+i*tau/count;
      courseBlock(a,a+tau/count,y,h,r+rand()*.026,s+rand()*.017,inside,pick(palette),b);
    }
  }
  // Air passages interrupt the running bond at the four cardinal bays.
  cyl(0,V(0,.054),V(0,2.449),1.483,1.267,'#46413f',40);
  course(17,0,.31,1.878,1.868,1.31,slate,.053,.044);
  course(15,.308,.346,1.79,1.747,1.28,slate);
  for(let n=0;n<3;n++){
    const y=.653+.339*n,r=1.742-.043*n;
    for(let i=0;i<4;i++){
      const a=theta+i*tau/4+.218,b=a+tau/4-.436;
      const cuts=n%2?[0,.25,.67,1]:[0,.494,1];
      for(let k=1;k<cuts.length;k++){
        courseBlock(a+(b-a)*cuts[k-1],a+(b-a)*cuts[k],y,.338,r+rand()*.019,r-.043,1.267,pick(slate));
      }
    }
  }
  course(14,1.67,.347,1.616,1.569,1.23,slate,.05);
  course(14,2.016,.34,1.567,1.517,1.21,slate,.269);
  course(16,2.33,.137,1.603,1.655,1.17,['#665f57','#645e59'],.046,.021);
  course(16,2.459,.239,1.71,1.7,.991,trim,.245,.031);
  cyl(0,V(0,2.371),V(0,2.67),1.255,1.284,'#635248',32);
  // Arched vents. Ash collects in the sill, and the bars are lit from within.
  for(let j=0;j<4;j++){
    const a=theta+j*tau/4;
    const point=(x,y,z)=>local(a,x,y,z);
    box(0,point(0,.684,1.641),[.979,.147,.451],pick(trim),.025,orientation(a));
    box(0,point(0,1.148,1.441),[.762,.86,.16],'#302728',0,orientation(a));
    for(const s of [-1,1])for(let k=0;k<2;k++){
      box(0,point(s*.35,.894+k*.274,1.593-k*.03),[.17,.274,.365],pick(trim),.021,orientation(a,-.10));
    }
    const center=1.303;
    for(let k=0;k<7;k++){
      const angle=(k+.5)*Math.PI/7;
      const x=.35*Math.cos(angle),y=.35*Math.sin(angle);
      const key=k===3;
      box(0,point(x,center+y,key?1.578:1.549),[.181,key?.254:.208,key?.418:.378],key?'#b3a089':pick(trim),.021,orientation(a,0,angle-Math.PI/2));
    }
    for(let i=-2;i<=2;i++){
      const x=.101*i,e=Math.sqrt(.253*.253-x*x);
      cyl(1,point(x,.73,1.677),point(x,center+e+.017,1.59),.022,.02,metal,7);
    }
    for(let k=0;k<2;k++)box(1,point(0,.895+.338*k,1.683-.036*k),[.58,.04,.047],iron,0,orientation(a));
    for(let k=0;k<6;k++){
      const x=-.232+k*.09;
      box(3,point(x,.771,1.601),[.092,.053+.072*rand(),.084],k%3===0?'#c04613':'#82321c',0,orientation(a,0,rand()-.5));
    }
  }
  // A ladder with scarfed rails, iron shoes and pinned rungs.
  const la=-.134,pitch=-.264;
  const climb=(x,y,d=0)=>local(la,x,y,2.459+Math.tan(pitch)*y+d);
  for(const s of [-1,1]){
    const x=s*.369;
    box(3,climb(x,1.574),[.127,3.218,.135],pick(timber),.019,orientation(la,pitch));
    for(const y of [.144,1.513,2.842]){
      box(1,climb(x,y),[.149,.121,.151],iron,.012,orientation(la,pitch));
      cyl(2,climb(x,y,.07),climb(x,y,.105),.026,.022,bronze,7);
    }
    box(1,climb(x,2.58,-.19),[.107,.114,.337],metal,.012,orientation(la));
  }
  for(let j=0;j<9;j++){
    const y=.25+j*.29;
    box(3,climb(0,y,.061),[.934,.102,.119],j%2?'#bb773f':'#c88649',.019,orientation(la,pitch,.012*(rand()-.5)));
    for(const x of [-.368,.368])cyl(1,climb(x,y,.112),climb(x,y,.142),.025,.021,metal,7);
  }
  // Fire basket. A shallow spun pan carries the grate and timber, held by
  // wrought straps that splay out to the riveted rolled edge.
  function hoop(m,profile,tint,count=36){
    const rings=profile.map(([r,h,f=1])=>Array.from({length:count},(_,j)=>rad(-tau*j/count,r,h)));
    const cs=profile.map(([r,h,f=1])=>Array(count).fill(C(tint,f)));
    for(let i=0;i<rings.length;i++){
      const j=(i+1)%rings.length;
      bridge(m,rings[i],rings[j],cs[i],cs[j]);
    }
  }
  function collar(r,h,thick,height,tone,m=1){
    const d=.017,s=height/2;
    hoop(m,[[r-thick,h-s,.51],[r-d,h-s,.64],[r,h-s+d,.86],[r,h+s-d,1.15],[r-d,h+s,1.36],[r-thick,h+s,.8]],tone);
  }
  hoop(1,[[.731,2.686,.42],[.834,2.725,.63],[.933,2.892,.84],[.973,3.041,1],[.854,3.038,.7],[.727,2.784,.62]],metal);
  cyl(1,V(0,2.771),V(0,2.963),.739,.896,'#322c2c',28);
  collar(.908,2.786,.126,.103,iron);
  collar(1.034,3.01,.126,.138,metal);
  collar(1.303,3.773,.1,.169,metal);
  collar(1.337,3.86,.121,.055,bronze,2);
  for(let i=0;i<14;i++){
    const a=tau*i/14+.21;
    const len=Math.hypot(.33,.967);
    box(1,rad(a,1.11,3.386),[i%2?.094:.138,len,.102],iron,.02,orientation(a,.328));
    for(const [r,h] of [[1.035,3.013],[1.304,3.777]])stud(a,r,h);
    if(!(i%2)){
      box(1,rad(a,.999,2.815),[.113,.41,.111],metal,0,orientation(a,-.694));
      box(1,rad(a,1.126,2.729),[.224,.074,.277],iron,0,orientation(a));
    }
  }
  // Charred firewood, glowing checks in the bark, and ash rings on the ends.
  function log(a,b,r){
    const d=b.clone().sub(a).normalize();
    const u=d.clone().cross(Y).normalize(),v=d.clone().cross(u).normalize();
    const ring=(p,h,axis)=>p.clone().addScaledVector(u,h*Math.cos(axis)).addScaledVector(v,h*Math.sin(axis));
    const steps=[0,.27,.74,1];
    let prev,cp;
    const dark=pick(['#3b2626','#51332a','#422829','#512d23']);
    const angles=Array.from({length:9},(_,j)=>-j*tau/9);
    for(const t of steps){
      const p=a.clone().lerp(b,t);
      const row=angles.map(f=>ring(p,r*(.84+.17*rand()),f));
      const c=angles.map((_,j)=>C(j%4?dark:'#703220',.74+.4*rand()));
      if(prev)bridge(3,prev,row,cp,c);
      prev=row;cp=c;
    }
    for(const end of [a,b]){
      const dir=end===a?-1:1;
      const point=t=>end.clone().addScaledVector(d,t*dir);
      cyl(3,point(-.027),point(.001),r*.82,r*.83,'#4b312a',9);
      cyl(3,point(0),point(.008),r*.68,r*.621,'#a5582d',9);
      cyl(3,point(.007),point(.009),r*.41,r*.368,'#693222',9);
    }
    for(let i=0;i<3;i++){
      const f=rand()*tau,k=.15+.352*rand();
      const p=ring(a.clone().lerp(b,k),r*.922,f);
      const q=ring(a.clone().lerp(b,k+.41),r*.91,f+.17);
      cyl(4,p,q,.014,.005,'#d0460f',4);
    }
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6+.41;
    log(rad(a,.689,2.964),rad(a+.26,.862,3.767+.412*rand()),.151+rand()*.075);
    log(rad(a+.73,.825,3.021),rad(a+1.86,.797,3.531+rand()*.37),.169);
  }
  // Ribbons of fire modelled as curved volumes. Saturated cooler edges wrap a
  // luminous ochre core. No scene lights or camera-facing cards are needed.
  function flame(x,z,h,r,lean,phase,heat){
    const rows=10,n=10;
    const levels=[[0,.54],[.093,.93],[.234,1],[.37,.83],[.492,.69],[.628,.577],[.75,.41],[.854,.214],[.94,.115],[1,.008]];
    const colors=heat?['#ff8211','#ffa41b','#ffcb44','#fff38c']:['#d52508','#e73c08','#ff7210','#ffbb20'];
    const rings=levels.map(([t,w],k)=>{
      const curl=Math.sin(t*6.91+phase)-Math.sin(phase);
      const p=V(x*(1-.35*t)+lean*t*t+curl*.41*r,3.167+t*h,z*(1-.35*t)+.178*r*Math.cos(8*t+phase));
      const ring=[],normals=[],tints=[];
      for(let j=0;j<n;j++){
        const f=tau*j/n+t*.64;
        const normal=rad(f);
        const size=w*r*(1+.112*Math.sin(f*3+phase));
        const q=p.clone().addScaledVector(normal,size);
        const shade=THREE.MathUtils.clamp((1-t)*3.28+.55*Math.sin(f+phase)-.12,0,2.999);
        const idx=Math.floor(shade);
        const c=C(colors[idx]).lerp(C(colors[idx+1]),shade-idx);
        q.y+=Math.sin(2*f+phase)*size*.23;
        ring.push(q);
        normals.push(normal.addScaledVector(Y,t*.17).normalize());
        tints.push(c);
      }
      return {ring,normals,tints};
    });
    const m=heat?5:4;
    for(let k=1;k<rows;k++){
      const down=rings[k-1],up=rings[k];
      for(let j=0;j<n;j++){
        const q=(j+1)%n;
        tri(m,down.ring[j],down.ring[q],up.ring[j],down.tints[j],down.tints[q],up.tints[j],down.normals[j],down.normals[q],up.normals[j]);
        tri(m,up.ring[j],down.ring[q],up.ring[q],up.tints[j],down.tints[q],up.tints[q],up.normals[j],down.normals[q],up.normals[q]);
      }
    }
    cap(m,rings[0].ring.slice().reverse(),rings[0].tints.slice().reverse(),false);
    cap(m,rings[9].ring.slice().reverse(),rings[9].tints.slice().reverse(),true);
  }
  flame(-.089,-.089,3.29,.746,.514,1.1,false);
  flame(-.684,-.03,2.36,.348,-.271,4.7,false);
  flame(.399,-.407,2.703,.398,.59,4.2,false);
  flame(.718,.245,1.894,.307,.446,1.37,false);
  flame(.128,.408,2.53,.491,.113,3.52,true);
  flame(-.552,.519,1.695,.351,-.209,1.77,true);
  flame(.475,-.618,2.237,.423,.289,6.28,true);
  flame(.565,.548,1.491,.3,.06,4.93,true);
  flame(-.491,-.542,1.903,.401,.04,2.135,true);
  for(let i=0;i<12;i++){
    const a=rand()*tau;
    const h=4.55+rand()*1.71;
    const p=rad(a,1.15-(h-4.55)*.137,h);
    p.x+=.168*(h-4.55);
    append(4,new THREE.OctahedronGeometry(.037+rand()*.031).scale(.66,1.85,.72),p,C(coals),orientation(a,0,-.36));
  }
  const names=['Sooted granite','Forged iron','Hammered copper','Oak and charred bark','Amber fire and embers','Incandescent core'];
  for(let i=0;i<names.length;i++){
    const g=new THREE.BufferGeometry(),b=buffers[i];
    for(const [key,data,n] of [['position',b.pos,3],['normal',b.nor,3],['color',b.rgb,3],['uv',b.uv,2]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    }
    const material=new THREE.MeshStandardMaterial({
      name:names[i],vertexColors:true,roughness:[.9,.53,.41,.83,1,1][i],
      metalness:i===1?.65:i===2?.54:0, emissive:i===4?'#d52d05':i===5?'#ff740c':'#000000',
      emissiveIntensity:i===4?.69:i===5?.93:0
    });
    const mesh=new THREE.Mesh(g,material); mesh.name=names[i];root.add(mesh);
  }
  return root;
}
