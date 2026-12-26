import * as THREE from 'three';

// 마을 공용 화로 · 1.30 m iron fire bowl, 75 cm rim, four feet at y = 0.
export const view = [.405,.43,1];

const v = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const X=v(1), Y=v(0,1), Z=v(0,0,1);
const TAU = Math.PI*2;
const shade = (hex, amount=1) => new THREE.Color(hex).multiplyScalar(amount);
function axes(up,normal=Z) {
  const y=up.clone().normalize();
  const x=v().crossVectors(y,Math.abs(y.dot(normal))>.997?Y:normal).normalize();
  return [x,y,x.clone().cross(y)];
}
function workshop(name) {
  const layers=[];
  function layer(name,roughness,metalness=0,map=null,extras={}) {
    const material=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true,...extras});
    const g={p:[],uv:[],c:[],idx:[],material};
    layers.push(g);
    return g;
  }
  function put(g,p,c,u=0,t=0){
    g.p.push(...p); g.c.push(c.r,c.g,c.b);g.uv.push(u,t);
    return g.p.length/3-1;
  }
  function face(g,points,outward,c,uv,tones){
    const s=g.p.length/3;
    points.forEach((p,i)=>put(g,p,tones?shade(c,tones[i]):c,...(uv?.[i]||[[0,0],[1,0],[1,1],[0,1]][i])));
    const normal=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0]));
    const positive=normal.dot(outward)>0;
    for(let j=2;j<points.length;j++) {
      if(positive)g.idx.push(s,s+j-1,s+j); else g.idx.push(s,s+j,s+j-1);
    }
  }
  function bridge(g,a,b,n,reverse=false) {
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      if(reverse)g.idx.push(a+j,a+k,b+j,a+k,b+k,b+j);
      else g.idx.push(a+j,b+j,a+k,a+k,b+j,b+k);
    }
  }
  function turn(g,p,up,profile,n=12,cap=true,angle=0) {
    const [x,y,z]=axes(up);
    let prev;
    profile.forEach(([h,r,col,amount=1],i)=>{
      const center=p.clone().addScaledVector(y,h), s=g.p.length/3;
      for(let j=0;j<n;j++){
        const a=TAU*j/n+angle;
        const pt=center.clone().addScaledVector(x,Math.cos(a)*r).addScaledVector(z,Math.sin(a)*r);
        put(g,pt,shade(col,amount),j/n,h);
      }
      if(i)bridge(g,prev,s,n);
      if(cap&&(i===0||i===profile.length-1)){
        const m=put(g,center,shade(col,amount),.5,.5);
        for(let j=0;j<n;j++){
          const k=(j+1)%n;
          if(i===0)g.idx.push(m,s+j,s+k);else g.idx.push(m,s+k,s+j);
        }
      }
      prev=s;
    });
  }
  function finish() {
    const root=new THREE.Group();root.name=name;
    for(const b of layers){
      if(!b.idx.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [key,values,k] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(values,k));
      g.setIndex(b.idx);g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,b.material);
      mesh.name=b.material.name;
      root.add(mesh);
    }
    return root;
  }
  return {layer,put,face,bridge,turn,finish};
}

const radial = a => v(Math.cos(a),0,Math.sin(a));
const at = (a,r,y) => v(r*Math.cos(a),y,r*Math.sin(a));

// A one-dimensional colour ramp so hot and cool regions stay readable
// under different scene lighting. There are no added lights or particles.
function heatRamp(){
  const stops=[0x450e16,0x981614,0xd9260c,0xf64708,0xff6709,0xff8b0b,0xffb21c,0xffd449,0xffeb80,0xfff7b9];
  const data=new Uint8Array(stops.flatMap(c=>[c>>16,(c>>8)&255,c&255,255]));
  const map=new THREE.DataTexture(data,1,stops.length);
  map.colorSpace=THREE.SRGBColorSpace;
  map.minFilter=map.magFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  return map;
}

