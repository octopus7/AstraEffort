import * as THREE from 'three';

// 숫돌과 끌 세트 • a double-sided honing stone and three bench chisels.
// Each chisel rests on the back of the cutting edge and the swell of the grip.
export const view = [.63,1.59,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(rgb,s=1)=>new THREE.Color(rgb).multiplyScalar(s);
const TAU=Math.PI*2;
const up=V(0,1,0);
function stream(seed) {
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}
function texture(name,w,h,paint) {
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d'),w,h);
  const map=new THREE.CanvasTexture(canvas);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.name=name;map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}
function hardwood(g,w,h) {
  const rand=stream(295741);
  g.fillStyle='#f1d9b8';g.fillRect(0,0,w,h);
  function fibre(y,x) {
    let u=x+9*Math.sin(x*.032+y*.007)+2*Math.cos(.028*y-.035*x);
    for(const [a,b] of [[116,420],[410,196],[345,684]]) {
      const v=(y-b)/160,d=(x-a)/49;
      u+=26*Math.tanh(d*4)*Math.exp(-v*v-.6*d*d);
    }
    return u;
  }
  for(let j=0;j<480;j++){
    const x=rand()*(w+36)-18;
    const y0=j<130?-10:rand()*h;
    const len=j<130?h+20:18+rand()*231;
    const s=j<130?3+rand()*11:.7+rand()*2;
    const line=[];
    for(let k=0;k<=32;k++){
      const y=y0+len*k/32;
      const u=fibre(y,x);
      line.push([u,u+s*(.25+.74*Math.sin(Math.PI*k/32)),y]);
    }
    g.beginPath();
    for(const [u,,y] of line) g.lineTo(u,y);
    for(const [,v,y] of line.reverse()) g.lineTo(v,y);
    g.fillStyle=j%3?'#813719':'#fff4c9';
    g.globalAlpha=j<130 ? .13 : .13+rand()*.26;
    g.fill();
  }
  for(const [x,y] of [[116,420],[410,196],[345,684]]){
    for(let i=6;i>0;i--){
      g.globalAlpha=.35;
      g.beginPath();g.ellipse(x,y,i*3,i*12,.12,0,TAU);
      g.fillStyle=i%2 ? '#632c1b' : '#efa154';g.fill();
    }
  }
}
function abrasive(g,w,h){
  const rand=stream(431411);
  g.fillStyle='#c6d6d7';g.fillRect(0,0,w,h);
  for(let i=0;i<137;i++){
    const x=rand()*w,y=rand()*h,r=rand()*140+42;
    const d=g.createRadialGradient(x,y,0,x,y,r);
    d.addColorStop(0,i%3?'#1f3b4330':'#e3fafa4f');d.addColorStop(1,'#d7e1ec00');
    g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2);
  }
  // Overlapping honing tracks, soft grey slurry and tiny pits in the grit.
  for(let i=0;i<22;i++){
    const x=85+rand()*210;
    const y=40+rand()*150;
    g.beginPath();g.moveTo(x-35,y);
    g.bezierCurveTo(x+5,y+227,x+116,y+411,x+54,y+590+rand()*117);
    g.lineWidth=17+rand()*84;
    g.globalAlpha=.046;g.strokeStyle=i%3 ? '#fcfcff':'#14252d';g.stroke();
  }
  for(let i=0;i<12000;i++){
    const x=rand()*w,y=rand()*h, r=.3+rand()**2*1.8;
    g.fillStyle=i%3 ? '#112c33':'#f7ffff';g.globalAlpha=.08+.21*rand();
    g.fillRect(x,y,r,r);
  }
  for(let i=0;i<380;i++){
    const x=rand()*w*.76,y=rand()*h;
    const l=15+rand()**2*131;
    g.beginPath();g.moveTo(x,y);
    g.lineTo(x+l*(.31+rand()*.2),y+l);
    g.globalAlpha=.07+rand()*.27;g.strokeStyle=i%3?'#f6ffff':'#20292b';
    g.lineWidth=.39+rand()*1.14;g.stroke();
  }
}
function groundSteel(g,w,h) {
  const rand=stream(54263);
  const gradient=g.createLinearGradient(0,0,w*.76,h*.89);
  for(const [k,c] of [[0,'#aebdca'],[.18,'#eef6fa'],[.235,'#ffffff'],[.267,'#c7d0da'],[.47,'#909eaa'],
    [.52,'#c4d5de'],[.74,'#eff7ff'],[.84,'#a4b5bf'],[1,'#737e88']]) gradient.addColorStop(k,c);
  g.fillStyle=gradient;g.fillRect(0,0,w,h);
  for(let i=0;i<430;i++){
    const x=rand()*w,y=rand()*h;
    g.beginPath();g.moveTo(x,y);
    g.lineTo(x+rand()*.6,y+rand()*174);
    g.globalAlpha=.06+.17*rand();g.strokeStyle=i%2?'#ffffff':'#435465';g.lineWidth=rand()+.3;g.stroke();
  }
  for(let i=0;i<247;i++){
    const x=rand()*w,y=rand()*h;
    g.globalAlpha=rand()*.28;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+rand()*37,y+3+rand()*4);
    g.lineWidth=.51;g.strokeStyle='#ffffff';g.stroke();
  }
}

