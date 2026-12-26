import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.36,.237,1];

// Hillside adit. +Z faces the haul road. Opening about 2.06 × 2.47 m behind the knee braces.
export function createProp() {
  // A quarter-sawn oak pattern. The Y axis always follows the log, even on the braces.
  let seed = 410219;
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
  const basalt=mat('Slate · fractured edges',0xffffff,.94,0,{vertexColors:true});
  const iron=mat('Blued cast iron',0x40535d,.52,.58);
  const tie=mat('Creosoted tunnel lining',0x45352e,.93);
  const salt=mat('Hammer face · warm nickel',0xe6bf7d,.9);
  const oxide=mat('Weathered red oxide flashing',0xa34330,.58,.26);
  const seam=mat('Rolled copper lip',0xca7241,.45,.58);
  const bronze=mat('Brushed brass fittings',0xe2a54f,.38,.6);
  const steel=mat('Rail head and forged fasteners',0x95a1a0,.45,.63);
  const teal=mat('Deep green vitreous enamel',0x1c5756,.42,.25);
  const graphite=mat('Iron oxide in shaded joints',0x263032,.63,.38);
  const root=new THREE.Group();

  // Split bedding planes and hand-cleaved faces. Tuck the foundation into the host hillside.
  const stone=surface(root,basalt);
  function ledge(x,y,z,w,h,d,colour,lean=.05,tilt=.05,twist=0) {
    const p=col(colour);
    const shape=[[-1,-.53],[-.65,-.96],[.32,-1],[.85,-.81],[1,-.3],[.96,.64],[.43,1],[-.58,.92],[-.96,.6]]
      .map(([a,b])=>[a+vary(.055),b+vary(.06),vary(.10)]);
    const rings=[[0,.81],[.15,1],[.78,.97],[1,.74]].map(([v,r],i)=>shape.map(([a,b,s])=>{
      const u=a*r*w/2+vary(.024),q=b*r*d/2+vary(.03);
      let X=x+u*Math.cos(twist)-q*Math.sin(twist)+v*lean;
      const Y=Math.max(0,y+h*(v+(i===0?0:i===3?s*.45:s))+u*tilt*(i||y>.01?1:0));
      if(Math.abs(x)>=1.7 && Y<2.93)X=Math.sign(x)*Math.max(Math.abs(X),1.632-Y*.105);
      return [X,Y,
        z+u*Math.sin(twist)+q*Math.cos(twist)-v*.05];
    }));
    for(let k=0;k<shape.length;k++){
      const j=(k+1)%shape.length, shade=1+vary(.08);
      for(let i=0;i<3;i++){
        const a=rings[i][k],b=rings[i][j],c=rings[i+1][j],e=rings[i+1][k];
        const f=p.clone().multiplyScalar([.61,.94,1.15][i]*shade);
        stone.tri(a,e,c,f);stone.tri(a,c,b,f.clone().multiplyScalar(1+vary(.06)));
      }
      stone.tri([x,y,z],rings[0][k],rings[0][j],p.clone().multiplyScalar(.62));
      stone.tri([x+lean,y+h,z-.05],rings[3][j],rings[3][k],p.clone().multiplyScalar(1.16+vary(.05)));
    }
  }
  const stoneTints=[0x716c68,0x797872,0x808282,0x6b7478,0x777774,0x8a8275,0x7d7871];
  for(const s of [-1,1]){
    ledge(s*2.14,0,-.6,1.78,1.75,3.12,0x555b5f,-s*.13,.07*s);
    ledge(s*2.05,1.19,-.67,1.62,1.84,2.88,0x686968,-s*.24,-.09*s);
    ledge(s*2.39,0,.18,1.52,1.1+(s+1)*.18,1.94,0x70797c,-.21*s,.06*s,-.08*s);
    ledge(s*2.28,s>0?.85:.65,.18,1.3,1.31,1.67,s>0?0x797872:0x697173,-.24*s,-.26*s,.07);
    ledge(s*2.04,s>0?1.72:1.45,-.16,1.24,1.2,1.98,0x7e7e78,-.17*s,-.17*s,-.14*s);
    ledge(s*1.76,2.37,-.28,1.5,s>0?1.13:1.4,2.05,0x928776,-.34*s,-.15*s,.11*s);
    ledge(s*2.41,0,-1.34,1.36,1.26,1.57,0x62666a,-.18*s,.07*s,.08);
    ledge(s*2.27,.98,-1.28,1.19,1.19,1.4,0x797975,-.1*s,-.04*s,.17*s);
    ledge(s*1.84,2.03,-1.2,1.44,1.62,1.63,0x797f80,-.43*s,-.35*s,.14*s);
    ledge(s*2.1,0,1.02,.94,.79,.85,0x788082,-.14*s,-.12*s,s*.24);
    for(let i=0;i<9;i++){
      const a=i*1.54/8+.1, r=.18+.31*rnd();
      ledge(s*(1.72+1.26*Math.sin(a)),0,.5+.99*Math.cos(a)+vary(.18),
        r*1.19,r*(.57+rnd()*.46),r,stoneTints[(i+1)%7],.025,vary(.18),a);
    }
  }
  ledge(0,2.83,-.71,3.29,1.05,2.65,0x616568,.07,-.09,.02);
  ledge(-.57,3.26,-.23,2.32,.86,1.95,0x8a887d,-.16,-.135,-.02);
  ledge(.89,3.26,-.45,1.78,.73,1.92,0x7d8181,-.15,-.14,.08);
  ledge(-.27,3.32,-1.36,2.9,.88,1.68,0x777b7b,.19,.07,-.05);
  ledge(-.54,3.87,-.62,1.26,.8,1.47,0x928979,.17,-.09,.23);
  ledge(.81,3.89,-1.16,1.43,.39,1.12,0x8b8579,.04,-.12,.04);
  const rocks=stone.done();
  const probe=new THREE.Raycaster();
  function bed(x,z){
    probe.set(V(x,6,z),V(0,-1,0));
    return probe.intersectObject(rocks,false)[0]?.point.y;
  }

  // 600 mm clear gauge. Ends of the short built-in mine way lie on Z = ±2 m.
  for(let j=0;j<8;j++){
    const z=1.77-j*.5;
    timber(root,[-.672,0.048,z],[.672,.048,z],.155,.096,j<3?0x946542:0x70503a,[0,1,0]);
    for(const s of [-1,1]){
      box(root,iron,s*.321,.104,z,.21,.021,.13,0);
      pin(root,j<3?steel:iron,s*.394,.132,z,.023,.045,6,'y');
    }
  }
  for(const s of [-1,1]){
    box(root,iron,s*.321,.122,0,.105,.026,4,.006);
    box(root,iron,s*.321,.151,0,.021,.054,4,0);
    box(root,steel,s*.321,.182,0,.042,.033,4,.006);
  }

  function rivet(parent,x,y,z,direction=1,big=true){
    const r=big?.061:.04;
    pin(parent,graphite,x,y,z,r,.024,12);
    pin(parent,big?steel:bronze,x,y,z+.02*direction,r*.68,.046,6);
  }
  // Receding service sets, darkened pit boards between the frames.
  for(const s of [-1,1]){
    for(let k=0;k<11;k++){
      const y=.121+k*.24;
      const b=box(root,tie,s*(1.589-y*.106),y,-.72,.11,.236,2.68,.014);
      b.rotation.z=s*.106;
    }
  }
  for(let i=-4;i<=4;i++)box(root,tie,i*.296,2.78,-.72,.292,.17,2.68,.017);
  for(const [z,t] of [[-1.77,0x8c5835],[-.53,0x805637],[.49,0x99633c]]){
    timber(root,[-1.57,2.64,z],[1.57,2.64,z],.31,.272,t);
    for(const s of [-1,1]){
      const post=timber(root,[s*1.395,.008,z],[s*1.136,2.52,z],.27,.273,t);
      for(const y of [-1.04,1.07]){
        box(post,iron,0,y,0,.291,.113,.299);
        for(const a of [-1,1])rivet(post,0,y,a*.147,a,false);
      }
      timber(root,[s*1.22,1.88,z],[s*.62,2.54,z],.185,.228,t);
    }
  }
  const cap=timber(root,[-1.921,2.913,.94],[1.921,2.913,.94],.428,.52,0xd69454);
  for(const s of [-1,1]){
    const post=timber(root,[s*1.493,.024,.94],[s*1.201,2.729,.94],.385,.464,s===1?0xc2854c:0xbd7b41);
    box(post,iron,0,-1.192,0,.434,.34,.514,.023);
    box(post,graphite,0,-1.283,0,.457,.091,.532);
    box(post,oxide,0,-1.022,0,.446,.068,.528);
    for(const a of [-1,1]){
      for(const y of [-1.15,.986])rivet(post,a*.102,y,.255);
      pin(post,steel,a*.216,-1.16,0,.054,.048,6,'x');
    }
    for(const y of [-.7,.984]){
      box(post,iron,0,y,0,.414,.152,.494);
      if(y<0)rivet(post,0,y,.249);
    }
    box(post,oxide,0,.897,0,.403,.038,.487,.006);
    const brace=timber(root,[s*1.18,1.948,.934],[s*.474,2.728,.934],.25,.331,0xb27543);
    for(const y of [-.35,.34])rivet(brace,0,y,.168);
    // Forged dogs bridge the lintel and each jamb. Hand-bent ends wrap both front corners.
    box(root,iron,s*1.219,2.799,1.215,.22,.649,.058,.019);
    box(root,iron,s*1.312,2.896,1.229,.585,.139,.06,.018);
    for(const [x,y] of [[1.219,3.01],[1.219,2.63],[1.506,2.9],[1.113,2.9]])rivet(root,s*x,y,1.266);
    box(root,iron,s*1.731,2.92,.94,.11,.456,.559,.016);
    rivet(root,s*1.731,2.92,1.223,1,false);
    timber(root,[s*1.758,2.68,.4],[s*1.758,3.204,1.395],.147,.156,0x945d3c,[0,1,0]);
  }
  // Small sheet-metal brow. Folded seams and turned-down drip edge.
  const hood=new THREE.Group(); root.add(hood);
  hood.position.set(0,3.259,.909); hood.rotation.x=.147;
  timber(hood,[-2.027,0,0],[2.027,0,0],.155,1.091,0x935634);
  box(hood,oxide,0,.088,0,4.19,.055,1.214,.018);
  box(hood,oxide,0,.028,.595,4.19,.162,.057,.016);
  box(hood,seam,0,-.046,.619,4.21,.04,.05,.009);
  for(let i=-5;i<=5;i++){
    box(hood,seam,i*.411,.128,0,.032,.044,1.204,.012);
    pin(hood,bronze,i*.411,.047,.627,.027,.018,8);
  }
  // Enamelled guild badge. Crossed pick and single-faced hammer in relief.
  function plaquette(m,r,z,h){
    const path=new THREE.Shape();
    path.moveTo(-r*.67,r*.7); path.lineTo(0,r*.99); path.lineTo(r*.67,r*.7);
    path.lineTo(r*.67,-r*.1);
    path.quadraticCurveTo(r*.55,-r*.63,0,-r);
    path.quadraticCurveTo(-r*.55,-r*.63,-r*.67,-r*.1); path.closePath();
    const g=new THREE.ExtrudeGeometry(path,{depth:h,bevelSegments:1,bevelThickness:.012,bevelSize:.011,curveSegments:5});
    mesh(root,g,m,0,2.804,z);
  }
  plaquette(iron,.45,1.225,.061); plaquette(bronze,.402,1.296,.018); plaquette(teal,.365,1.321,.018);
  for(const s of [-1,1]){
    const g=new THREE.Group(); root.add(g); g.position.set(0,2.805,1.36+.018*s);
    g.rotation.z=.806*s;
    box(g,bronze,0,-.014,0,.044,.473,.036,.012);
    if(s===1){
      box(g,bronze,0,.173,0,.18,.067,.054,.01);
      box(g,salt,.078,.173,0,.034,.084,.066,.01);
    }else {
      const arch=new THREE.Shape();
      arch.moveTo(-.175,.122); arch.quadraticCurveTo(0,.31,.175,.122); arch.quadraticCurveTo(0,.183,-.175,.122);
      mesh(g,new THREE.ExtrudeGeometry(arch,{depth:.03,bevelThickness:.005,bevelSize:.004,bevelSegments:1,curveSegments:9}),bronze,0,0,-.012);
    }
  }
  // Scrub clinging to a few rock clefts, keeping the tramway clear.
  const leaves=surface(root,mat('Dry grass and sage leaves',0xffffff,.89,0,{vertexColors:true,side:THREE.DoubleSide}));
  for(const [x,z,h] of [[2.55,1.11,.35],[-2.21,1.39,.28],[-1.84,1.42,.2],[1.89,1.25,.24],[-1.55,.14,.28],[.12,-.43,.25],[2.47,.79,.28],[-2.75,.32,.34],[-2.53,-1.25,.26],[.19,-1.15,.31],[1.35,-.32,.3],[2.36,-1.63,.26],[-1.99,.33,.3]]){
    for(let i=0;i<16;i++){
      const a=rnd()*tau,sx=Math.cos(a),sz=Math.sin(a),u=x+vary(.104),w=z+vary(.09),l=h*(.6+rnd()*.8),b=l*.159;
      const y=bed(u,w);
      if(y===undefined)continue;
      const f=col(i%3?0x809242:0xc9a558);
      leaves.tri([u+b*sz,Math.max(0,y-.045),w-b*sx],[u-b*sz,Math.max(0,y-.045),w+b*sx],[u+l*.56*sx,y+l,w+l*.56*sz],
        [f.clone().multiplyScalar(.35),f.clone().multiplyScalar(.4),f.clone().multiplyScalar(1.47)]);
    }
  }
  leaves.done();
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
