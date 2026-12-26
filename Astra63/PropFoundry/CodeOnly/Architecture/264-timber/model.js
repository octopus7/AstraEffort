import * as THREE from 'three';

// 목골 들보. Span 4 m along X, tenoned posts seat in the two through
// mortises at +/-1.29. Oak section 21 x 31 cm, 34 cm over the straps.
// Snap on a 4 m grid at the feet of the straps. Cut ends are at X = +/-2.
export const view = [1.52,.91,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(c,k=1)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);
const {abs,cos,sin,PI,exp,floor,sqrt}=Math;
const clamp=x=>Math.min(1,Math.max(0,x));
const bell=x=>exp(-x*x);
const wave=x=>x-floor(x);
const TAU=2*PI;
const ironAt=1.61;
const slot=1.29;
const bottom=.014, top=.326, depth=.105;

function paint(w,h,fn) {
  const pixels=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const [r,g,b]=fn((i+.5)/w,(j+.5)/h);
    const ix=4*(j*w+i);
    pixels[ix]=Math.round(255*clamp(r/255));
    pixels[ix+1]=Math.round(255*clamp(g/255));
    pixels[ix+2]=Math.round(255*clamp(b/255));
    pixels[ix+3]=255;
  }
  const map=new THREE.DataTexture(pixels,w,h,THREE.RGBAFormat);
  map.generateMipmaps=true;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.colorSpace=THREE.SRGBColorSpace;
  map.needsUpdate=true;
  return map;
}

// A separate flowing grain field for each of the four long faces.
function oak() {
  const knots=[
    [[-.83,.38,.116,.102],[.43,.624,.153,.126],[1.79,.735,.052,.059]],
    [[-.18,.384,.134,.154],[.95,.761,.08,.096],[-1.87,.44,.06,.114]],
    [[-1.04,.645,.091,.081],[.042,.329,.134,.122],[.83,.701,.074,.098]],
    [[-1.55,.33,.094,.124],[.25,.636,.102,.148]]
  ];
  const checks=[
    [[-2,-1.71,.641,.018],[-1.04,-.32,.376,.015],[.46,1.04,.653,.012],[2,1.48,.312,.025],[2,1.8,.84,.013]],
    [[-2,-1.76,.28,.021],[-.21,-.79,.391,.014],[2,1.54,.66,.019],[.92,.7,.759,.013]],
    [[-2,-1.53,.325,.021],[-1.04,-.47,.654,.016],[.067,.29,.332,.02],[2,1.54,.72,.022]],
    [[-2,-1.54,.68,.02],[.24,.72,.626,.022],[2,1.56,.23,.016]]
  ];
  return paint(1536,512,(u,v)=>{
    const f=floor(v*4),x=u*4-2;
    const y=wave(v*4);
    const a=x*3.84+f*2.7;
    let t=y+.031*sin(a+.2)+.017*cos(x*7.8+f+3*y)+.006*cos(23*x+y*5);
    let whorl=0, core=0;
    for(const [kx,ky,rx,ry] of knots[f]) {
      const X=(x-kx)/rx;
      if(abs(X)>4) continue;
      const Y=(y-ky)/ry+.13*X-.09*sin(X*2.6);
      t-=ry*.74*Y*exp(-.39*X*X-.29*Y*Y);
      const r=sqrt(X*X+Y*Y);
      if(r<1.76){
        const w=clamp((1.76-r)*1.5);
        whorl+=(sin(r*17+.67*Y)*16-12*bell((r-1)*8))*w;
        core+=w*clamp((1.2-r)*2.5);
      }
    }
    const g=t*(f%2?6.4:8.95)+.158*cos(t*18+f+.98*x)+.083*sin(t*23+x*3.8);
    const s=wave(g);
    const line=clamp(1-abs(s-.12)*17)*(.65+.35*sin(32*t+2*a));
    const high=clamp(1-abs(s-.25)*14);
    const fine=sin(184*t+sin(a+11*t)*1.45+cos(x*4))*2.7+sin(g*53+2.2*a)*1.6;
    const broad=cos(g*1.46+f)*8.6+sin(6.283*g-1.4)*5.4+5.2*sin(1.5*a+17*t);
    const bands=exp(-((abs(x)-ironAt)**2)/.0084);
    const oil=8*sin(1.8*x+2.8*f)+4*cos(9*x-y)-26*bands;
    let scar=0;
    for(const [a,b,c,r] of checks[f]){
      if((x-a)*(x-b)>0)continue;
      const progress=(x-a)/(b-a);
      const path=c+.013*sin(29*x+f)+.006*cos(98*x+f)+.022*sin(progress*3);
      const d=(y-path)/(r*(1-progress)+.0025);
      if(abs(d)<4)scar+=-66*bell(d)+32*bell((d+1.63)*1.6);
    }
    const tone=oil+(1-core)*(fine+broad-32*line+17*high)+whorl-29*core+scar;
    const warm=cos(19*t+f)*3.1;
    return [118+tone+warm,63+.74*tone,34+.47*tone-warm*.45];
  });
}

