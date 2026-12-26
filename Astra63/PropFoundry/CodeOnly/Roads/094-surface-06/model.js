import * as THREE from 'three';

// Railway portal. Running axis X, track centre z=0, 1.435 m clear gauge, y=.20 railhead.
export const view=[1,.345,.42];
export function createProp(){

  const group = new THREE.Group();
  let seed = 9494;
  const rand = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
  const tint = (hex, s=1) => new THREE.Color(hex).multiplyScalar(s);
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const PI = Math.PI;
  const bins = [];
  function finish(name, roughness, metalness=0) {
    const mat = new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    const bin = {mat,p:[],c:[]};
    bins.push(bin);
    return bin;
  }
  function bake() {
    for(const {mat,p,c} of bins){
      if(!p.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo,mat);
      mesh.name = mat.name;
      group.add(mesh);
    }
    return group;
  }
  function face(bin,c,a,b,d,e) {
    const emit = p => {
      bin.p.push(p.x,p.y,p.z);
      bin.c.push(c.r,c.g,c.b);
    };
    emit(a); emit(b); emit(d);
    if(e){emit(a);emit(d);emit(e);}
  }
  // Section coordinates run across the track to the right, up and along the track.
  const section = (u,v,x) => vec(x,v,-u);
  const rect = (l,b,r,t) => [[l,b],[r,b],[r,t],[l,t]];
  function prism(bin,c,poly,lo,hi,bevel=0,space=section) {
    let sum = 0;
    const n = poly.length, next = i=>(i+1)%n;
    for(let i=0;i<n;i++) sum+=poly[i][0]*poly[next(i)][1]-poly[i][1]*poly[next(i)][0];
    if(sum<0) poly=[...poly].reverse();
    const point = ([u,v],x)=>space(u,v,x);
    const edge = poly.map(([u,v],i)=>{
      let du=poly[next(i)][0]-u, dv=poly[next(i)][1]-v;
      const d=Math.hypot(du,dv);
      return [-dv/d,du/d];
    });
    const b = Math.min((hi-lo)*.48,bevel);
    const inner = b ? poly.map(([u,v],i)=>{
      const [a1,a2]=edge[(i+n-1)%n], [b1,b2]=edge[i];
      const k=b/Math.max(.15,1+a1*b1+a2*b2);
      return [u+k*(a1+b1),v+k*(a2+b2)];
    }) : poly;
    const layers=b ? [[inner,lo],[poly,lo+b],[poly,hi-b],[inner,hi]] : [[poly,lo],[poly,hi]];
    const rings=layers.map(([points,x])=>points.map(p=>point(p,x)));
    for(let j=1;j<rings.length;j++){
      const R=rings[j-1],S=rings[j];
      for(let i=0;i<n;i++)face(bin,c,R[i],R[next(i)],S[next(i)],S[i]);
    }
    const L=rings[0],H=rings[rings.length-1];
    for(let i=1;i<n-1;i++){
      face(bin,c,L[0],L[i+1],L[i]); face(bin,c,H[0],H[i],H[i+1]);
    }
  }
  function box(m,c,l,b,r,t,lo,hi,e=0,space=section) {
    prism(m,c,rect(l,b,r,t),lo,hi,e,space);
  }
  function rod(m,c,a,b,r,N=10,r2=r) {
    const axis = b.clone().sub(a).normalize();
    const A=vec(0,1,0);
    if(Math.abs(axis.y)>.95)A.set(1,0,0);
    A.cross(axis).normalize();
    const B=axis.clone().cross(A);
    function side(i){
      const th=i*2*PI/N;
      const D=A.clone().multiplyScalar(Math.cos(th)).addScaledVector(B,Math.sin(th));
      return [a.clone().addScaledVector(D,r),b.clone().addScaledVector(D,r2)];
    }
    let [p,q]=side(0);
    for(let i=1;i<=N;i++){
      const [s,t]=side(i);
      face(m,c,p,s,t,q);face(m,c,p,a,s);face(m,c,q,t,b);
      p=s;q=t;
    }
  }

  const spring=3.03, radius=2.50, shell=3.10;
  const arc=(r,a)=>[r*Math.cos(a),spring+r*Math.sin(a)];
  function voussoir(m,c,r,R,a,b,x0,x1,bevel=0) {
    prism(m,c,[arc(r,a),arc(R,a),arc(R,b),arc(r,b)],x0,x1,bevel);
  }

  const ashlar=finish('Chisel dressed sandstone',.88);
  const brick=finish('Russet and clinker masonry',.94);
  const lime=finish('Recessed lime mortar',.96);
  const blue=finish('Soot stained blue granite',.89);
  const metal=finish('Bottle green foundry enamel',.46,.42);
  const gold=finish('Burnished brass relief',.34,.7);
  const rock=finish('Railway ballast',.99);
  const limestone=(f=1)=>tint(0xd1b68d,(.86+.2*rand())*f);
  const granite=()=>tint(0x6c706d,.71+.37*rand());
  const fire=(f=1)=>tint([0xb85f42,0xaa5038,0x9c503a,0xb86a4e,0xa9513a][Math.floor(rand()*5)],f);
  const mortar=tint(0x71584b);
  const green=tint(0x215457), brass=tint(0xd1974d);
  // Cut planes x = -2, 2. The rear half couples to the 5 m clear brick barrel.
  box(rock,tint(0x665c51),-2.45,0,2.45,.078,-2,2);
  for(let k=0;k<210;k++){
    const u=rand()*4.52-2.26,x=rand()*3.8-1.9;
    if(Math.abs(Math.abs(u)-.75)<.1)continue;
    const a=section(u-.076,.076,x-.05),b=section(u+.055,.077,x-.045);
    const c=section(u+.06,.078,x+.069),d=section(u-.059,.076,x+.047);
    const p=section(u+.009,.089+rand()*.031,x);
    const color=granite();
    face(rock,color,b,a,p);face(rock,color,c,b,p);
    face(rock,color,d,c,p);face(rock,color,a,d,p);
  }
  for(const s of [-1,1]){
    for(let j=0;j<6;j++)box(blue,granite(),s*1.88,.01,s*2.49,.23,-2+j*2/3+.003,-2+(j+1)*2/3-.003,.015);
    box(lime,mortar,s*2.518,0,s*4.31,spring,-.845,.5);
    box(lime,tint(0x665445),s*2.53,0,s*3.09,spring,-1.986,-.84);
    for(let j=0;j<9;j++){
      const y=spring*j/9;
      box(j<2?blue:ashlar,j<2?granite():limestone(.83+.09*rand()),s*2.49,y+.006,s*3.097,y+spring/9-.006,-.878,.635+rand()*.02,.019);
      box(brick,fire(.67),s*2.51,y+.005,s*3.10,y+spring/9-.005,-2,-.88,.009);
      for(let k=0;k<2;k++){
        const a=3.1+k*.647;
        box(brick,fire(),s*a,y+.006,s*(a+.637),y+spring/9-.006,-.872,.537,.012);
      }
    }
    // Rusticated towers with offset quoins and a projecting impost course.
    const U=s*3.855;
    const pillar=(a,b,w,lo,hi,m,c,e=.025)=>box(m,c,U-w/2,a,U+w/2,b,lo,hi,e);
    pillar(0,.52,1.31,-1.16,.994,blue,granite(),.045);
    pillar(.514,.715,1.16,-1.09,.93,ashlar,limestone(.77));
    pillar(.7,6.61,.94,-1.002,.80,lime,mortar);
    for(let j=0;j<17;j++){
      const y=.717+j*.344;
      const band=j===6||j===7||j===15;
      const stone=j%2===0||band;
      pillar(y+.005,y+.34,band?1.13:j%2===0?1.045:.97,-1.032-(stone?.025:0),.85+(stone?.028:0),
        stone?ashlar:brick,stone?limestone(j<6?.83:.98):fire(1.04),.018);
    }
    pillar(2.879,3.104,1.25,-1.12,.964,ashlar,limestone(1.08));
    pillar(6.52,6.78,1.15,-1.097,.953,ashlar,limestone());
    pillar(6.78,7.055,1.36,-1.18,1.026,blue,granite(),.038);
    pillar(7.045,7.21,1.10,-1.06,.91,ashlar,limestone(.92),.036);
    box(blue,granite(),s*2.43,0,s*3.256,.565,-.968,.749,.029);
    box(ashlar,limestone(.92),s*2.43,2.886,s*3.31,3.105,-.974,.75,.027);
    // Battered retaining walls splay out from the gate, with sloping stone copings.
    const wing=(u,v,x)=>section(s*(4.18+.8*s*u-.6*x),v,.6*s*u+.8*x);
    const slope=t=>4.68-.92*t;
    const panel=(t,u,b,h1,h2,x0,x1,m,c,e)=>
      prism(m,c,[[s*t,b],[s*u,b],[s*u,h2],[s*t,h1]],x0,x1,e,wing);
    panel(0,2.58,0,slope(0),slope(2.58),-.335,.335,lime,mortar,.018);
    for(let j=0;j<13;j++){
      const b=j*.351+.007;
      const end=Math.min(2.58,(4.68-b-.053)/.92);
      for(let l=0;l<end-.07;){
        const r=Math.min(l+(l===0&&j%2?.42:.835),end);
        panel(l+.006,r-.006,b,Math.min(b+.334,slope(l)),Math.min(b+.334,slope(r)),-.353,.36,
          j<2?blue:brick,j<2?granite():fire(.97),.011);
        l=r;
      }
    }
    for(let i=0;i<4;i++){
      const t=i*.647,u=t+.642;
      prism(ashlar,limestone(),[[s*t,slope(t)-.046],[s*u,slope(u)-.046],[s*u,slope(u)+.208],[s*t,slope(t)+.208]],-.431,.431,.023,wing);
    }
    for(let k=0;k<6;k++){
      box(k<2?blue:ashlar,k<2?granite():limestone(.87),s*5.875,k*.38,s*6.677,k*.38+.373,1.17,1.913,.023);
    }
    box(blue,granite(),s*5.82,2.28,s*6.73,2.512,1.1,1.99,.037);
    // Oval iron weep hole grille with brass pins at the foot of the wall.
    const v=1.21,U0=s*6.265;
    rod(metal,green,section(U0,v,1.9),section(U0,v,1.949),.242,16);
    rod(blue,tint(0x202b2b),section(U0,v,1.945),section(U0,v,1.957),.175,16);
    for(let k=-2;k<=2;k++){
      let h=Math.sqrt(.178**2-(k*.065)**2);
      box(metal,tint(0x356968),U0+k*.065-.013,v-h,U0+k*.065+.013,v+h,1.957,1.975,.004);
    }
    for(const k of [-1,1])rod(gold,brass,section(U0+k*.207,v,1.943),section(U0+k*.207,v,1.969),.025,6);
  }
  // Recessed barrel and individually cut arch stones with dark exhaust weathering.
  const segments=29;
  for(let i=0;i<segments;i++){
    const a=i*PI/segments,b=(i+1)*PI/segments;
    const key=i===14, fade=1-.39*Math.exp(-((i-14)**2)/20);
    voussoir(lime,mortar,2.53,3.078,a,b,-1.986,.52);
    voussoir(brick,fire(fade*.6),2.51,3.1,a+.002,b-.002,-2,-.88,.009);
    voussoir(ashlar,limestone(key?1.13:fade),key?2.395:2.49,key?3.26:3.115,a+.002,b-.002,-.878,key?.839:.671+rand()*.014,.018);
    if(!key)voussoir(blue,granite(),3.115,3.223,a+.001,b-.001,-.907,.695,.013);
  }
  // The spandrels step around the arch intrados. A shallow mortar substrate closes the joints.
  const reach=y=>Math.sqrt(Math.max(0,3.198**2-(y-spring)**2));
  const dy=(spring+3.198-3.03)/14;
  for(const s of [-1,1]){
    for(let j=0;j<14;j++){
      const b=spring+dy*j,t=b+dy,a=reach(b),d=reach(t),w=3.46;
      prism(lime,mortar,[[s*a,b],[s*w,b],[s*w,t],[s*d,t]],-.83,.492);
      const n=Math.max(1,Math.round((w-a)/.54));
      for(let k=0;k<n;k++){
        const L=k/n,R=(k+1)/n;
        const pts=[[s*(a+(w-a)*L+.006),b+.006],[s*(a+(w-a)*R-.006),b+.006],
          [s*(d+(w-d)*R-.006),t-.006],[s*(d+(w-d)*L+.006),t-.006]];
        prism(brick,fire(),pts,-.855,.532+rand()*.01,.01);
      }
    }
  }
  box(blue,granite(),-3.43,6.205,3.43,6.367,-.961,.66,.027);
  box(lime,mortar,-3.41,6.35,3.41,6.78,-.773,.526);
  for(let k=0;k<19;k++){
    const u=(k-9)*.357;
    box(brick,fire(),u-.171,6.369,u+.171,6.764,-.839,.56,.013);
    if(k%2===0)box(ashlar,limestone(.85),u-.108,6.473,u+.108,6.8,-.945,.696,.023);
  }
  for(let i=0;i<9;i++){
    const l=(i-4.5)*.753;
    box(ashlar,limestone(),l+.005,6.76,l+.748,7.005,-1.04,.778,.027);
  }
  // Winged railway wheel in cast relief on the central keystone.
  const cy=6.61;
  const tablet=(w,h,x0,x1,m,col)=>prism(m,col,[[-w+.15,cy-h],[w-.15,cy-h],[w,cy-h+.15],[w,cy+h-.15],[w-.15,cy+h],[-w+.15,cy+h],[-w,cy+h-.15],[-w,cy-h+.15]],x0,x1,.022);
  tablet(1.23,.404,.54,.847,ashlar,limestone());
  tablet(1.12,.331,.838,.896,metal,green);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const y=cy+.11-i*.107;
      prism(gold,brass,[[s*.22,y-.066],[s*(.84-i*.124),y+.016],[s*(.928-i*.124),y+.089],[s*.22,y+.018]],.894,.941,.01);
    }
  }
  const disk=(r,d,c,m)=>rod(m,c,section(0,cy,.891),section(0,cy,d),r,24);
  disk(.282,.949,brass,gold);disk(.225,.958,green,metal);
  for(let j=0;j<8;j++){
    const a=j*PI/4;
    rod(gold,brass,section(0,cy,.968),section(.229*Math.cos(a),cy+.229*Math.sin(a),.968),.019,6);
  }
  disk(.084,1.005,tint(0xf5cb74),gold);

  // Standard gauge, measured between running faces. Eight ties in 4 m.
  const steel=finish('Worn steel rail crowns',.36,.76);
  const oxide=finish('Oxidised webs and chair castings',.71,.51);
  const oak=finish('Oil darkened oak sleepers',.85);
  for(let i=0;i<8;i++){
    let x=i*.5-1.75;
    box(oak,tint(0x775039,.78+rand()*.3),-1.28,0,1.28,.114,x-.122,x+.122,.012);
    for(const s of [-1,1]){
      const u=s*.7525;
      box(oxide,tint(0x59473b),u-.12,.113,u+.12,.128,x-.084,x+.084,.004);
      for(const k of [-1,1]){
        const p=u+k*.091;
        rod(steel,tint(0x72665c),section(p,.128,x),section(p,.153,x),.019,6);
      }
    }
  }
  for(const s of [-1,1]){
    const u=s*.7525;
    box(oxide,tint(0x744738),u-.072,.128,u+.072,.142,-2,2);
    box(oxide,tint(0x915941),u-.014,.142,u+.014,.174,-2,2);
    box(steel,tint(0xbeb8ae),u-.035,.174,u+.035,.2,-2,2,.004);
  }
  // A little rain-darkening around the footings and coal soot under the vault.
  for (const {p,c} of [ashlar,brick,blue]){
    for(let j=0;j<p.length;j+=3){
      const x=p[j], y=p[j+1], z=p[j+2];
      const r=Math.hypot(z,y-spring);
      const soot=Math.min(1,Math.max(0,2.89-r)*2.55)*Math.max(0,y-4.35)*Math.exp(-z*z*.78);
      const stain=1-.32*Math.exp(-y*1.8)-.45*soot-.09*Math.exp(-((x+.45)**2))*Math.max(0,Math.min(1,3.1-Math.abs(z)));
      c[j]*=stain;c[j+1]*=stain;c[j+2]*=stain;
    }
  }
  return bake();
}
