import * as THREE from 'three';

// Brick tunnel module. 4 m run along X, 5 m clear brick bore, 1.435 m gauge.
// The sleepers sit at y=0 and the running surface is at y=.20 m.
export const view=[1,.29,.54];
export function createProp(){

  const group = new THREE.Group();
  let seed = 222;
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

  const clay=finish('Salt fired tunnel brick',.82);
  const joint=finish('Sandy mortar joints',.96);
  const stone=finish('Sawn basalt flags',.85);
  const glaze=finish('Ivory glazed safety courses',.4);
  const iron=finish('Verdigris painted iron',.55,.57);
  const copper=finish('Patinated copper conduit',.43,.69);
  const pale=finish('Porcelain line insulators',.29);
  const brick=()=>tint([0xaa513b,0xad5239,0xa55b45,0xb76548,0x98513d,0x9f4e3b][Math.floor(rand()*6)],.92+.15*rand());
  const limestone=()=>tint(0xd1b788,.82+.2*rand());
  const granite=()=>tint(0x727577,.73+.31*rand());
  const lime=tint(0x917962), enamel=tint(0x215053), patina=tint(0xa76640);
  const count=37, n=14, h=spring/n;
  const end=.265, seam=.005, a0=-2+end, a1=2-end;
  // Running bond follows the intrados. Alternate rows finish in half bricks.
  function row(i,append) {
    let left=a0,step=(a1-a0)/6;
    if(i%2){append(left+seam,left+step*.5-seam);left+=step*.5;}
    while(left<a1-.02){
      const right=Math.min(a1,left+step);
      append(left+seam,right-seam);left=right;
    }
  }
  for(let j=0;j<count;j++){
    const a=j*PI/count,b=(j+1)*PI/count;
    voussoir(joint,lime,radius+.02,shell-.023,a,b,-1.981,1.981);
    row(j,(x,y)=>voussoir(clay,brick(),radius+.007*rand(),shell-.007*rand(),a+.002,b-.002,x,y,.008));
  }
  for(const s of [-1,1]){
    box(joint,lime,s*(radius+.021),0,s*(shell-.019),spring,-1.984,1.984);
    for(let j=0;j<n;j++){
      const b=h*j, t=b+h;
      const m=j<2?stone:j===8||j===9?glaze:clay;
      const col=()=>m===stone?granite():m===glaze?limestone():brick();
      row(j+1,(x,y)=>box(m,col(),s*(radius+rand()*.006),b+.005,s*(shell-.007*rand()),t-.005,x,y,.009));
      for(const side of [-1,1]){
        const l=side===1?a1+.005:-2,r=side===1?2:a0-.005;
        const w=j%2?.212:.36;
        box(m,col(),s*radius,b+.004,s*(radius+w-.005),t-.004,l,r,.008);
        box(m,col(),s*(radius+w+.005),b+.004,s*shell,t-.004,l,r,.008);
      }
    }
  }
  // Double soldier courses turn down over the exposed transverse cut.
  for(const s of [-1,1]){
    const x=s===1?a1+.005:-2,y=s===1?2:a0-.005;
    for(let k=0;k<2;k++){
      const N=k?39:36;
      for(let j=0;j<N;j++){
        const r=k?2.806:radius,R=k?shell:2.794;
        const a=PI*j/N,b=PI*(j+1)/N;
        voussoir(clay,k?brick():tint(0xc46b48,.82+.31*rand()),r,R,a+.002,b-.002,x,y,.008);
      }
    }
  }
  // The crown above the rails is blackened by steam locomotives.
  for(const bin of [clay,joint,glaze]){
    for(let i=0;i<bin.p.length;i+=3){
      const x=bin.p[i],y=bin.p[i+1],z=bin.p[i+2];
      const distance=Math.hypot(Math.max(y-spring,0),z);
      const grime=Math.max(0,(shell-distance)/.60)*Math.max(0,(y-4)/1.55);
      const wash=.7+.3*Math.min(1,y/2);
      const streak=Math.max(0,Math.sin(x*3+z*1.7)+Math.cos(4.55*z)*.15);
      bin.c[i]*=wash*(1-grime*.74)*(1-streak*.08);
      bin.c[i+1]*=wash*(1-grime*.54)*(1-streak*.055);
      bin.c[i+2]*=wash*(1-grime*.34)*(1-streak*.03);
    }
  }
  // Segmental cast-iron stiffener with raked flanges, shoes and crown joints.
  for(const x of [-.998,.998]){
    for(let i=0;i<21;i++){
      const a=i*PI/21,b=(i+1)*PI/21;
      voussoir(iron,enamel,2.385,2.55,a,b,x-.037,x+.037);
      voussoir(iron,tint(0x356368),2.36,2.402,a,b,x-.106,x+.106,.004);
    }
    for(let j=1;j<7;j++){
      const a=j*PI/7;
      voussoir(iron,tint(0x405756),2.334,2.524,a-.012,a+.012,x-.123,x+.123,.006);
      for(let s of [-1,1]){
        const u=2.411*Math.cos(a),v=spring+2.411*Math.sin(a);
        rod(copper,patina,section(u,v,x+s*.12),section(u,v,x+s*.145),.026,6);
      }
    }
    for(const s of [-1,1]){
      box(iron,enamel,s*2.385,.246,s*2.524,spring,x-.043,x+.043);
      box(iron,tint(0x356368),s*2.36,.27,s*2.4,spring,x-.107,x+.107,.009);
      for(const y of [.264,2.823]){
        box(iron,enamel,s*2.318,y,s*2.535,y+.229,x-.146,x+.146,.013);
        for(const k of [-1,1])rod(copper,patina,section(s*2.319,y+.115,x+k*.078),section(s*2.295,y+.115,x+k*.078),.024,6);
      }
      box(iron,tint(0x487376),s*2.265,2.991,s*2.535,3.065,x-.171,x+.171,.009);
      box(iron,tint(0x487376),s*2.259,.246,s*2.537,.32,x-.162,x+.162,.009);
    }
  }
  // Continuous walkway, drains, paired copper communication lines and water main.
  box(stone,tint(0x645848),-2.47,0,2.47,.079,-2,2);
  for(let i=0;i<245;i++){
    const x=rand()*3.86-1.93,u=rand()*3.6-1.8;
    if(Math.abs(Math.abs(u)-.75)<.09)continue;
    const a=section(u-.062,.076,x-.042),b=section(u+.053,.076,x-.05),d=section(u+.04,.077,x+.057);
    const p=section(u-.017,.088+rand()*.036,x+.027),col=granite();
    face(stone,col,b,a,p);face(stone,col,d,b,p);face(stone,col,a,d,p);
  }
  for(const s of [-1,1]){
    box(stone,tint(0x494647),s*1.845,.005,s*2.49,.214,-2,2);
    for(let k=0;k<8;k++){
      const x=-2+k*.5;
      box(stone,granite(),s*1.88,.21,s*2.49,.26,x+.005,x+.495,.012);
      box(glaze,limestone(),s*1.81,.114,s*1.894,.26,x+.004,x+.496,.008);
      for(let j=0;j<4;j++)box(iron,enamel,s*1.59,.078,s*1.78,.118,x+.125*j+.021,x+.125*j+.092,.005);
    }
    for(const r of [1.385,1.642]){
      rod(copper,patina,section(s*2.187,r,-2),section(s*2.187,r,2),.027,8);
      for(const x of [-.998,.998]){
        box(iron,enamel,s*2.145,r-.17,s*2.374,r-.119,x-.051,x+.051,.007);
        rod(pale,tint(0xd8d3b8),section(s*2.187,r-.125,x),section(s*2.187,r-.017,x),.05,8,.031);
        rod(pale,tint(0xc4bea3),section(s*2.187,r-.081,x),section(s*2.187,r-.063,x),.066,8);
      }
    }
    rod(iron,tint(0x3f5453),section(s*2.18,.598,-2),section(s*2.18,.598,2),.09,12);
    for(const x of [-.998,.998]){
      rod(iron,enamel,section(s*2.18,.598,x-.068),section(s*2.18,.598,x+.068),.117,12);
      box(iron,enamel,s*2.123,.413,s*2.399,.508,x-.066,x+.066,.01);
      for(const d of [-1,1])rod(copper,patina,section(s*2.18,.598,x+d*.055),section(s*2.18,.598,x+d*.071),.124,12);
    }
  }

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
  return bake();
}