function cutWood(){
  return paint(192,192,(u,v)=>{
    const x=(u-.617)*1.28,y=(v-.417)*1.83;
    const a=Math.atan2(y,x),r=sqrt(x*x+y*y);
    const s=wave(11*r+.12*sin(6*a+r*5)+.14*cos(2*a-7*r)+.08*sin(13*a+3*r));
    const seam=clamp(1-abs(s-.17)*6.5);
    const check=abs(sin(a*2.5+.1*sin(21*r)))*r<.028*clamp((r-.29)*2)?-.82:0;
    const k=1-.285*seam+.06*cos(4.8*s+3)+.055*cos(a*5+r*21)+check*.55;
    return [158*k,91*k,45*k];
  });
}

function batch(root,name,roughness,metalness=0,map=null) {
  const pts=[],uv=[],rgb=[];
  const white=C(0xffffff);
  function pt(p,c=white,u=0,v=0){return [p,c,u,v];}
  function triangle(a,b,c) {
    for(const [p,t,u,v] of [a,b,c]){
      pts.push(p.x,p.y,p.z);
      uv.push(u,v);
      rgb.push(t.r,t.g,t.b);
    }
  }
  function quad(a,b,c,d,flip=false) {
    if(flip){triangle(a,c,b);triangle(c,a,d);}
    else {triangle(a,b,c);triangle(c,d,a);}
  }
  function strip(rows,reverse=false) {
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j];
      for(let i=0;i<a.length;i++){
        const k=(i+1)%a.length;
        quad(a[i],b[i],b[k],a[k],reverse);
      }
    }
  }
  function finish(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
    const mesh=new THREE.Mesh(g,mat); mesh.name=name; root.add(mesh);
  }
  return {pt,triangle,quad,strip,finish};
}

// Stop chamfers are hewn along the span, returning to nearly square
// at each end. Local edge damage is held clear of both bearing surfaces.
function profile(x){
  const t=clamp((1.95-abs(x))/.33);
  const end=abs(x)>1.999?.006:0;
  const sag=t*.002*sin(x*8.5);
  const f=depth-end+sag,b=-depth+end-sag*.6;
  const hi=top-end,lo=bottom+end;
  const chamfer=(a,s)=>.012+t*(.013+.0031*cos(a+x*13)+.0024*sin(a+x*26)+s);
  const A=chamfer(0,.014*bell((x+.496)/.045));
  const B=chamfer(2.8,.009*bell((x-1.19)/.071));
  const D=chamfer(4.4,.012*bell((x+.76)/.067));
  const E=chamfer(1.1,.018*bell((x-.815)/.046));
  return [
    [lo+E,f,.88],[.096,f,1],[.181,f,.96],[.255,f,1.03],[hi-A,f,1.17],
    [hi-A*.17,f-A*.55,1.41],[hi,f-A,1.19],[hi,.054,1],[hi,-.054,1],[hi,b+B,1.15],
    [hi-B*.57,b+B*.16,1.38],[hi-B,b,1.13],[.245,b,1],[.169,b,.96],[.089,b,1],
    [lo+D,b,.98],[lo+D*.25,b+D*.54,1.3],[lo,b+D,1.08],[lo,-.054,1],[lo,.054,1],
    [lo,f-E,1.09],[lo+E*.47,f-E*.19,1.32]
  ];
}

function timber(body,end) {
  const xs=[-2,-1.992,-1.914,-1.84,-1.69,-1.61,-1.528,-1.388,-1.192,-1.11,-1.03,-.91,-.821,-.745,
    -.68,-.55,-.50,-.465,-.407,-.31,-.16,0,.145,.24,.39,.52,.61,.749,.795,.823,.86,.97,
    1.054,1.192,1.388,1.53,1.61,1.69,1.81,1.897,1.992,2];
  const rings=xs.map(profile);
  function sample(i,j,f){
    const x=xs[i],[y,z,t]=rings[i][j];
    const ax=f%2===0?(y-bottom)/.312:(z+depth)/(depth*2);
    const q=(abs(x)>1.999?.88:1)*t*(1+.044*cos(9*x+5.27*j));
    return body.pt(V(x,y,z),C(0xffffff,q),(x+2)/4,(f+.018+.962*ax)/4);
  }
  for(let i=1;i<xs.length;i++){
    const hole=abs(abs((xs[i]+xs[i-1])/2)-slot)<.0979;
    for(let j=0;j<rings[i].length;j++){
      if(hole&&(j===7||j===18)) continue;
      const k=(j+1)%rings[i].length;
      const f=j<5?0:j<10?1:j<16?2:j<21?3:0;
      body.quad(sample(i-1,j,f),sample(i,j,f),sample(i,k,f),sample(i-1,k,f));
    }
  }
  for(const side of [-1,1]){
    const x=side*2;
    const rim=profile(x).map(([y,z])=>end.pt(V(x,y,z),C(0xf2dfcd),.5+z/.21,.5+(y-.17)/.312));
    const center=end.pt(V(x,.17,0),C(0xfff8ef),.5,.5);
    for(let j=0;j<rim.length;j++){
      const k=(j+1)%rim.length;
      if(side>0)end.triangle(center,rim[k],rim[j]);
      else end.triangle(center,rim[j],rim[k]);
    }
  }
}