export function createProp() {
  const {layer,put,face,bridge,turn,finish}=workshop('마을 공용 화로');
  const iron=layer('Charcoal blue cast iron',.56,.63);
  const bronze=layer('Fire-darkened copper alloy',.45,.72);
  const fuel=layer('Split hardwood · ash crust',.9);
  const embers=layer('Banked embers and live vents',.86,0,null,{emissive:0xc92c08,emissiveIntensity:.7});
  const flame=layer('Ember to flame incandescence',1,0,null,{emissive:0xffffff,emissiveIntensity:1.26,emissiveMap:heatRamp()});
  const soot=0x292533, cold=0x3f4453, steel=0x5a6777, lip=0x788694;
  const tarnish=0x6f3e2a, old=0xa05630, rub=0xd28141, brass=0xffbc63;
  function tube(g,points,r,col,n=24,m=9){
    const curve=new THREE.CatmullRomCurve3(points);
    const geo=new THREE.TubeGeometry(curve,n,r,m);
    const start=g.p.length/3;
    for(let j=0;j<geo.attributes.position.count;j++){
      const pos=v().fromBufferAttribute(geo.attributes.position,j);
      put(g,pos,shade(col,.93+.09*Math.cos(TAU*(j%(m+1))/m)),(j%(m+1))/m,Math.floor(j/(m+1))/n);
    }
    for(const index of geo.index.array)g.idx.push(index+start);
    geo.dispose();
  }
  function button(a,r,y,s){
    turn(bronze,at(a,r,y),radial(a),[
      [-.009,s,tarnish],[.004,s,old],[.012,s*.88,rub],[.019,s*.49,brass]
    ],10);
  }
  // A deep ash pan with a turned foot under the belly and two rolled beads.
  turn(iron,v(),Y,[
    [.227,.089,soot],[.242,.125,cold],[.26,.129,steel],[.274,.112,soot],
    [.281,.202,cold],[.297,.262,cold],[.325,.324,steel],[.373,.389,cold],
    [.434,.453,cold],[.485,.493,steel],[.504,.51,lip],[.522,.507,cold],
    [.528,.478,soot],[.521,.455,soot]
  ],48);
  turn(bronze,v(),Y,[[.312,.298,tarnish],[.323,.332,old],[.335,.346,rub],[.343,.346,tarnish]],48,false);
  turn(bronze,v(),Y,[[.461,.472,tarnish],[.468,.49,old],[.478,.494,rub],[.485,.491,old]],48,false);
  turn(embers,v(),Y,[[.508,.435,0x4e0804],[.579,.457,0xf45208],[.635,.477,0xd12803],
    [.687,.51,0x78100a],[.703,.517,0xff6609]],40);

  // Splayed fire bars form real tapered air slots in the upper basket.
  const count=20;
  for(let i=0;i<count;i++){
    const a=(i+.5)*TAU/count;
    let prior;
    const profile=[
      [.494,.505,.146,.74],[.524,.523,.143,1.16],[.548,.533,.116,1],
      [.641,.578,.103,.92],[.669,.592,.113,1],[.698,.608,.136,1.1],[.713,.61,.148,.78]
    ];
    for(const [h,r,w,tone] of profile) {
      const s=iron.p.length/3;
      const coords=[[0,-w+.016],[0,0],[0,w-.016],[-.009,w],[-.051,w],[-.058,w-.015],
        [-.058,0],[-.058,-w+.015],[-.051,-w],[-.009,-w]];
      for(const [dr,da] of coords){
        const c=dr===0?shade(i%4===0?0x655657:0x534d54,tone):shade(dr===-.009?0xac5b3e:0x75362a,tone);
        put(iron,at(a+da,r+dr,h),c,da/.3+.5,h);
      }
      if(prior!==undefined)bridge(iron,prior,s,coords.length);
      prior=s;
    }
    if(i%5!==0)button(a,.555,.595,.022);
  }
  turn(iron,v(),Y,[
    [.69,.583,soot],[.691,.618,cold],[.703,.63,steel],[.714,.627,cold],[.736,.638,cold],
    [.747,.649,steel],[.76,.651,lip],[.772,.635,steel],[.776,.586,0xb57855],[.766,.57,0xdf6b31],
    [.742,.564,0x98432c],[.712,.552,0x65302b],[.68,.532,soot],[.654,.505,soot],[.632,.481,soot]
  ],60,false);
  turn(bronze,v(),Y,[[.71,.624,tarnish],[.714,.637,old],[.723,.642,brass],[.735,.643,rub],[.742,.64,old],[.745,.635,tarnish]],60,false);

  // Four bowed socket legs follow the curve of the ash pan up to the rim.
  for(let i=0;i<4;i++){
    const a=(i*5+.5)*TAU/count;
    const dir=radial(a), tangent=radial(a+Math.PI/2);
    let prev;
    for(const [y,r,w,d,col] of [
      [.055,.551,.064,.051,cold],[.086,.552,.071,.055,steel],[.111,.536,.057,.047,steel],
      [.171,.499,.048,.042,cold],[.261,.472,.05,.04,cold],[.344,.463,.055,.044,steel],
      [.423,.469,.065,.052,cold],[.499,.497,.069,.058,cold],[.553,.529,.064,.057,steel],
      [.596,.555,.059,.049,cold],[.644,.574,.065,.05,steel],[.694,.593,.079,.048,steel],[.702,.597,.075,.044,cold]]){
      const start=iron.p.length/3;
      const center=at(a,r,y);
      for(let k=0;k<12;k++){
        const t=k*TAU/12;
        const curve=x=>Math.sign(x)*Math.abs(x)**.62;
        const p=center.clone().addScaledVector(dir,d*curve(Math.cos(t))).addScaledVector(tangent,w*curve(Math.sin(t)));
        put(iron,p,shade(col,k===1||k===11?1.24:1),k/12,y);
      }
      if(prev!==undefined)bridge(iron,prev,start,12);
      prev=start;
    }
    turn(iron,at(a,.56,0),Y,[[0,.084,cold],[.018,.096,steel],[.047,.093,steel],[.065,.078,cold],[.082,.062,soot]],14);
    turn(bronze,at(a,.552,0),Y,[[.057,.076,tarnish],[.065,.082,old],[.082,.079,rub],[.094,.07,old]],14);
    button(a,.535,.469,.043);
    button(a,.605,.606,.035);
  }
  // Bent loop handles with round bosses and small heat-worn collars.
  for(const side of [-1,1]){
    for(const k of [-1,1]){
      const a=(side===1?0:Math.PI)+k*.278;
      turn(iron,at(a,.615,.737),radial(a),[[-.021,.054,cold],[.012,.061,steel],[.048,.059,cold],[.062,.04,lip]],14);
      turn(bronze,at(a,.663,.737),radial(a),[[-.004,.06,old],[.006,.062,rub],[.014,.054,old]],14);
    }
    const p=(x,y,z)=>v(x*side,y,z);
    tube(iron,[p(.629,.737,-.18),p(.747,.75,-.205),p(.824,.763,-.188),
      p(.861,.765,-.12),p(.861,.765,.12),p(.824,.763,.188),p(.747,.75,.205),p(.629,.737,.18)],.029,steel,28,10);
    turn(bronze,p(.869,.765,0),Z,[[-.112,.032,tarnish],[-.101,.038,rub],[-.087,.038,old],
      [-.08,.034,tarnish],[0,.037,old],[.08,.034,tarnish],[.087,.038,old],[.101,.038,rub],[.112,.032,tarnish]],12);
  }
  // A bed of cool-topped fractured coals, with warm bases and dark crusts.
  for(let i=0;i<56;i++){
    const t=i<32?i*2.39996:i*TAU/24,r=i<32?.465*Math.sqrt((i+.5)/32):.481;
    const center=at(t,r,.722+.022*Math.sin(i*4.7));
    const size=(i<32?.069:.04)+.027*(.5+.5*Math.sin(i*13));
    let prev;
    for(const [h,w,col] of [[-.69,.81,0xf4510d],[-.08,1.13,0x99210c],[.25,.93,0x4c282b],[.72,.68,0x302e35],[.78,.35,i%3===0?0x6d5960:0x42363a]]){
      const s=fuel.p.length/3;
      for(let j=0;j<7;j++){
        const a=t+j*TAU/7;
        const delta=1+.18*Math.sin(i*7+j*14);
        const pt=center.clone().addScaledVector(radial(a),w*size*delta);
        pt.y+=size*(h+.15*Math.cos(a*2+i));
        put(fuel,pt,shade(col,delta),j/7,h*.5+.5);
      }
      if(prev!==undefined)bridge(fuel,prev,s,7);
      prev=s;
    }
    for(let j=1;j<6;j++)fuel.idx.push(prev,prev+j+1,prev+j);
  }
  function billet(a,x,y,z,len,r,tilt){
    const axis=radial(a);axis.y=tilt;axis.normalize();
    const mid=v(x,y,z);
    turn(fuel,mid,axis,[[-len/2,r*.85,0x532729],[-len*.48,r,0x472b29],[-len*.32,r,0x402930],
      [0,r*.94,0x4d2324],[len*.38,r*.97,0x312736],[len*.483,r,0x54302d],[len/2,r*.88,0x8d472c]],11);
    const [u,,w]=axes(axis);
    for(const end of [-1,1]){
      const p=mid.clone().addScaledVector(axis,end*(len/2+.001));
      const normal=axis.clone().multiplyScalar(end);
      turn(fuel,p,normal,[[-.003,r*.83,0x301f24],[.001,r*.73,0x6c3626],[.002,r*.63,0x8d4627],[.003,r*.53,0x55302a],
        [.004,r*.41,0xb5693e],[.005,r*.33,0x643833],[.006,r*.27,0x9e4c29]],11);
      for(const d of [a,a+2.55,a+4.12]){
        const dir=u.clone().multiplyScalar(Math.cos(d)).addScaledVector(w,Math.sin(d));
        const tangent=dir.clone().cross(axis);
        face(fuel,[[.85,-.07],[.14,.2],[.81,.05]].map(([l,k])=>p.clone()
          .addScaledVector(dir,l*r).addScaledVector(tangent,k*r).addScaledVector(normal,.007)),normal,shade(0x25171e));
      }
    }
    for(let k=0;k<11;k++) {
      const t=TAU*(k+.5)/11;
      const n=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w,Math.sin(t));
      const tangent=v().crossVectors(axis,n);
      const pt=(l,d,h)=>mid.clone().addScaledVector(n,r*h).addScaledVector(tangent,d*r).addScaledVector(axis,l*len);
      const sections=[-.46,-.22+.085*Math.sin(k*5),.04*Math.cos(k),.26+.077*Math.cos(k*5),.45];
      for(let j=0;j<4;j++){
        const t0=sections[j]+.004,t1=sections[j+1]-.006;
        const d=.077*Math.sin(k*3.4+j),e=.29+.07*Math.cos(j*5);
        const col=[0x29222a,0x4d3637,0x382931,0x503331,0x2b2730][(k+j*3)%5];
        const h=1.05+.054*Math.cos(k*1.46+j*5);
        for(const s of [-1,1]){
          face(fuel,[pt(t0,d,h),pt(t1,-d,h),pt(t1-.013,s*e,.94),pt(t0+.007,s*.3,.94)],n,
            shade(col,s>0?.86:1.2),null,[.91,1,1.04,1.21]);
        }
        if((k+j)%3===0)face(embers,[pt(t0,.04,h+.005),pt(t0+.041,.09,h+.003),pt(t1,.017,h+.003),
          pt(t0+.031,.017,h+.003)],n,shade(0xf55a0b));
      }
    }
  }
  billet(.28,0,.814,.213,.872,.086,-.105);
  billet(-.22,-.05,.824,-.25,.77,.086,.1);
  billet(1.15,.122,.932,-.025,.812,.076,.086);
  billet(1.87,-.185,.933,-.02,.716,.072,-.095);

  // Openwork tongues are sculpted as asymmetric, twisting lobes. The
  // heat ramp follows the ridges, not just the height of each tongue.
  function tongue(x,z,w,h,lean,phase,heat) {
    let prev;
    const rows=[
      [0,.57,0],[.105,.85,.12],[.225,1,.34],[.365,.86,.31],[.49,.71,.02],
      [.63,.55,-.29],[.735,.44,-.34],[.83,.31,-.11],[.926,.159,.39],[.978,.055,.82],[1,.007,1]
    ];
    for(const [t,width,swirl] of rows) {
      const s=flame.p.length/3;
      const mx=x+w*swirl*.52+lean*t*t;
      const mz=z+w*.44*Math.sin(phase+t*5);
      for(let j=0;j<14;j++){
        const a=j*TAU/14,theta=a+phase+t*.98;
        const mod=.96+.133*Math.cos(a*3)+.072*Math.sin(a*4);
        const pt=v(mx+Math.cos(theta)*width*w*mod,.747+t*h,mz+Math.sin(theta)*width*w*mod*.84);
        const q=.19+heat*.83*(1-t)+.10*Math.sin(a*3+phase)*width+.045*Math.cos(a*2)*width;
        put(flame,pt,shade(0x130902),j/14,Math.min(1,q));
      }
      if(prev!==undefined)bridge(flame,prev,s,14);
      prev=s;
    }
    for(let j=1;j<13;j++)flame.idx.push(prev,prev+j+1,prev+j);
  }
  tongue(-.02,-.102,.216,.838,.043,1.2,1.0);
  tongue(.19,.005,.133,.538,.057,3,.92);
  tongue(-.192,-.035,.154,.635,-.159,.46,.96);
  tongue(.006,.172,.153,.486,-.142,2.85,1.12);
  tongue(.25,.168,.077,.32,.05,.3,.82);
  tongue(-.233,.162,.09,.39,.016,4.4,.93);
  tongue(.121,-.29,.098,.377,.161,3.4,.94);
  return finish();
}
