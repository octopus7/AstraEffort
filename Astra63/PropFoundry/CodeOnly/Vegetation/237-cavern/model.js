import * as THREE from 'three';

// 동굴 바닥 웅덩이 — set flush with the cave floor. The coloured shallows
// and submerged shingle are painted into the surface for opaque rendering.
export const view=[.42,.91,1];
export function createProp(){
  const out=new THREE.Group();
  out.name='동굴 바닥 웅덩이';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=c=>new THREE.Color(c);
  const {sin,cos,exp,PI,hypot}=Math,turn=PI*2;
  const mix=(a,b,t)=>a.clone().lerp(b,Math.max(0,Math.min(t,1)));
  const gain=(c,k)=>c.clone().multiplyScalar(k);
  let seed=2368231;
  const rnd=()=> (seed=(1664525*seed+1013904223)>>>0)/4294967296;
  const rand=(lo,hi)=>lo+(hi-lo)*rnd(), choose=a=>a[Math.floor(rnd()*a.length)];
  function material(name,roughness,metalness=0){
    const m=new THREE.MeshStandardMaterial({roughness,metalness,vertexColors:true});
    m.name=name;
    return m;
  }
  const shoal=material('Damp slate and exposed seams',.55);
  const dark=material('Saturated clay edge',.43);
  const blue=material('Deep teal pool with a jade shelf',.24,.07);
  const foam=material('Silver ripples and waterline glints',.19,.04);
  const layers=new Map();
  function point(p,c){return [p,c]}
  function face(mat,...items){
    if(!layers.has(mat))layers.set(mat,{position:[],color:[],uv:[]});
    const {position,color,uv}=layers.get(mat);
    for(const [v,c] of items){
      position.push(v.x,v.y,v.z); color.push(c.r,c.g,c.b);
      uv.push(v.x+.37*v.y,v.z-.49*v.y);
    }
  }
  function quad(mat,a,b,c,d){
    face(mat,a,b,c);
    face(mat,a,c,d);
  }
  // Polar shoreline. Separate long waves for erosion, fine waves for gravel.
  function shore(t,f=1){
    const s=f*(1+.138*cos(3*t-.74)+.059*sin(5*t+1.38)+.059*cos(6*t-.51)
      +.023*sin(11*t+1.36)+.011*cos(17*t-.7)+.007*sin(25*t));
    return V(1.36*s*cos(t)+.106*s*sin(t),0,-.906*s*sin(t));
  }
  // A low relief ripple profile, dying out well before the water's edge.
  const drop=V(-.29,0,.126);
  const waterLevel=.012;
  function height(x,z){
    let d=hypot(x-drop.x,z-drop.z);
    return waterLevel+.00078*sin(10*x-22*z+.62*sin(4*x))+.00062*cos(8*x+13*z)
      +.0046*sin(65*d+.51)*exp(-5*d);
  }
  const waterPoint=(x,z,lift=0)=>V(x,height(x,z)+lift,z);
  const colors=['#1f4352','#245360','#377479','#59847c','#768675','#6b654e'].map(C);
  function waterColor(p,t,f){
    const q=f+.047*cos(4*t+1)+.023*sin(8*t+f*11)+.011*cos(16*t);
    let c=mix(colors[0],colors[1],q*2);
    c=mix(c,colors[2],(q-.43)*2.7);
    c=mix(c,colors[3],(q-.72)*6);
    c=mix(c,colors[4],(q-.855)*8);
    c=mix(c,colors[5],(q-.953)*9);
    const d=hypot(p.x-drop.x,p.z-drop.z);
    let light=1+.049*cos(p.x*9+p.z*18)+.05*sin(p.z*11+3*p.x)
      +.042*sin(p.x*11+5*sin(p.z*6))+.082*cos(d*66)*exp(-2*d);
    // Cool reflected bands fade towards the near bank.
    const u=p.x+.57*p.z+.018*sin(p.z*47);
    light+=.145*(.5-.48*p.z)*exp(-16*(u-.38)**2);
    light-=.29*exp(-18*(f-1)**2)*(.52+.46*cos(t*4+1.45));
    light-=.35*exp(-22*(f-1)**2-7*(t-1.27)**2);
    return gain(c,light);
  }
  const samples=144;
  const measures=[.07,.14,.21,.28,.35,.42,.49,.56,.63,.70,.76,.81,.86,.9,.94,.97,1,1.013,1.049,1.09];
  const center=point(waterPoint(0,0),colors[0]);
  let prev=null;
  for(let j=0;j<measures.length;j++){
    const f=measures[j], band=[];
    for(let i=0;i<samples;i++){
      const t=i*turn/samples;
      const ragged=1+.46*sin(7*t)+.27*cos(11*t+.5)+.14*sin(24*t);
      const p=shore(t,f>1?1+(f-1)*ragged:f);
      let c;
      if(f<=1){
        p.y=height(p.x,p.z); c=waterColor(p,t,f);
      }else{
        const k=(f-1)/.09;
        p.y=f>1.08?0:rnd()*.008+.013;
        c=gain(mix(C('#344342'),C('#59564d'),k),rand(.87,1.09));
      }
      band.push(point(p,c));
    }
    for(let i=0;i<samples;i++){
      const n=(i+1)%samples;
      if(prev)quad(f<=1?blue:dark,prev[i],band[i],band[n],prev[n]);
      else face(blue,center,band[i],band[n]);
    }
    prev=band;
  }
  const floor=point(V(0,0,0),C('#463e37'));
  for(let i=0;i<samples;i++)face(dark,floor,prev[(i+1)%samples],prev[i]);

  // Tangent strips taper to a point instead of using a transparent decal.
  function streak(path,halfWidth,colour,segments=22,lift=.0018,mat=foam){
    let old;
    for(let i=0;i<=segments;i++){
      const t=i/segments, p=path(t), dir=path(t+.001).sub(path(t-.001)).normalize();
      const w=(.045+.955*sin(PI*t)**.63)*halfWidth*(1+.17*cos(11*t));
      const cross=V(-dir.z,0,dir.x).multiplyScalar(w);
      const v=p.clone().add(cross), u=p.clone().sub(cross);
      const c=gain(C(colour),.76+.24*sin(t*PI));
      const A=point(waterPoint(v.x,v.z,lift),c),B=point(waterPoint(u.x,u.z,lift),c);
      if(old)quad(mat,old.A,A,B,old.B);
      old={A,B};
    }
  }
  function arc(x,z,r,a,b,w,c,dy=.002){
    streak(t=>{const q=a+(b-a)*t;return V(x+r*cos(q),0,z+r*sin(q));},w,c,Math.ceil((b-a)*16),dy);
  }
  for(const [radius,start,end,w,color] of [
    [.041,.05,3.6,.0059,'#bfe2d5'],[.054,3.42,5.5,.0042,'#6ebfba'],
    [.118,.63,5.8,.0101,'#296876'],[.132,1.25,4.3,.0068,'#8cd4ca'],
    [.13,4.44,5.77,.0048,'#c8e1d1'],[.127,.04,.93,.0046,'#7fbcb2'],
    [.237,-.57,3.5,.009,'#184459'],[.252,.23,2.18,.0051,'#9acfc6'],
    [.251,2.48,3.88,.0071,'#699f9d'],[.25,-1.8,-.39,.0051,'#7bbab6'],
    [.388,1.6,4.65,.0058,'#2d656a'],[.397,2.47,3.93,.0042,'#65afa8'],
    [.39,-.5,.62,.0042,'#719f9f']
  ])arc(drop.x,drop.z,radius,start,end,w,color);
  for(const [r,a,b,w,c] of [[.039,.3,5.6,.0037,'#b8d8ca'],[.087,1.58,5.21,.0037,'#78a69b'],
    [.149,-.55,2.21,.0041,'#73adac'],[.155,2.44,4.91,.0027,'#89b3ab']]){
    arc(.665,-.284,r,a,b,w,c);
  }
  // Interrupted slivers of light around the meniscus.
  for(let i=0;i<42;i++){
    const t0=rand(0,turn), span=rand(.032,.267), scale=rand(.931,.996);
    streak(t=>shore(t0+t*span,scale+.005*sin(6*t)),rand(.0014,.005),
      choose(['#afccc0','#91b39c','#6caa9c','#98bda2']),9);
  }
  for(const [x,z,len,w,c] of [
    [.33,-.16,.215,.004,'#6aa3a7'],[.31,-.186,.099,.0025,'#8bbfc2'],
    [.37,-.221,.175,.0039,'#629d9e'],[.5,.125,.231,.0069,'#538f96'],
    [.555,.148,.13,.0029,'#94c9c1'],[.732,.202,.104,.0038,'#bfdac3'],
    [-.68,-.156,.16,.0034,'#8cc0ac'],[-.79,-.14,.07,.0031,'#accab9']
  ])streak(t=>V(x+t*len,0,z-.071*len*t+.0016*sin(t*5)),w,c,9);
  // Slabs of shale shear along bedding planes. Wet feet stay darker than
  // the stone above the waterline, with occasional pale mineral strata.
  const rockColours=['#575955','#636462','#555657','#666459','#585850','#5b6065','#737064'];
  function shale(x,z,R,h,a,submerged=false){
    const n=Math.floor(rand(5,9)), ratio=rand(.45,.88);
    const stamp=[];
    for(let j=0;j<n;j++){
      const b=(j+rand(-.21,.21))*turn/n;
      const u=R*rand(.86,1.14)*cos(b),v=R*ratio*rand(.88,1.14)*sin(b);
      stamp.push([u*cos(a)+v*sin(a),u*sin(a)-v*cos(a),rand(.92,1.08)]);
    }
    const col=C(submerged?choose(['#356968','#498374','#457c71','#4f7d6d']):choose(rockColours));
    let last;
    const tilt=rand(-.24,.22),slip=rand(-.12,.12);
    const profile=submerged?[[.93,0,.54],[1,.83,.73],[.79,1,1]]:[[.94,0,.47],[1,.23,.58],[.9,.79,.83],[.745,1,1.15]];
    for(const [width,lift,light] of profile){
      const ring=stamp.map(([u,v,d])=>{
        const scale=width*rand(.962,1.042);
        const px=x+u*scale+slip*R*lift,pz=z+v*scale;
        const py=submerged?lift*(height(px,pz)+.001):h*lift*(1+tilt*u/R);
        return point(V(px,py,pz),gain(col,light*d));
      });
      const mat=submerged?blue:shoal;
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        if(last)quad(mat,last[j],last[k],ring[k],ring[j]);
        else face(mat,point(V(x,0,z),gain(col,.5)),ring[k],ring[j]);
      }
      last=ring;
    }
    let mid=point(V(x+R*slip,submerged?height(x,z)+.0014:h*1.035,z),gain(col,1.12));
    for(let i=0;i<n;i++)face(submerged?blue:shoal,mid,last[i],last[(i+1)%n]);
  }
  // Smooth submerged stones, at the edge of the step down into deep water.
  for(const [start,f,extent] of [[.61,.88,.39],[2.67,.88,.45],[4.17,.91,.26],[5.92,.85,.46]]){
    for(let i=0;i<14;i++){
      const p=shore(start+rand(-extent,extent),f+rand(-.086,.086));
      shale(p.x,p.z,rand(.014,.065),.012,rand(0,3),true);
    }
  }
  for(const [t,f,r,h,a] of [
    [1.36,1.06,.32,.19,.13],[1.09,.957,.253,.106,-.22],
    [1.57,1.08,.186,.124,.33],[1.72,1.018,.113,.068,.18],
    [2.63,1.045,.194,.106,-.15],[2.53,.987,.143,.054,.42],
    [3.59,1.031,.127,.056,.93],[5.846,1.04,.208,.094,-1.22],
    [5.685,.984,.192,.072,-.38],[5.39,1.024,.092,.053,-.35],
    [4.27,1.012,.108,.039,.18],[.642,1.02,.084,.047,-.61]
  ]){
    const p=shore(t,f);
    shale(p.x,p.z,r,h,a);
    for(let j=0;j<9;j++){
      const q=shore(t+rand(-.26,.26),rand(.959,1.099));
      const w=rand(.017,.076);
      shale(q.x,q.z,w,w*rand(.42,.89),a+rand(-.69,.69));
    }
  }
  // Little isolated wet spots beside the water.
  for(const [t,f,r] of [[.15,1.12,.048],[.26,1.176,.027],[4.65,1.198,.057],[4.81,1.13,.028],[3.88,1.17,.076],[3.805,1.185,.023],[2.01,1.18,.074],[2.115,1.27,.037]]){
    const q=shore(t,f);
    const ring=[];
    for(let i=0;i<14;i++){
      const a=turn*i/14;
      ring.push(point(V(q.x+r*cos(a)*rand(.9,1.07),0,q.z-r*.65*sin(a)),C('#42514a')));
    }
    for(let i=0;i<14;i++)face(blue,ring[i],ring[(i+1)%14],point(V(q.x,.004,q.z),C('#528582')));
  }
  for(const [mat,data] of layers){
    const g=new THREE.BufferGeometry();
    for(const key in data)g.setAttribute(key,new THREE.Float32BufferAttribute(data[key],key==='uv'?2:3));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;
    out.add(mesh);
  }
  const box=new THREE.Box3().setFromObject(out), centerXZ=box.getCenter(new THREE.Vector3());
  for(const mesh of out.children)mesh.geometry.translate(-centerXZ.x,0,-centerXZ.z);
  return out;
}