class Finish {
  constructor(name,roughness,metalness=0,map=null) {
    this.material=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
    this.p=[];this.n=[];this.uv=[];this.c=[];
  }
  face(vertices,out,col,uv,smooth=null) {
    const [a,b,c]=vertices;
    const n=b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq()<1e-23) return;
    n.normalize();
    const flip=n.dot(out)<0;
    if(flip)n.negate();
    const ids=vertices.length===3?[0,1,2]:[0,1,2,0,2,3];
    for(const i of flip?ids.reverse():ids){
      const p=vertices[i],color=col.isColor?col:col[i],normal=smooth?smooth[i]:n;
      this.p.push(p.x,p.y,p.z);this.n.push(normal.x,normal.y,normal.z);
      this.c.push(color.r,color.g,color.b);this.uv.push(...uv[i]);
    }
  }
  build(group,dx,dz){
    const geom=new THREE.BufferGeometry();
    for(const [n,a,k] of [['position',this.p,3],['normal',this.n,3],['uv',this.uv,2],['color',this.c,3]]){
      geom.setAttribute(n,new THREE.Float32BufferAttribute(a,k));
    }
    geom.translate(dx,0,dz);
    const mesh=new THREE.Mesh(geom,this.material);mesh.name=this.material.name;group.add(mesh);
  }
}

