import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.291,.404,1];

// A failed mine set, one post shorn, one settling on its shoe.
export function createProp() {
  // A quarter-sawn oak pattern. The Y axis always follows the log, even on the braces.
  let seed = 437117;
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
  const iron=mat('Bruised blue iron',0x3c4e55,.64,.5);
  const rust=mat('Russet corrosion',0x995138,.77,.26);
  const malachite=mat('Weathered green enamel',0x40605b,.66,.34);
  const nail=mat('Dull iron fixings',0x97958a,.55,.56);
  const bronze=mat('Ochre oxidised washers',0xc28144,.5,.42);
  const split=mat('Fresh split fibres',0xffffff,.9,0,{vertexColors:true,map:oak.map});
  const check=mat('Deep checks in the sapwood',0x582f1a,.91);
  const debris=mat('Shard-spalled slate and ironstone',0xffffff,.95,0,{vertexColors:true});

  function bolt(g,x,y,z,d=1,r=.052){
    pin(g,rust,x,y,z,r*1.19,.016,11);
    pin(g,bronze,x,y,z+d*.01,r*.97,.024,12);
    pin(g,nail,x,y,z+d*.034,r*.65,.041,6);
  }
  // Each splinter has two hewn side faces and a lighter exposed tilt plane.
  function splinter(geo,x,y,z,w,h,d,sx,sz,tone){
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],f=[x-w/2,y,z+d/2];
    const tip=[x+sx,y+h,z+sz],q=[x+sx+w*.132,y+h*.84,z+sz+d*.12];
    const dark=col(tone).multiplyScalar(.51),mid=col(tone),bright=col(0xffda8c);
    geo.tri(a,b,c,dark);geo.tri(a,c,f,dark);
    geo.tri(a,tip,b,[dark,mid,mid],[.11,0],[.27,.8],[.4,0]);
    geo.tri(b,tip,q,[mid,bright,mid]);
    geo.tri(b,q,c,[dark,mid,mid],[.65,.1],[.84,.86],[.87,.1]);
    geo.tri(c,q,f,[mid,bright,dark],[.42,0],[.35,.67],[.25,0]);
    geo.tri(f,q,tip,[dark,mid,bright],[.19,0],[.3,.72],[.26,.84]);
    geo.tri(f,tip,a,[mid,mid,dark],[.24,0],[.35,.79],[.45,0]);
  }
  // B marks the fracture plane. The longer outer slivers follow the tensile side.
  function snapped(A,B,W,D,tone,h,N=[0,0,1]){
    const [p,L]=span(root,A,B,N), cut=L/2-h*.29;
    timber(p,[0,-L*.5,0],[0,cut,0],W,D,tone);
    const chips=surface(p,split);
    const U=5,J=3;
    for(let k=0;k<U;k++)for(let j=0;j<J;j++){
      const x=W*((k+.5)/U-.5),z=D*((j+.5)/J-.5);
      const l=h*(.23+rnd()**1.4*.79+(k===4?.18:0));
      splinter(chips,x,cut-.047,z,W/U*1.08,l+.047,D/J*1.05,x*.37+vary(W*.14),z*.23+vary(D*.13),
        [0xd78940,0xeeb061,0xcb8546,0xe9a453,0xd5934a][(j+2*k)%5]);
    }
    for(let j=0;j<7;j++){
      const s=j%2?1:-1,t=rnd()*.71-.36;
      splinter(chips,W*t,cut-Math.min(.16,L*.22),s*D*.464,W*.082,h*(.94+rnd()*.46),D*.076,
        vary(.1),s*D*.23,tone);
    }
    chips.done();
    for(const s of [-1,1]){
      const marks=surface(p,matCheck);
      for(let i=0;i<4;i++){
        const x=W*vary(.32), y=cut-.03,z=s*(D*.5+.004),l=Math.min(L*.5,h*(.54+rnd()*.91));
        const a=[x-.008,y,z], b=[x+.005,y,z],c=[x-.015,y-l*.54,z],d=[x-.031,y-l,z];
        marks.tri(a,b,c,col(0x69361d)); marks.tri(c,b,d,col(0x7e3d1a));
      }
      marks.done();
    }
    return {p,L,cut,W,D};
  }
  const matCheck=mat('Hairline checking',0xffffff,.93,0,{vertexColors:true,side:THREE.DoubleSide});
  function band(t,y,h,m=iron){
    const {p,W,D}=t;
    box(p,m,0,y,0,W+.037,h,D+.035,.014);
    for(const s of [-1,1]){
      bolt(p,0,y,s*(D/2+.019),s,Math.min(.049,h*.32));
      pin(p,nail,s*(W/2+.019),y,0,.031,.03,6,'x');
    }
  }
  // A slipped strap curling forward from the broken stock.
  function curl(t,y){
    const {p,W,D}=t, r=D*.5+.028;
    const section=new THREE.Shape();
    section.moveTo(r-.028,0);
    section.lineTo(r-.028,.173);
    section.bezierCurveTo(r-.026,.314,r+.234,.314,r+.254,.158);
    section.lineTo(r+.29,-.118);
    section.lineTo(r+.319,-.115);
    section.lineTo(r+.281,.169);
    section.bezierCurveTo(r+.257,.36,r,.36,r,.173);
    section.lineTo(r,0);section.closePath();
    const geo=new THREE.ExtrudeGeometry(section,{depth:.115,bevelSegments:1,bevelSize:.004,bevelThickness:.004,curveSegments:8});
    const o=mesh(p,geo,iron,W*.19,y,0);
    o.rotation.y=-Math.PI*.5;
    bolt(p,0,y+.084,r,1,.04);
    pin(p,rust,0,y-.037,r+.294,.043,.035,12);
    pin(p,check,0,y-.037,r+.316,.028,.014,12);
  }

  // Broken left leg, right foot and the fanned remains of a fallen set.
  timber(root,[-1.53,.08,-.56],[-1.362,.08,.671],.467,.157,0x835134,[0,1,0]);
  timber(root,[1.46,.085,-.771],[1.302,.085,.446],.498,.165,0x744b32,[0,1,0]);
  const low=snapped([-1.43,.123,.13],[-1.686,.998,.104],.405,.441,0x9f643c,.372);
  band(low,-.307,.155,malachite);
  band(low,.178,.084,rust);
  curl(low,.078);
  const right=snapped([1.36,.135,-.093],[1.011,1.852,-.135],.395,.442,0xb97945,.568);
  band(right,-.749,.184,malachite);band(right,.381,.135);
  // Frayed lime-wash datum with a pit-red stripe.
  const cream=mat('Limewashed marker',0xeee1bb,.93,0,{map:oak.map});
  const red=mat('Faded vermilion',0xc15132,.83,0,{map:oak.map});
  box(right.p,cream,0,-.43,0,.404,.39,.451,.028);
  box(right.p,red,0,-.425,0,.409,.124,.455,.019);
  box(right.p,iron,0,-.196,0,.422,.062,.468,.015);
  curl(right,.329);
  const cap=snapped([1.536,1.674,.176],[-.293,.266,.427],.36,.397,0xc28246,.36);
  band(cap,-cap.L*.5+.134,.126);band(cap,.38,.132,malachite);
  const rest=snapped([-1.824,.841,-.063],[-.463,.32,.264],.375,.374,0xac6c3a,.35);
  band(rest,-rest.L*.5+.12,.115);band(rest,.314,.12);
  // The knee brace is still wedged in the surviving triangle.
  const brace=timber(root,[1.327,.731,.126],[.307,.796,.251],.196,.213,0x965a36);
  for(const y of [-.367,.297]) bolt(brace,0,y,.117);
  // Retained square fishplate on the lintel, sheared free on one side.
  const cheek=new THREE.Shape();
  cheek.moveTo(-.146,-.237); cheek.lineTo(-.146,.132); cheek.lineTo(-.064,.25);
  cheek.lineTo(.084,.23); cheek.lineTo(.151,.157); cheek.lineTo(.151,-.233);cheek.closePath();
  const plate=new THREE.ExtrudeGeometry(cheek,{depth:.034,bevelSegments:1,bevelThickness:.008,bevelSize:.007});
  const panel=mesh(cap.p,plate,malachite,0,-.694,.197);panel.rotation.z=.14;
  for(const [x,y] of [[-.072,-.813],[.073,-.784],[-.046,-.537]])bolt(cap.p,x,y,.245);
  // Crushed lagging and a detached lower fragment of the opposite leg.
  const front=snapped([-1.143,.173,.934],[.424,.277,.684],.268,.25,0xbb7c44,.389);
  band(front,-front.L*.5+.137,.122,iron);
  const back=snapped([1.596,.779,-.552],[-.335,.457,-.817],.288,.308,0x825335,.356);
  band(back,.361,.151,rust);
  snapped([-.613,.111,-.97],[-1.323,1.386,-.212],.26,.19,0x895130,.244);
  snapped([-.373,.305,-1.02],[.43,1.368,-.28],.248,.164,0x946341,.25);
  timber(root,[-1.81,.139,-.581],[-.25,.486,-.714],.165,.276,0x774c32);
  timber(root,[.788,.174,-.994],[1.685,.614,-.29],.184,.296,0x93562d);
  const pile=surface(root,debris);
  function spall(x,y,z,w,h,d,tone,lean=0){
    const color=col(tone), a=vary(.52),N=6+Math.floor(rnd()*3);
    const foot=[],edge=[],roof=[];
    for(let j=0;j<N;j++){
      const t=j/N*tau+a+vary(.117),p=w*Math.cos(t)*.5,q=d*Math.sin(t)*.5;
      foot.push([x+p*.83,y,z+q*.87]);
      edge.push([x+p,y+h*(.288+rnd()*.282),z+q]);
      roof.push([x+p*(.45+rnd()*.38)+lean,y+h*(.76+rnd()*.21),z+q*.728]);
    }
    for(let i=0;i<N;i++){
      const j=(i+1)%N;
      const f=k=>color.clone().multiplyScalar(k+vary(.063));
      pile.tri([x,y,z],foot[i],foot[j],f(.47));
      pile.tri(foot[i],edge[i],foot[j],f(.78));pile.tri(foot[j],edge[i],edge[j],f(.82));
      pile.tri(edge[i],roof[i],roof[j],f(.95));pile.tri(edge[i],roof[j],edge[j],f(1));
      pile.tri([x+lean,y+h,z],roof[j],roof[i],f(1.18));
    }
  }
  const tints=[0x686968,0x827d73,0x565c62,0x767980,0x886f5b,0x83827b];
  spall(-.332,0,-.354,1.698,.785,1.318,0x50575b,-.103);
  spall(-.7,.408,-.352,1.054,.642,1.117,0x747673,.127);
  spall(-.161,.579,-.522,1.065,.738,1.028,0x878379,-.147);
  spall(-.084,1.089,-.597,.488,.35,.604,0x6e7270,-.074);
  spall(.729,0,-.45,1.339,.807,1.14,0x636465,.091);
  spall(.526,.617,-.466,.882,.48,.897,0x726f69,-.064);
  spall(-1.438,0,-.448,.842,.652,.911,0x66696d,.106);
  spall(1.596,0,-.344,.882,.743,1.094,0x6d6c65,-.05);
  spall(.766,0,.26,.933,.53,.924,0x5d666a,-.104);
  spall(-.618,0,.402,.799,.56,.561,0x6b6b64,-.127);
  spall(-.799,.387,.219,.514,.369,.603,0x85837b,-.097);
  spall(-1.176,0,.635,.611,.403,.542,0x646568,-.045);
  spall(.62,0,.642,.512,.317,.592,0x817d72,-.067);
  for(let i=0;i<46;i++){
    const a=tau*i/46, x=1.87*Math.cos(a)+vary(.17),z=.913*Math.sin(a)+vary(.19);
    const d=.097+rnd()**2*.315;
    spall(x,0,z,d*1.279,d*(.62+rnd()*.45),d,tints[i%6],vary(.024));
  }
  pile.done();
  // Bright torn laths cut across the charcoal-colored spoil.
  for(const [x,z,dx,dz,w] of [[-.438,1.141,.334,-.064,.07],[-.747,1.222,.273,-.072,.048],
    [.427,.988,.325,.152,.056],[.771,.861,.279,-.105,.061],[1.653,.432,-.2,.326,.07],
    [-1.827,.62,.37,.204,.052],[-1.656,.55,.233,.025,.063],[-1.75,.85,.267,.096,.043],[.215,-1.196,.52,.095,.064]]){
    const [p,L]=span(root,[x,.022,z],[x+dx,.019,z+dz],[0,1,0]);
    const chip=surface(p,split);
    splinter(chip,0,-L/2,0,w,L,.038,vary(.072),0,0xe3a45a);
    chip.done();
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
