import * as THREE from 'three';

// 부엌 도마. Centimetre patterns below, returned in metres, flat at y=0.
// The slab is 49.9 x 24.5 x 3.1 cm. The handle is relieved underneath so
// that the braided hanging loop can pass through without rocking the board.
export const view=[-.454,1.339,1];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const P=(x,z)=>new THREE.Vector2(x,z);
const {PI,sin,cos,min,max,pow,exp,abs}=Math,tau=PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
const colour=c=>typeof c==='number'?new THREE.Color(c):c;
const tint=(c,f)=>colour(c).clone().multiplyScalar(f);
const cubic=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;
const grainV=z=>(z+13.5)/27;
const grainU=x=>(x+27)/54;
const top=3.1;
const hollow=x=>.886*smooth((x-13.8)/7.43);

// The same face-grain coordinates run across the routed channel, its lips and
// the island in the middle. Long fibres bend around the eyes of two pin knots.
function maple(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const g=canvas.getContext('2d');
  let seed=39608;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296;}
  const eyes=[[241,142,48,12],[572,327,29,9],[772,244,16,5]];
  function stroke(points,c,w){
    g.beginPath();g.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
    g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  const field=g.createLinearGradient(0,0,0,512);
  for(const [t,c] of [
    [0,'#d78844'],[.104,'#f4b05c'],[.254,'#e9a455'],[.505,'#f8bf70'],
    [.733,'#edac59'],[.843,'#da8c41'],[1,'#f4b663']
  ])field.addColorStop(t,c);
  g.fillStyle=field;g.fillRect(0,0,1024,512);
  g.lineCap='round';
  function fibre(x,y){
    let v=y+6.2*sin(x*.008+y*.028)+2.6*cos(x*.017+y*.051)+2.71*sin(x*.0031-y*.006);
    for(const [cx,cy,w,h] of eyes){
      const d=(v-cy)/h;
      v+=Math.sign(d)*h*1.2*exp(-abs(d)*.435-((x-cx)**2)/(w*w*2.34));
    }
    return v;
  }
  const styles=['rgba(255,221,145,.298)','rgba(164,74,21,.204)','rgba(167,76,25,.109)','rgba(255,233,146,.271)'];
  for(let j=0;j<137;j++){
    const y=519*j/137+.55*rand()-4;
    const base=[],start=rand()*347-256,end=start+740+rand()*575;
    for(let x=start;x<=end;x+=6)base.push([x,fibre(x,y)]);
    stroke(base,styles[j%4],j%7===4?6+5*rand():.57+rand()*2.54);
  }
  for(const [x,y,w,h] of eyes){
    g.save();g.translate(x,y);g.rotate(-.037);
    for(let i=6;i>=1;i--){
      g.fillStyle=['','#804423','#ae6027','#92532b','#d68437','#ea9f46','#e4a354'][i];
      g.beginPath();
      g.ellipse(w*(.127-i*.021),0,w*(i/6)**1.4,h*(i/6)**.741,0,0,tau);g.fill();
    }
    g.restore();
  }
  // Two walnut laminations along the front. Short flax-coloured glue lines
  // show where the separate boards meet.
  for(const [at,w,c] of [[7.43,1.24,'#924623'],[9.05,.339,'#803c22']]){
    const b=512*(1-grainV(at+w)),h=w*512/27;
    g.fillStyle='#ffe0a2';g.fillRect(0,b-1.82,1024,h+4);
    g.fillStyle=c;g.fillRect(0,b,1024,h);
    g.fillStyle='rgba(76,33,15,.47)';g.fillRect(0,b+h-2,1024,2);
    for(let i=0;i<26;i++){
      const a=rand()*900-90,v=b+rand()*h;
      stroke([[a,v],[a+56,v+1.32],[a+249,v-.41]],i%3?'rgba(238,162,78,.31)':'rgba(43,13,13,.31)',.4+rand()*1.33);
    }
  }
  for(let i=0;i<484;i++){
    const x=rand()*1024,y=rand()*512,l=3+rand()*75;
    stroke([[x,fibre(x,y)],[x+l*.45,fibre(x+l*.45,y)],[x+l,fibre(x+l,y)]],
      i%2?'rgba(127,53,14,.29)':'rgba(255,222,143,.46)',.21+rand()*.91);
  }
  // Knife score with a thin burnished edge, painted at grain resolution to
  // keep the overlapping short scratches legible without coplanar faces.
  for(let i=0;i<55;i++){
    const x=383+(rand()+rand()-1)*249,y=252+(rand()+rand()-1)*81;
    const a=(i%6===0?1.06:.145)+(rand()-.5)*.876;
    const l=10+rand()**2*64,w=.576+.815*rand();
    g.save();g.translate(x,y);g.rotate(a);
    stroke([[.8,-l*.88],[1.23,l*.91]],'rgba(255,229,163,.478)',1.658*w);
    stroke([[0,-l],[.33,l]],i%4?'rgba(128,65,26,.307)':'rgba(149,69,23,.53)',w);
    g.restore();
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  map.name='Flowing maple fibres and two walnut strips';map.anisotropy=4;
  return map;
}

// Draw the outside once. The handle grows out of the shoulders of the slab.
function pattern(){
  const loop=[];
  function arc(x,z,r,start,end,n){
    for(let i=0;i<n;i++){
      const a=mix(start,end,i/n);
      loop.push(P(x+r*cos(a),z+r*sin(a)));
    }
  }
  const a=2.093,ex=21.4+3.3*cos(a),ez=3.3*sin(a);
  arc(21.4,0,3.3,0,a,14);
  for(let i=0;i<21;i++){
    const t=i/21;
    loop.push(P(cubic(ex,16.4,11.56,11.56,t),cubic(ez,1.21,2.74,7.31,t)));
  }
  loop.push(P(11.56,7.31));
  arc(8.86,9.55,2.7,0,PI/2,12);
  for(let j=0;j<24;j++){
    const t=j/24;
    loop.push(P(mix(8.86,-22.5,t),12.25+(.057*sin(19*t)+.047*cos(31*t))*sin(PI*t)));
  }
  arc(-22.5,9.55,2.7,PI/2,PI,12);
  for(let j=0;j<19;j++){
    const t=j/19;
    loop.push(P(-25.2+.069*sin(12*t)*sin(PI*t),mix(9.55,-9.55,t)));
  }
  arc(-22.5,-9.55,2.7,PI,1.5*PI,12);
  for(let j=0;j<24;j++){
    const t=j/24;
    loop.push(P(mix(-22.5,8.86,t),-12.25+.086*sin(18*t)*sin(t*PI)));
  }
  arc(8.86,-9.55,2.7,1.5*PI,tau,12);
  loop.push(P(11.56,-9.55));
  for(let j=0;j<21;j++){
    const t=j/21;
    loop.push(P(cubic(11.56,11.56,16.4,ex,t),cubic(-7.31,-2.74,-1.21,-ez,t)));
  }
  arc(21.4,0,3.3,-a,0,14);
  return loop;
}
function offset(loop,d){
  return loop.map((p,i)=>{
    const a=loop[(i+loop.length-1)%loop.length],b=loop[(i+1)%loop.length];
    const n=P(a.y-p.y,p.x-a.x).normalize(),m=P(p.y-b.y,b.x-p.x).normalize();
    const f=d/(1+n.dot(m));
    return p.clone().addScaledVector(n,f).addScaledVector(m,f);
  });
}
const bore=d=>Array.from({length:36},(_,i)=>P(21.63+d*cos(i*tau/36),d*sin(i*tau/36)));
function channel(d){
  const pts=[],r=2.06+d;
  for(let i=0;i<4;i++){
    const x=i===0||i===3?7.64:-21.19,z=i<=1?8.221:-8.221;
    for(let j=0;j<=12;j++){
      const t=PI/2*(i+j/12);
      pts.push(P(x+r*cos(t),z+r*sin(t)));
    }
  }
  return pts;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='부엌 도마';
  function batch(name,roughness,map=null,base=0xffffff){
    const xyz=[],tints=[],uv=[],tris=[];
    const stain=map?tint(0xffffff,.658):colour(base);
    function put(p,c,u=grainU(p.x),v=grainV(p.z)){
      const q=colour(c).clone().multiply(stain);
      xyz.push(.01*p.x,.01*p.y,.01*p.z);
      tints.push(q.r,q.g,q.b);uv.push(u,v);return xyz.length/3-1;
    }
    function grid(n,m,at,cycle=true){
      const row=cycle?n:n+1,base=xyz.length/3;
      for(let j=0;j<=m;j++)for(let i=0;i<row;i++)put(...at(i/n,j/m,i,j));
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const a=base+j*row+i,b=base+j*row+(i+1)%row;
        tris.push(a,b,a+row,b,b+row,a+row);
      }
    }
    function face(edge,holes,y,c,flip=false){
      const index=THREE.ShapeUtils.triangulateShape(edge,holes);
      const ids=[edge,...holes].flat().map(p=>put(V(p.x,y(p.x),p.y),c));
      for(const [a,b,d] of index)tris.push(ids[a],ids[flip?b:d],ids[flip?d:b]);
    }
    function finish(){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.setIndex(tris);geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,map,vertexColors:true,side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(geo,mat);mesh.name=name;root.add(mesh);
    }
    return {grid,face,finish};
  }
  const slab=batch('Oiled maple and walnut',.692,maple(),0xcb8445);
  const cord=batch('Woven cotton hanging loop',.82);
  const edge=pattern();
  const profiles=[
    [.62,0,.71],[.45,.031,.64],[.181,.219,.817],[.043,.414,.901],
    [.006,.608,.784],[0,1.43,.861],[.011,2.51,.853],[.048,2.71,.996],
    [.173,2.901,1.142],[.374,3.043,1.262],[.575,3.1,1.069]
  ];
  const rings=profiles.map(([d])=>offset(edge,d));
  slab.grid(edge.length,profiles.length-1,(u,v,i,j)=>{
    const p=rings[j][i],h=profiles[j][1];
    const y=h+hollow(p.x)*(1-smooth((h-.12)/2.43));
    const exposed=abs(p.x)>23.567;
    const dark=(exposed?.877:1)*profiles[j][2]*(.983+.038*cos(u*36*PI));
    // End grain curls under the upper bevel. A few thumb-polished corners.
    const z=p.y+(top-y)*.186*sin(PI*v);
    let stain=0xffffff;
    if(exposed)stain=0xffe2cb;
    return [V(p.x,y,p.y),tint(stain,dark),grainU(p.x+.18*sin(h*2)),grainV(z)];
  });
  slab.face(rings[0],[bore(1.12)],hollow,0xeaccad,true);
  slab.face(rings.at(-1),[channel(.522),bore(1.12)],()=>top,0xffffff);
  slab.face(channel(-.525),[],()=>top,0xffffff);
  const throat=[
    [1.12,0,.719],[1.026,.039,.56],[.904,.193,.49],[.891,.382,.412],
    [.89,1.85,.386],[.898,2.792,.523],[.933,2.962,.693],[1.011,3.061,1.184],[1.12,3.1,1.111]
  ];
  slab.grid(36,throat.length-1,(u,v,i,j)=>{
    const [r,h,c]=throat[j],x=21.63+r*cos(tau*u);
    return [V(x,h+hollow(x)*(1-smooth((h-.12)/2.43)),r*sin(tau*u)),tint(0xffe8ce,c)];
  });
  // The groove is continuous geometry and can catch light from both sides.
  const gutter=[
    [.522,0,1.057],[.436,.018,1.219],[.388,.079,.942],[.342,.214,.751],
    [.229,.344,.652],[.071,.412,.538],[-.115,.402,.544],[-.262,.321,.641],
    [-.364,.175,.77],[-.398,.059,1.047],[-.462,.012,1.207],[-.525,0,1.054]
  ];
  const sections=gutter.map(([d])=>channel(d));
  slab.grid(sections[0].length,gutter.length-1,(u,v,i,j)=>{
    const p=sections[j][i];
    return [V(p.x,top-gutter[j][1],p.y),tint(0xfff0e4,gutter[j][2])];
  });
  // Twisting highlights and a lobed cross-section follow the same pitch,
  // including the two bends in the eye of the handle.
  function rope(path,n,r,coarse,tie=false){
    const curve=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    const frames=curve.computeFrenetFrames(n,false);
    const turns=curve.getLength()/coarse;
    const samples=Array.from({length:n+1},(_,j)=>curve.getPointAt(j/n));
    cord.grid(tie?10:15,n,(u,t,i,j)=>{
      const a=u*tau,twist=cos(3*a+turns*tau*t);
      const R=r*(.942+.076*twist);
      const p=samples[j].clone().addScaledVector(frames.normals[j],R*cos(a))
        .addScaledVector(frames.binormals[j],R*sin(a));
      const c=tie?0xf5c577:0x198480;
      return [p,tint(c,.884+.359*twist+.148*sin(t*19)),u,t];
    });
  }
  rope([
    [26.67,1.257,.23],[25.37,2.624,.23],[24.29,3.299,.218],[22.47,3.385,.113],
    [21.84,3.306,.018],[21.561,2.849,-.018],[21.508,1.551,-.1],[21.656,.762,-.173],
    [22.222,.461,-.21],[24.164,.363,-.27],[25.39,.584,-.24],[26.64,1.146,-.232]
  ],102,.252,1.087);
  rope([
    [26.61,1.145,-.23],[27.68,.871,-.364],[29.41,.497,-1.34],[31.542,.34,-1.75],
    [33.846,.29,-1.28],[34.645,.28,.331],[33.747,.298,1.782],[31.198,.306,1.968],
    [29.17,.44,1.324],[27.85,.946,.41],[26.64,1.209,.23]
  ],135,.249,1.097);
  for(let i=0;i<5;i++){
    const pts=[];
    for(let j=0;j<=20;j++){
      const a=j*tau/20;
      pts.push([26.067+.324*i+.087*cos(a),1.235-.082*(i-1.5)+.395*sin(a),.509*cos(a)]);
    }
    rope(pts,32,.179,.632,true);
  }
  slab.finish();cord.finish();
  const center=new THREE.Box3().setFromObject(root).getCenter(V());
  for(const part of root.children)part.position.set(-center.x,0,-center.z);
  return root;
}
