import * as THREE from 'three';

// 석재 수로 직선. Centre lines meet at x = +/-2 m, z = 0.
// 2 m overall x 0.8 m high. Bed at 0.16, water at 0.54, clear width 1.20 m.
export const view = [.61,.75,1];

export function createProp() {
  const group = new THREE.Group();
  group.name = '석재 수로 직선';
  let seed=313;
  const rnd=(lo,hi)=>lo+(hi-lo)*((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const { PI, sin, cos, abs } = Math;
  const tint=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const parts=[];
  function material(name,roughness,options={}) {
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,...options});
    mat.name=name;
    const part={mat,pos:[],uv:[],rgb:[]};
    parts.push(part);
    return part;
  }
  // Dappled limestone, cut with broad mottled planes and tiny worn pits.
  function stoneTexture(){
    const n=128, pixels=new Uint8Array(n*n*4);
    function noise(s) {
      const rows=Array.from({length:s},()=>Array.from({length:s},()=>rnd(-.5,.5)));
      function sample(i,j){return rows[i%s][j%s]}
      return (x,y)=>{
        const u=x*s/n,v=y*s/n,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
        return (sample(i,j)*(1-a)+sample(i+1,j)*a)*(1-b)
          +(sample(i,j+1)*(1-a)+sample(i+1,j+1)*a)*b;
      };
    }
    const warm=noise(5), fleck=noise(13), pock=noise(48);
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const a=warm(x,y),b=fleck(x,y),c=pock(x,y);
      const k=235+20*a+13*b+10*c+rnd(-3,3)-(c<-.38?16:0);
      const j=(y*n+x)*4;
      pixels[j]=Math.min(255,k+11*b);
      pixels[j+1]=Math.min(255,k+4*b);
      pixels[j+2]=Math.min(255,k-14*a);
      pixels[j+3]=255;
    }
    const map=new THREE.DataTexture(pixels,n,n,THREE.RGBAFormat);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.magFilter=THREE.LinearFilter;
    map.minFilter=THREE.LinearMipmapLinearFilter;
    map.generateMipmaps=true;
    map.needsUpdate=true;
    map.name='Waterworn limestone pores';
    return map;
  }
  const rock=material('Warm limestone and recessed mortar',.89,{map:stoneTexture()});
  const water=material('Cool running canal water',.27,{metalness:.08});
  const sun=material('Soft reflections on the current',.32);
  const moss=material('Damp moss in the cracks',.92);
  function tri(m,a,b,c) {
    const e=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const f=new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
    const n=e.cross(f);
    if(n.lengthSq()<1e-18) return;
    n.normalize();
    const u=abs(n.x)>.707?2:0, v=abs(n.y)>.69?2:1;
    for(const p of [a,b,c]) {
      m.pos.push(p[0],p[1],p[2]);
      m.rgb.push(p[3].r,p[3].g,p[3].b);
      m.uv.push(p[u]*1.6+p[1]*.16,p[v]*1.6+p[0]*.09);
    }
  }
  function quad(m,a,b,c,d) {tri(m,a,b,c);tri(m,c,d,a)}
  function band(m,a,b) {
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad(m,a[i],a[j],b[j],b[i]);
    }
  }
  function cap(m,ring,mid,bottom=false) {
    for(let i=0;i<ring.length;i++){
      const j=(i+1)%ring.length;
      tri(m,mid,ring[bottom?j:i],ring[bottom?i:j]);
    }
  }
  // Horizontal octagons built clockwise in XZ, split at irregular chisel marks.
  function block(x0,x1,y0,y1,z0,z1,hex,bevel,capstone=false) {
    const x=(x0+x1)/2,z=(z0+z1)/2;
    const a=bevel*rnd(.9,1.67), b=bevel*rnd(.75,1.52);
    const c=bevel*rnd(.95,1.74),d=bevel*rnd(.86,1.88);
    const outline=[[x0,z0+a],[x0,z1-b],[x0+b,z1],[x1-c,z1],
      [x1,z1-c],[x1,z0+d],[x1-d,z0],[x0+a,z0]];
    const pts=[];
    for(let i=0;i<8;i++) {
      pts.push([...outline[i],1,rnd(.94,1.05)]);
      if(i!==2&&i!==6) continue;
      const [left,front]=outline[i],right=outline[i+1][0];
      const t=rnd(.24,.76),h=rnd(.036,.116);
      const size=capstone?rnd(.37,1.39):rnd(.18,1.15);
      const dir=front===z1?-1:1;
      pts.push([left+(right-left)*(t-h),front,1.07,.97],
        [left+(right-left)*t,front+dir*bevel*size*.34,1+size,.94],
        [left+(right-left)*(t+h),front,.89,1]);
    }
    const ring=(inset,y,k,top=false)=>pts.map(([xx,zz,chip,w])=>{
      const depth=bevel*inset;
      const shiftX=xx===x0?depth:xx===x1?-depth:xx<x0+bevel*2?depth*.53:xx>x1-bevel*2?-depth*.53:0;
      const shiftZ=zz>z1-bevel*.64?-1:zz<z0+bevel*.64?1:zz>z1-bevel*2?-.53:zz<z0+bevel*2?.53:0;
      const faceColor=tint(hex,w*k);
      const h=top && !inset?y-bevel*(chip-1)*.86:y;
      if(!capstone&&y0===.4&&abs(zz)<.715) faceColor.lerp(tint(0x456b5e),.31);
      return [xx+shiftX,h,zz+shiftZ*depth*(top?chip:1),faceColor];
    });
    const lower=ring(.93,y0,.64),base=ring(0,y0+bevel,.82);
    const shoulder=ring(0,y1-bevel,1.02,true),top=ring(1,y1,1.13,true);
    cap(rock,lower,[x,y0,z,tint(hex,.69)],true);
    band(rock,lower,base);
    band(rock,base,shoulder);
    band(rock,shoulder,top);
    cap(rock,top,[x,y1,z,tint(hex,1.01)]);
  }
  const joints = [0x958e7d,0x999583,0xaea696,0x8a8276,0xa29a88,0xb0a996];
  const coping = [0xb6ae96,0xc9bea7,0xb3ac99,0xbfb6a6,0xc8b9a3,0xb4ac92];
  const pick=arr=>arr[Math.floor(rnd(0,arr.length))];
  function course(edges,y0,y1,zHalf,z,colors,bevel,lid=false) {
    for(let i=0;i<edges.length-1;i++){
      const l=edges[i]+(i?.004:0),r=edges[i+1]-(i===edges.length-2?0:.004);
      const depth=(i>0&&i<edges.length-2?rnd(-.009,.003):0);
      block(l,r,y0,y1+(i>0&&i<edges.length-2?rnd(-.007,0)*(lid?0:1):0),
        z-zHalf-depth,z+zHalf+depth,pick(colors),bevel*rnd(.88,1.15),lid);
    }
  }
  const bed=[-2,-1.26,-.53,.169,.96,1.64,2];
  for(const z of [-.669,0,.669]) course(bed,0,.16,.331,z,[0x797669,0x817f70,0x8b8372],.015);
  for(const s of [-1,1]){
    const z=s*.80;
    block(-1.991,1.991,.059,.747,z-.148,z+.148,0x514f45,.012);
    course(s===1?[-2,-1.54,-.71,-.125,.67,1.446,2]:[-2,-1.33,-.683,.232,1.116,2],
      .16,.397,.18,z,joints,.021);
    course(s===1?[-2,-1.108,-.329,.331,.981,1.721,2]:[-2,-1.63,-.966,-.237,.668,1.528,2],
      .4,.637,.18,z,joints,.022);
    course(s===1?[-2,-1.58,-.638,.053,.772,1.478,2]:[-2,-1.172,-.442,.364,1.023,1.627,2],
      .64,.80,.2,z,coping,.021,true);
  }

  // The moving-water effect is entirely painted into a flat, tileable surface.
  const stops=[-.65,-.60,-.532,-.405,-.178,.057,.305,.473,.573,.65];
  const waterline=.54;
  function wetColor(x,z){
    const central=Math.min(1,abs(z)/.612);
    const edge=Math.min(1,Math.max(0,(central-.645)*2.817));
    const dye=tint(0x288e95).lerp(tint(0x246865),edge);
    const glow=.5+.28*cos(2*x*PI+3.5*z)+.22*sin(PI*x*1.5-z*7);
    return dye.lerp(tint(0x5cb7ac),glow*.72*(1-edge));
  }
  let last;
  for(let i=0;i<=23;i++){
    const row=stops.map((z,j)=>{
      const x=-2+4*i/23+((i===0||i===23)?0:rnd(-.043,.043));
      const zz=z+((i===0||i===23||j===0||j===stops.length-1)?0:rnd(-.023,.023));
      return [x,waterline,zz,wetColor(x,zz)];
    });
    if(last)for(let j=0;j<row.length-1;j++) quad(water,last[j],last[j+1],row[j+1],row[j]);
    last=row;
  }
  for(const s of [-1,1]){
    const x=1.9995*s;
    for(let j=1;j<stops.length;j++){
      const z=Math.max(-.62,stops[j-1])*s,w=Math.min(.62,stops[j])*s;
      quad(water,[x,.149,z,tint(0x184c4e)],[x,waterline,z,wetColor(x,z)],
        [x,waterline,w,wetColor(x,w)],[x,.149,w,tint(0x184c4e)]);
    }
  }
  // Vary length, spacing and hue in small clusters to suggest a gentle current.
  function ripple(x,z,l,w,color,angle,level) {
    const mid=tint(color), edge=wetColor(x,z);
    const knots=[[0,.02],[.27,.86],[.49,1],[.73,.56],[1,.018]];
    let prev;
    for(const [t,f] of knots) {
      const u=x+(t-.5)*l, v=z+(u-x)*angle+sin(PI*t)*.018;
      const k=mid.clone().lerp(edge,1-f*.91);
      const row=[[u,level,v-w*f,k],[u,level,v+w*f,k]];
      if(prev)quad(sun,prev[0],prev[1],row[1],row[0]);
      prev=row;
    }
  }
  for(let i=0;i<8;i++) {
    const x=-1.691+i*.493,z=rnd(-.437,.442);
    const a=rnd(-.078,.15),l=rnd(.3,.59);
    ripple(x,z,l,.017,0x98dac8,a,.5415);
    ripple(x-.107,z+.064,l*.46,.008,0x72c5bd,a,.5415);
    ripple(x+.097,z-.052,l*.62,.009,0x489f99,a,.5415);
  }
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      ripple(-1.72+i*.416,s*rnd(.531,.6),rnd(.138,.399),.01,0x76bdac,rnd(-.09,.09),.542);
    }
  }
  for(const [x,z] of [[-1.21,-.32],[-.826,.246],[-.167,.097],[.38,-.313],[1.392,-.05]]) {
    ripple(x,z,.419,.021,0x66bcaf,.115,.541);
    ripple(x+.091,z-.057,.182,.01,0x72c4b6,.18,.541);
  }

  function pad(x,y,z,w,h,d) {
    const green=pick([0x788839,0x7b8e38,0x64833e,0x537346,0x738447]);
    let prev;
    const ring=Array.from({length:8},(_,i)=>[i*PI/4,rnd(.84,1.13)]);
    for(const [level,r,light] of [[-.79,.56,.38],[-.083,1,.68],[.58,.78,.94],[.91,.369,1.14]]) {
      const row=ring.map(([a,t])=>[x+sin(a)*w*r*t,y+level*h,z+cos(a)*d*r*t,tint(green,light)]);
      if(prev)band(moss,prev,row);
      else cap(moss,row,[x,y-h,z,tint(green,.46)],true);
      prev=row;
    }
    cap(moss,prev,[x,y+h,z,tint(green,1.2)]);
  }
  function cluster(x,y,z,w,n) {
    pad(x,y,z,w,w*.31,w*.554);
    for(let i=0;i<n;i++){
      const a=i*2.399,t=w*rnd(.26,.555);
      pad(x+w*sin(a),y+rnd(-.006,.007),z+w*cos(a)*.47,t,t*rnd(.34,.61),t*.71);
    }
  }
  function tuft(x,y,z,n) {
    for(let i=0;i<n;i++){
      const a=i*2.399,rx=sin(a),rz=cos(a);
      const h=rnd(.074,.154),v=rnd(.031,.092);
      const col=pick([0x6a9539,0x85983f,0x9caa3b,0x91b446]);
      let prev;
      for(const [t,k,r] of [[0,.27,.012],[.52,.81,.014],[.86,1.03,.008],[1,1.18,.0003]]) {
        const px=x+rx*t*t*v,py=y+h*(t+.08*sin(t*PI)),pz=z+rz*t*t*v;
        const row=[[px+rz*r,py,pz-rx*r,tint(col,k)],[px-rz*r,py,pz+rx*r,tint(col,k)]];
        if(prev){
          quad(moss,prev[0],prev[1],row[1],row[0]);
          quad(moss,row[0],row[1],prev[1],prev[0]);
        }
        prev=row;
      }
    }
  }
  for(const [x,z,r,grass] of [[-1.58,.75,.087,6],[.053,.931,.115,0],[1.478,.716,.092,5],
    [-.442,-.7,.127,8],[1.023,-.94,.117,0],[-1.172,-.887,.053,0]]){
    cluster(x,.794,z,r,6);
    if(grass)tuft(x,.797,z,grass);
  }
  for(const [x,y,s,r] of [[-1.53,.165,1,.095],[.335,.394,1,.068],[1.422,.16,1,.127],
    [-.956,.39,-1,.081],[1.12,.164,-1,.089]]){
    cluster(x,y,s*.955,r,5);
    if(y<.21) pad(x-.021,y+.03,s*.967,.046,r*.53,.026);
    pad(x+.063,y+.018,s*.967,.049,.026,.029);
  }
  // Small riven fissures follow existing chips down from the coping.
  for(const [x,s] of [[-.895,1],[1.158,1],[-1.52,-1],[.135,-1]]) {
    const bits=[[0,rnd(.658,.748),.001],[rnd(.01,.071),.776,.006],[.022,.834,.004],
      [rnd(-.029,.086),.919,.007],[.054,.961,.001]];
    for(let i=0;i<bits.length-1;i++){
      const [u,v,r]=bits[i],[a,b,h]=bits[i+1];
      const p=(x0,z,w)=>[x+x0+w*s,.8007,z*s,tint(0x827966)];
      quad(rock,p(u,v,-r),p(a,b,-h),p(a,b,h),p(u,v,r));
    }
  }
  for(const part of parts) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(part.pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(part.rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(part.uv,2));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,part.mat);
    mesh.name=part.mat.name;
    mesh.castShadow=part!==sun;
    mesh.receiveShadow=true;
    group.add(mesh);
  }
  return group;
}
