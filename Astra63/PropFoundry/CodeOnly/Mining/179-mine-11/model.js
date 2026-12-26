import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.61,.287,1];

// A freestanding pressure set. 2.46 m to the cap, 2.3 m clear at the shoes.
export function createProp() {
  // A quarter-sawn oak pattern. The Y axis always follows the log, even on the braces.
  let seed = 178822;
  const rnd = () => ((seed = (Math.imul(1664525,seed)+1013904223)>>>0) / 4294967296);
  const vary = n => n*(rnd()*2-1);
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const col = c => new THREE.Color(c);
  const tau = 2*Math.PI;
  const mat = (name,color,roughness=.76,metalness=0,options={}) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,...options});
  function grain(end) {
    if (typeof document==='undefined') return null;
    const savedSeed=seed;
    const c=document.createElement('canvas'), cx=c.getContext('2d');
    c.width=512; c.height=end?512:1536;
    cx.fillStyle='#e9dcca'; cx.fillRect(0,0,c.width,c.height);
    if(end) {
      for(let i=0;i<42;i++) {
        const r=8+13*i+vary(4);
        cx.lineWidth=2+rnd()*5;
        cx.strokeStyle=i%3?'#97593770':'#ffffd980';
        cx.beginPath();
        for(let j=0;j<=80;j++){
          const a=j/80*tau, l=r*(1+.038*Math.sin(a*4)+.027*Math.sin(a*7+.2))+vary(1.2);
          cx.lineTo(175+l*Math.cos(a),257+l*Math.sin(a)*1.13);
        }
        cx.stroke();
      }
      for(const a of [.45,2,2.4,4.15,5.3]){
        cx.beginPath();
        for(const [r,d] of [[480,0],[195,0],[201,.015],[123,.02],[210,.04],[208,.024],[480,.036]]){
          cx.lineTo(175+r*Math.cos(a+d),257+r*Math.sin(a+d));
        }
        cx.fillStyle='#572f1b99'; cx.fill();
      }
    } else {
      const knots=[[108,320],[380,980],[145,1345],[243,615]];
      for(let i=0;i<280;i++){
        const x=vary(305)+256,y=rnd()*1800-265,h=120+rnd()*1330,w=rnd()**3*12+1.3;
        cx.fillStyle=i%3===0?'#ffffda96':(i%7===1?'#723e2360':'#80513233');
        cx.beginPath();
        const phase=vary(1);
        for(let k=0;k<=100;k++){
          let t=1-Math.abs(1-k/50),z=y+t*h;
          let p=x+9*Math.sin(z/140+x/70+phase)+4*Math.sin(z/82-.2*x/42)+vary(1);
          for(const [a,b] of knots) p+=35*Math.sign(x-a)*Math.exp(-((z-b)**2/12700+(x-a)**2/3400));
          cx.lineTo(p+(k>50?1:-1)*w*Math.sin(Math.PI*t)/2,z);
        }
        cx.fill();
      }
      for(const [x,y] of knots){
        for(let r=4;r>=1;r--){
          cx.beginPath(); cx.ellipse(x,y,6*r,15*r,.11,0,tau);
          cx.strokeStyle='#693d2288'; cx.fillStyle=r===1?'#693d22c0':'#aa764a38';
          cx.lineWidth=3; cx.fill(); cx.stroke();
        }
      }
    }
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4;
    t.name=end?'Growth rings and drying checks':'Long sawn grain and knots';
    seed=savedSeed;
    return t;
  }
  const oak=mat('Hewn oak · sawn face',0xffffff,.87,0,{vertexColors:true,map:grain(false)});
  const endWood=mat('Exposed dry end grain',0xffffff,.9,0,{vertexColors:true,map:grain(true)});
  function mesh(parent,geo,material,x=0,y=0,z=0) {
    const m=new THREE.Mesh(geo,material); m.position.set(x,y,z); parent.add(m); return m;
  }
  function box(parent,m,x,y,z,w,h,d,r=.012){
    const geo=r ? new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.46,h*.46,d*.46)) : new THREE.BoxGeometry(w,h,d);
    return mesh(parent,geo,m,x,y,z);
  }
  function pin(parent,m,x,y,z,r,len,sides=8,axis='z'){
    const o=mesh(parent,new THREE.CylinderGeometry(r*.97,r,len,sides),m,x,y,z);
    if(axis==='z')o.rotation.x=Math.PI/2;
    if(axis==='x')o.rotation.z=-Math.PI/2;
    return o;
  }
  function surface(parent,m){
    const pos=[],uv=[],rgb=[];
    function tri(a,b,c,tint,p=[0,0],q=[1,0],r=[1,1]){
      pos.push(...a,...b,...c); uv.push(...p,...q,...r);
      for(const v of Array.isArray(tint)?tint:[tint,tint,tint])rgb.push(v.r,v.g,v.b);
    }
    function done(){
      if(!pos.length)return;
      const g=new THREE.BufferGeometry();
      for(const [k,data,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])
        g.setAttribute(k,new THREE.Float32BufferAttribute(data,n));
      g.computeVertexNormals(); return mesh(parent,g,m);
    }
    return {tri,done};
  }
  function span(parent,A,B,N=[0,0,1]){
    const a=V(...A),b=V(...B),v=b.clone().sub(a),L=v.length(),n=V(...N);
    v.normalize(); if(Math.abs(n.dot(v))>.997)n.set(0,1,0);
    const u=v.clone().cross(n).normalize(),w=u.clone().cross(v);
    const p=new THREE.Group(); p.position.lerpVectors(a,b,.5);
    p.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u,v,w));
    parent.add(p); return [p,L];
  }
  function timber(parent,A,B,W,D,tone,N=[0,0,1]){
    const [p,L]=span(parent,A,B,N),x=W*.5,z=D*.5,b=Math.min(.036,x*.17,z*.17,L*.09);
    const body=surface(p,oak),cuts=surface(p,endWood), base=col(tone);
    const outline=[[-x,-z+b],[-x+b,-z],[x-b,-z],[x,-z+b],[x,z-b],[x-b,z],[-x+b,z],[-x,z-b]];
    const levels=[0,b*.6,L*.39,L*.73,L-b*.6,L];
    const rings=levels.map((l,i)=>outline.map(([u,v])=>{
      const e=(i===0||i===5)?-b*.5:vary(b*.16);
      return [u+Math.sign(u)*e,l-L*.5,v+Math.sign(v)*e];
    }));
    for(let k=0;k<8;k++){
      const j=(k+1)%8, off=rnd()*.4;
      for(let i=0;i<levels.length-1;i++){
        const a=rings[i][k],b=rings[i][j],c=rings[i+1][j],d=rings[i+1][k];
        const f=base.clone().multiplyScalar((k%2?1:1.15)*(i===0||i===4?1.09:1));
        const u0=off,u1=off+(k%2?.78:.12),v0=levels[i]/Math.max(L,1.4),v1=levels[i+1]/Math.max(L,1.4);
        body.tri(a,d,c,f,[u0,v0],[u0,v1],[u1,v1]); body.tri(a,c,b,f,[u0,v0],[u1,v1],[u1,v0]);
      }
      for(const t of [0,5]){
        const u=rings[t][t?j:k], v=rings[t][t?k:j];
        cuts.tri([0,u[1],0],u,v,base.clone().multiplyScalar(1.22),[.5,.5],[.5+u[0]/W,.5+u[2]/D],[.5+v[0]/W,.5+v[2]/D]);
      }
    }
    body.done(); cuts.done(); return p;
  }
  const root=new THREE.Group();
  const blue=mat('Oil-blued wrought iron',0x34444b,.56,.63);
  const teal=mat('Foundry green · worn enamel',0x315e5a,.45,.36);
  const steel=mat('Pewter-gray forged heads',0xa5a196,.47,.61);
  const brass=mat('Ochre bronze washers',0xc98439,.47,.54);
  const red=mat('Red lead primer',0xaf492d,.67,.25);
  const wood=mat('Adze marks and split shadows',0x654126,.89);
  const wedge=mat('Driven wedges · heartwood',0xc08550,.84);
  const bands=mat('Painted split collars',0xffffff,.47,.55,{vertexColors:true});
  const wash=mat('Worn limewash and pit red',0xffffff,.88,0,{vertexColors:true,map:oak.map});
  function screw(parent,x,y,z,r,S){
    if(S>0)pin(parent,blue,x,y,0,r*.59,z*2,8);
    pin(parent,blue,x,y,z,r*1.29,.022,14);
    pin(parent,brass,x,y,z+.012*S,r*1.04,.022,14);
    pin(parent,steel,x,y,z+.034*S,r*.73,.041,6);
  }

  // Profile a plate in the XY plane. The reverse side uses the same wrought pattern.
  function plate(parent,m,points,X,Y,Z,S=1,T=.03,b=.007){
    const path=new THREE.Shape();
    points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y)); path.closePath();
    const geo=new THREE.ExtrudeGeometry(path,{depth:T,bevelSegments:1,bevelSize:b,bevelThickness:b});
    const o=mesh(parent,geo,m,X,Y,Z);
    if(S===-1)o.rotation.y=Math.PI;
    return o;
  }
  function pillar(A,B,s){
    const [p,L]=span(root,A,B);
    // Hewn on alternate faces, with sapwood left on the narrow sides.
    const outline=[[-.97,-.34],[-.76,-.79],[-.49,-.98],[.48,-.98],[.84,-.74],[1,-.36],
      [1,.41],[.83,.78],[.48,1],[-.49,1],[-.86,.76],[-.98,.4]];
    const sid=surface(p,oak),band=surface(p,bands),paint=surface(p,wash);
    function shell(surface,from,to,e0,e1,tone,irregular=0,shade=1){
      const r=(y,a)=>.226-y*.014+a;
      const rings=[from,to].map((t,j)=>outline.map(([x,z],i)=>{
        let y=t+irregular*Math.sin(i*3.14*.55+j*1.45);
        const R=r(y,j?e1:e0);
        return [x*R,y-L*.5,z*R];
      }));
      const tint=col(tone);
      for(let k=0;k<outline.length;k++){
        const j=(k+1)%outline.length;
        const a=rings[0][k],b=rings[0][j],c=rings[1][j],d=rings[1][k];
        const u=k*.32;
        const color=tint.clone().multiplyScalar((surface===sid?[1.02,.86,1,.91,1.14,.98][k%6]:1)*shade);
        const uv0=[u,from/L],uv1=[u+.31,from/L],uv2=[u+.31,to/L],uv3=[u,to/L];
        surface.tri(a,d,c,color,uv0,uv3,uv2);surface.tri(a,c,b,color,uv0,uv2,uv1);
      }
    }
    shell(sid,0,L,0,0,s===1?0xbf7f45:0xb47743);
    shell(paint,.279,.779,.002,.003,0xf4e4bc,.014);
    shell(paint,.54,.705,.005,.005,0xc2462c,.007);
    for(const [h,w,c] of [[.078,.153,0x304343],[.271,.104,0x436660],[.84,.052,0x42474a],[1.56,.102,0x384446],[L-.214,.144,0x325854],[L-.058,.068,0x384446]]){
      const a=h-w*.5,b=h+w*.5;
      shell(band,a-.014,a,-.006,.021,c,0,.72);
      shell(band,a,b,.021,.021,c);
      shell(band,b,b+.014,.021,-.006,c,0,1.29);
      for(const sign of [-1,1])if(w>.067){
        const x=sign*(.245-h*.014);
        pin(p,blue,x,h-L*.5,0,.047,.023,12,'x');
        pin(p,steel,x+sign*.016,h-L*.5,0,.032,.036,6,'x');
      }
    }
    sid.done(); paint.done(); band.done();
    for(const face of [-1,1]){
      box(p,blue,0,-L*.5+.17,.237*face,.141,.272,.028,.012);
      screw(p,0,-L*.5+.265,.251*face,.042,face);
      // Painted-over adze nicks and a narrow heart check.
      for(const [x,y,len] of [[-.041,1.13,.227],[.034,.919,.097],[.057,1.71,.152],[-.017,.425,.084]]){
        const z=(.23-y*.014)*face;
        plate(p,wood,[[0,0],[.007,len*.5],[.004,len],[.021,len*.39]],x,y-L*.5,z,face,.001,.0006);
      }
    }
    return p;
  }

  // Each upright stands on its own sleeper. The bent is open at ground level.
  for(const s of [-1,1]){
    const x=1.382*s;
    timber(root,[x,.096,-.715],[x,.096,.715],.489,.192,0x92603b,[0,1,0]);
    box(root,blue,x,.202,0,.525,.042,.64,.013);
    box(root,teal,x,.227,0,.476,.041,.543,.01);
    for(const t of [-1,1]){
      box(root,blue,x,.094,t*.527,.511,.188,.097,.014);
      for(const a of [-1,1]) {
        pin(root,steel,x+a*.157,.203,t*.529,.036,.042,6,'y');
        pin(root,steel,x+a*.168,.228,t*.287,.03,.037,6,'y');
      }
    }
    pillar([x,.224,0],[s*1.118,2.475,0],s);
    const knee=timber(root,[s*1.172,1.592,0],[s*.417,2.479,0],.246,.33,0xd1965a);
    for(const t of [-1,1]) {
      const shape=[[.052,.121],[.173,.055],[.154,-.037],[.034,-.152],[-.173,-.125],[-.173,-.043],[-.082,.091]];
      const X=s*1.049, Y=1.758;
      plate(root,blue,shape.map(([x,y])=>[x*s*t,y]),X,Y,t*.195,t,.04,.012);
      screw(root,s*1.126,1.753,t*.243,.043,t);
      screw(root,s*.945,1.724,t*.243,.034,t);
      plate(root,teal,[[.152,.103],[.072,.137],[-.097,.097],[-.132,-.01],[.034,-.162],[.15,-.101]]
        .map(([x,y])=>[x*s*t,y]),s*.569,2.439,t*.221,t,.033);
      screw(root,s*.65,2.364,t*.262,.037,t);
      screw(root,s*.525,2.53,t*.263,.048,t);
    }
    // Corbels and keys below the cap. The wedges lock the sloping post heads.
    timber(root,[s*.84,2.41,0],[s*1.453,2.41,0],.17,.422,0xa56b37);
    plate(root,wedge,[[-.374,0],[.347,0],[.341,.079],[-.359,.035]],s*1.125,2.434,-.201,1,.408);
    for(const face of [-1,1]){
      // Stepped outline of the forged T fishplate, including its raised central rib.
      const cheek=[[0,-.371],[.084,-.317],[.095,-.101],[.136,-.066],[.286,-.066],[.331,.01],
        [.286,.092],[.112,.092],[.085,.151],[-.092,.151],[-.117,.092],[-.286,.092],
        [-.331,.01],[-.286,-.066],[-.139,-.066],[-.09,-.124],[-.08,-.317]];
      const cx=s*1.129;
      plate(root,blue,cheek,cx,2.596,.245*face,face,.032,.011);
      plate(root,teal,cheek.map(([x,y])=>[x*.91,y*.906]),cx,2.596,.286*face,face,.008,.004);
      box(root,blue,cx,2.54,.31*face,.03,.235,.023,.009);
      for(const [dx,dy] of [[-.238,.008],[.238,.008],[0,.053],[0,-.269]])
        screw(root,cx+dx,2.596+dy,.299*face,.049,face);
    }
  }
  // Continuous 3.46 m cap and iron end hoops.
  timber(root,[-1.73,2.66,0],[1.73,2.66,0],.392,.497,0xcb884a);
  for(const s of [-1,1]){
    box(root,blue,s*1.57,2.657,0,.096,.419,.531,.017);
    box(root,red,s*1.498,2.662,0,.03,.407,.513,.008);
    for(const t of [-1,1]) screw(root,1.57*s,2.668,.27*t,.035,t);
  }
  // Pit boards follow the drive (+Z). Their slightly staggered cut ends and opposing
  // pairs of tapered packing pieces follow the irregular roof in a timbered heading.
  for(let i=-4;i<=4;i++){
    const x=i*.362,off=vary(.067);
    const l=.565+vary(.06), r=.546+vary(.07);
    const tone=[0x8d5a33,0xa46a3f,0xc48b50,0xb07942][(i+5)%4];
    timber(root,[x,2.948,-l+off],[x,2.948,r+off],.339,.179,tone,[0,1,0]);
    for(const s of [-1,1]){
      pin(root,blue,x,3.036,s*.166,.025,.022,7,'y');
    }
    if(i===3||i===-3||i===0){
      const shape=[[-.198,0],[.212,0],[.207,.1],[-.193,.021]];
      plate(root,wedge,shape,x-.029,3.037,-.124,1,.236,.006);
      plate(root,wood,shape.map(([a,b])=>[a,.126-b]),x+.007,3.036,-.127,1,.243,.006);
    }
  }
  // Keep draw calls independent of the number of bolts and pieces of joinery.
  const batches=new Map(),out=new THREE.Group();
  root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++)if(pos.getY(i)<0)pos.setY(i,0);
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(g);
  });
  for(const [material,parts] of batches) {
    const o=mesh(out,mergeGeometries(parts),material); o.name=material.name;
  }
  return out;
}