export function createProp(){
  const tools=new THREE.Group();
  tools.name='Sharpening stone and bench chisels';
  const wood=new Finish('Varnished fruitwood • octagonal grips and stone holder',.41,0,
    texture('Oiled wood • heart grain',512,768,hardwood));
  const hone=new Finish('Honing stone • coarse and fine faces',.73,0,
    texture('Hone • slurry, mineral inclusions and worn tracks',512,1024,abrasive));
  const blade=new Finish('Carbon steel • satin ground flats',.39,.61,
    texture('Grinding and honing marks',256,512,groundSteel));
  const polished=new Finish('Bright steel • sharpened cutting bevel',.34,.6);
  const forge=new Finish('Blackened steel • forged necks and strike hoops',.47,.62);
  const brass=new Finish('Burnished brass • ferrules and pins',.33,.68);
  const parts=[wood,hone,blade,polished,forge,brass];
  const brassColor=0xde9d50;
  const black=0x3f4650;

  // Rounded rectangular layers, including a lightly dished sharpening surface.
  function bed(surface,cx,cz,halfW,halfD,radius,rows,color,dish=0){
    const n=20;
    function loop(y,shrink) {
      const points=[];
      const r=Math.max(.00025,radius-shrink*.67);
      for(let k=0;k<4;k++){
        const x0=cx+(k===0||k===3?1:-1)*(halfW-shrink-r);
        const z0=cz+(k<2?1:-1)*(halfD-shrink-r);
        for(let j=0;j<5;j++) {
          const a=TAU*(k+j/4)/4;
          points.push(V(x0+r*Math.cos(a),y,z0+r*Math.sin(a)));
        }
      }
      return points;
    }
    const rings=rows.map(([y,shrink])=>loop(y,shrink));
    const planeUV=p=>[(p.x-cx)/(halfW*2)+.5,(p.z-cz)/(halfD*2)+.5];
    for(let i=0;i<n;i++){
      const k=(i+1)%n;
      for(let j=1;j<rows.length;j++){
        const p=rings[j-1][i],q=rings[j-1][k],r=rings[j][k],s=rings[j][i];
        const outward=V(p.x+q.x-2*cx,0,p.z+q.z-2*cz);
        const tone=1+.034*Math.sin(i*3.91);
        const a=C(color,rows[j-1][2]*tone),b=C(color,rows[j][2]*tone);
        const tex=t=>[(t.y-rows[0][0])/.064+.15,(t.z-cz+t.x*.41)/.249+.5];
        surface.face([p,q,r,s],outward,[a,a,b,b],[p,q,r,s].map(tex));
      }
      for(const j of [0,rows.length-1]) {
        const p=rings[j][i],q=rings[j][k];
        const o=V(cx,rows[j][0]-(j===0?0:dish),cz);
        const shade=C(color,rows[j][2]);
        const mid=C(color,rows[j][2]*(j===0 ? .76 : .93));
        surface.face([p,q,o],V(0,j===0?-1:1,0),[shade,shade,mid],[p,q,o].map(planeUV));
      }
    }
  }
  const hx=-.081;
  bed(wood,hx,0,.055,.126,.009,
    [[0,.003,.62],[.0016,.001,.79],[.004,0,.91],[.013,0,.86],[.015,.001,1.01],[.017,.003,1.12]],0xa15631);
  bed(forge,hx,0,.047,.109,.005,[[.016,.001,.51],[.017,.0001,.96],[.019,.0001,1.12]],0x382a28);
  bed(hone,hx,0,.045,.107,.0045,[[.0185,.001,.63],[.0195,0,.79],[.034,0,.97],[.035,.0006,1.14]],0xe9ae6f);
  bed(hone,hx,0,.04485,.1068,.0045,[[.0348,.0004,.64],[.0355,0,.73],[.0363,0,1]],0x414547);
  bed(hone,hx,0,.045,.107,.0045,[[.036,0,.82],[.0377,0,.92],[.051,0,1.01],[.0528,.00065,1.19],
    [.054,.0023,1.22],[.0543,.0031,1.03]],0x598f93,.00047);
  for(const side of [1,-1]){
    const z=.1141*side;
    bed(wood,hx,z,.047,.0069,.003,[[.0165,0,.76],[.0235,0,.98],[.025,.0013,1.1]],0x9f532e);
    for(const dx of [-.033,.033]){
      bed(brass,hx+dx,z,.0026,.0026,.0025,[[.0247,0,.7],[.0255,0,1],[.0259,.00045,1.12]],brassColor);
    }
  }

  // Turned profile. The fourth parameter progressively facets the swollen
  // striking grip into an octagon, leaving the neck and ferrule circular.
  function turn(surface,profile,color,n=24,shift=0) {
    const rings=profile.map(([z,r,q=1,e=0])=>{
      const level=[];
      for(let i=0;i<n;i++){
        const a=TAU*i/n+Math.PI/8;
        const t=(a+Math.PI/8)%(Math.PI/4)-Math.PI/8;
        const stretch=1+e*(Math.cos(Math.PI/8)/Math.cos(t)-1);
        level.push(V(r*stretch*Math.cos(a),r*stretch*Math.sin(a),z));
      }
      return level;
    });
    const length=profile.at(-1)[0]-profile[0][0];
    const tex=(i,j)=>[i/n+shift,.018+.964*(profile[j][0]-profile[0][0])/length];
    for(let j=1;j<rings.length;j++) {
      const [z0,r0,s0=1]=profile[j-1], [z1,r1,s1=1]=profile[j];
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        const p=rings[j-1][i],q=rings[j-1][k],r=rings[j][k],s=rings[j][i];
        const a=(i+.5)*TAU/n+Math.PI/8;
        const out=V(Math.cos(a)*(z1-z0),Math.sin(a)*(z1-z0),r0-r1);
        const tint=1+.055*Math.sin(i*1.07+shift*TAU);
        const c0=C(color,tint*s0),c1=C(color,tint*s1);
        const uv=[tex(i,j-1),tex(i+1,j-1),tex(i+1,j),tex(i,j)];
        if(z0===z1) {uv[2][1]+=.07;uv[3][1]+=.07;}
        surface.face([p,q,r,s],out,[c0,c0,c1,c1],uv);
      }
    }
    for(const j of [0,profile.length-1]){
      const [z,r,f=1]=profile[j];
      const o=V(0,0,z);
      const texEnd=p=>[.5+p.x/r*.45,.5+p.y/r*.45];
      for(let i=0;i<n;i++){
        const p=rings[j][i],q=rings[j][(i+1)%n];
        surface.face([p,q,o],V(0,0,j===0?-1:1),C(color,f*.88),[p,q,o].map(texEnd));
      }
    }
  }

  function chisel(x,back,yaw,width,length,gripScale,tone,seed) {
    const starts=parts.map(part=>part.p.length);
    const grip=rows=>rows.map(([z,r,f,e])=>[z*gripScale,r*gripScale,f,e]);
    turn(wood,grip([
      [0,.0127,.9],[.0008,.0146,1.08],[.0027,.01565,1.07],[.0043,.01589,.83],
      [.0117,.01596,.75],[.013,.01645,1.04,.2],[.0152,.01745,1.06,.52],
      [.024,.0197,1.05,.89],[.033,.0202,1.02,.94],[.044,.0196,.99,.94],
      [.063,.0174,.96,.93],[.078,.01488,.95,.88],[.084,.0135,.92,.62],
      [.087,.01296,.85,.17],[.088,.0128,.62],[.0888,.01231,.46],
      [.0897,.0128,1.01],[.0921,.01291,.86],[.094,.01355,1.11],
      [.0965,.01364,1.06],[.0984,.0127,.81],[.1004,.01182,.59],[.112,.0102,.65]
    ]),tone,32,seed);
    turn(forge,grip([[.0036,.01572,.51],[.0042,.01695,.99],[.005,.01717,1.25],
      [.0106,.01732],[.0115,.01695,1.18],[.012,.0161,.85]]),black);
    turn(brass,grip([[.0065,.01712,.69],[.00685,.01734],[.00852,.01743,1.23],[.009,.01719,.76]]),brassColor);
    turn(brass,grip([
      [.0986,.01243,.71],[.0991,.01323],[.1003,.01366,1.19],[.1021,.01355,1.04],
      [.10278,.01312,.62],[.10358,.01327,1.1],[.1117,.01277],[.11224,.01249,.55],
      [.11284,.01268,1.17],[.1143,.01267],[.1152,.0121,1.18],[.1155,.01067,.81]
    ]),brassColor);
    turn(forge,grip([[.11525,.0087,.55],[.116,.00993,.79],[.1178,.00987,1.12],[.1184,.0084],[.1201,.0074,.83]]),black,16);
    // Forged heel, the two bevelled long arrises and the honed cutting edge.
    const heel=.146*gripScale, top=length-.0156, start=.1194*gripScale;
    const hw=width*.5, d=gripScale*.0041;
    const rows=[
      [start,.0071*gripScale,-.0069*gripScale,.00685*gripScale,.38,.25,.72],
      [start+.0058,.00635*gripScale,-.0062*gripScale,.0062*gripScale,.41,.26,.92],
      [heel-.011,Math.max(hw*.71,.006),-d*1.32,.00597*gripScale,.53,.27,.91],
      [heel-.004,hw*.91,-d*1.12,.00555*gripScale,.58,.25,1.03],
      [heel,hw*.954,-d,.00518*gripScale,.62,.23,1.01],
      [heel+.003,hw*.962,-d,.00511*gripScale,.65,.22,.94],
      [top,hw,-d,.00393*gripScale,.676,.18,1.06],
      [length-.0014,hw,-d,-d+.00094,.88,.08,1.15],
      [length,hw-.00015,-d,-d+.00025,.966,.043,1.2]
    ];
    const slices=rows.map(([z,x,y,h,f,k])=>{
      const a=y+k*(h-y),b=y+(h-y)*.46;
      return [V(x,a,z),V(x,b,z),V(x*f,h,z),V(-x*f,h,z),
        V(-x,b,z),V(-x,a,z),V(-x*.938,y,z),V(x*.938,y,z)];
    });
    for(let j=1;j<slices.length;j++){
      for(let i=0;i<8;i++) {
        const k=(i+1)%8;
        const p=slices[j-1][i],q=slices[j-1][k],r=slices[j][k],s=slices[j][i];
        const a=TAU*i/8;
        const side=i===1||i===3||i===5||i===7;
        const surface=j<=3?forge:j>=7?polished:blade;
        const color=surface===forge ? (side?0x646875:0x495261)
          : surface===polished ? (j===8 ? 0xd4ebff : 0x96b1c2) : (side?0xd0dee0:0xb7c7d5);
        const ca=C(color,rows[j-1][6]*(j===7 ? .62 : 1)), cb=C(color,rows[j][6]);
        const tex=t=>[.5+t.x/width*.97,.01+.98*(t.z-start)/(length-start)];
        const tints=j===7 ? [ca,ca.clone().multiplyScalar(1.31),cb,cb.clone().multiplyScalar(.81)] : [ca,ca,cb,cb];
        surface.face([p,q,r,s],V(Math.cos(a),Math.sin(a),0),tints,[p,q,r,s].map(tex));
      }
    }
    const tip=V(0,-d+.00014,length);
    for(let i=0;i<8;i++) {
      const e=slices.at(-1);
      polished.face([e[i],e[(i+1)%8],tip],V(0,0,1),C(0xe2f5ff),[[0,0],[1,0],[.5,1]]);
    }
    // Solve for the resting angle from the real handle and blade vertices.
    let slope=0;
    parts.forEach((part,j)=>{
      const p=part.p;
      for(let i=starts[j];i<p.length;i+=3) {
        if(p[i+2]<length-1e-7) slope=Math.max(slope,(-d-p[i+1])/(length-p[i+2]));
      }
    });
    const pitch=Math.atan(slope);
    const c=Math.cos(pitch),s=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw);
    const rise=d*c+length*s;
    parts.forEach((part,j)=>{
      for(const a of [part.p,part.n]){
        for(let i=starts[j];i<a.length;i+=3) {
          const xx=a[i], yy=a[i+1]*c-a[i+2]*s, zz=a[i+1]*s+a[i+2]*c;
          const p=a===part.p;
          a[i]=xx*cy+zz*sy+(p?x:0);
          a[i+1]=yy+(p?rise:0);
          a[i+2]=zz*cy-xx*sy+(p?back:0);
        }
      }
    });
  }
  chisel(.003,-.134,-.024,.0381,.27,1.04,0xb7572d,.38);
  chisel(.057,-.121,.044,.0254,.246,.984,0xcb7434,.11);
  chisel(.103,-.101,.097,.013,.219,.908,0xa84322,.7);
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const {p} of parts){
    for(let i=0;i<p.length;i+=3){
      x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);
      z0=Math.min(z0,p[i+2]);z1=Math.max(z1,p[i+2]);
    }
  }
  for(const part of parts) part.build(tools,-.5*(x0+x1),-.5*(z0+z1));
  return tools;
}