function mortise(dark,x){
  const layers=[[top,.098,.054,0xaf7042],[top-.008,.09,.046,0x6b3521],
    [.255,.09,.046,0x462214],[.156,.09,.046,0x2f1a13],[.068,.09,.046,0x3d2016],
    [bottom+.007,.09,.046,0x663520],[bottom,.098,.054,0x90512c]];
  const rows=layers.map(([y,a,b,c],i)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([dx,dz],j)=>
    dark.pt(V(x+dx*a,y,dz*b),C(c,.97+.12*sin(j*8)),j/4,i/layers.length)));
  dark.strip(rows,true);
}

function strap(iron,x){
  const layers=[[-.064,-.002,0x34343b],[-.062,.006,0x404452],[-.053,.013,0xa1aab0],
    [-.043,.014,0x595b64],[-.023,.013,0x444855],[.008,.013,0x505566],[.041,.014,0x5d6066],
    [.053,.013,0x99a4ad],[.061,.006,0x454850],[.064,-.002,0x2e3037]];
  const rings=layers.map(([w,r,c],i)=>{
    const d=depth+r,h=top+r,l=bottom-r,s=.016,t=.031;
    const shape=[[l+t,d],[.174,d],[h-t,d],[h-s,d-.004],[h-.004,d-s],[h,d-t],[h,-d+t],[h-.004,-d+s],
      [h-s,-d+.004],[h-t,-d],[.174,-d],[l+t,-d],[l+s,-d+.004],[l+.004,-d+s],[l,-d+t],[l,d-t],[l+.004,d-s],[l+s,d-.004]];
    return shape.map(([y,z],j)=>iron.pt(V(x+w,y,z),C(c,.93+.21*sin(3*j+1.57*i)),i/(layers.length-1),j/18));
  });
  iron.strip(rings);
  iron.strip([rings.at(-1),rings[0]]);
}

function stud(batch,x,y,side,wood) {
  const n=wood?10:8,phi=wood?.3:PI/8;
  const shape=wood?[[.088,.027,0x4c271b],[.106,.028,0x704327],[.109,.025,0xdda168],[.114,.023,0xaa693b]]:
    [[.116,.031,0x272932],[.121,.033,0x363237],[.125,.032,0x899095],
      [.129,.024,0x56555a],[.141,.015,0x9a9a92],[.143,.009,0xb0b1a5]];
  const arr=shape.map(([z,r,c],i)=>Array.from({length:n},(_,k)=>{
    const a=k*TAU/n+phi;
    return batch.pt(V(x+r*cos(a),y+r*sin(a),side*z),C(c,.89+.13*sin(5*k)),k/n,i/shape.length);
  }));
  batch.strip(arr,side>0);
  const q=arr.at(-1);
  const center=batch.pt(V(x,y,side*shape.at(-1)[0]),C(wood?0xe09e59:0x858283),.5,.5);
  for(let j=0;j<n;j++){
    const k=(j+1)%n;
    if(side>0) batch.triangle(center,q[j],q[k]);
    else batch.triangle(center,q[k],q[j]);
  }
}

function drawPeg(dark,x){
  const y=.166;
  const rings=[-.105,.105].map(z=>Array.from({length:10},(_,i)=>{
    const a=i*TAU/10+.3;
    return dark.pt(V(x+.026*cos(a),y+.026*sin(a),z),C(0x7b4227,.78+.25*cos(a)),i/10,.5+z);
  }));
  dark.strip(rings,true);
  for(const side of [-1,1]) stud(dark,x,y,side,true);
}

export function createProp() {
  const root=new THREE.Group();
  root.name='목골 들보';
  const oakMap=oak(),endMap=cutWood();
  oakMap.name='Sawn oak grain and knots';endMap.name='Split end grain';
  const body=batch(root,'Adzed dark oak',.79,0,oakMap);
  const end=batch(root,'Open grain on cut ends',.85,0,endMap);
  const dark=batch(root,'Drawbored tenon sockets and pegs',.8);
  const iron=batch(root,'Hammered iron straps and rivets',.41,.58);
  timber(body,end);
  for(const side of [-1,1]){
    mortise(dark,slot*side);
    drawPeg(dark,slot*side);
    strap(iron,side*ironAt);
    for(const z of [-1,1]){
      stud(iron,side*ironAt,.098,z,false);
      stud(iron,side*ironAt,.241,z,false);
      stud(dark,side*1.84,.171,z,true);
    }
  }
  [body,end,dark,iron].forEach(b=>b.finish());
  return root;
}
