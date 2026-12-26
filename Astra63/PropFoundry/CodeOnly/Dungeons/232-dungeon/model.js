import * as THREE from 'three';

// 지하 궁륭 천장 • A repeatable masonry barrel vault.
// 4 m outside span, 0.5 m bay along Z. Pivot at floor center.
// The impost seats at Y=1.28 m on the side walls, crown at Y=3 m.
export const view = [0.49,-0.49,1];

export function createProp() {
  const vault = new THREE.Group();
  vault.name='지하 궁륭 천장';
  const v = (x,y,z=0) => new THREE.Vector3(x,y,z);
  const color = c=>new THREE.Color(c);
  const tint = (c,a)=>c.clone().multiplyScalar(a);
  const TAU=Math.PI*2;
  let seed=20924;
  function random(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; }
  function range(a,b){return a+(b-a)*random()}
  const pick = colors=>color(colors[Math.floor(random()*colors.length)]);
  const mortar=[],ashlar=[],ribs=[];
  const stone=[0x5a6869,0x616970,0x76817e,0x757873,0x646d69,0x5b666e,0x535d63,0x7a807e];
  const trim=[0xada691,0xafa997,0xb5ac93,0xaeaa9f,0xa6a397,0xb7b29d];
  const occlusion=color(0x3c3e43);
  const spring=1.64;
  // Offsetting both axes gives parallel courses right around the flattened arc.
  function arch(a,u) {return v((2+u)*Math.cos(a),spring+(3-spring+u)*Math.sin(a))}
  function tri(out,a,b,c,A,B=A,C=A) {out.push(a,A,b,B,c,C)}
  function quad(buf,a,b,c,d,A,B=A,C=A,D=A) {
    tri(buf,a,b,c,A,B,C);
    tri(buf,a,c,d,A,C,D);
  }

  // CCW-cut profiles extruded along Z, with chamfer widths set in meters.
  function carve(out,profile,front,back,bevel,tone,curve=false,hewn=false) {
    const contour=[];
    for(let i=0;i<profile.length;i++) {
      const p=profile[i],a=profile[(i+profile.length-1)%profile.length],b=profile[(i+1)%profile.length];
      const u=a.clone().sub(p).normalize(),w=b.clone().sub(p).normalize();
      const isCorner=u.dot(w)>-.91;
      if(isCorner){
        const cut=bevel*(hewn?range(.57,2.25):.64);
        const across=bevel*(hewn?range(.49,1.99):.65);
        contour.push(p.clone().addScaledVector(u,Math.min(cut,p.distanceTo(a)*.36)));
        contour.push(p.clone().addScaledVector(w,Math.min(across,p.distanceTo(b)*.36)));
      } else {
        contour.push(p);
      }
      if(hewn && random()<.22 && p.distanceTo(b)>.185){
        const mid=range(.43,.63);
        const offset=v(-w.y,w.x).multiplyScalar(bevel*range(.56,1.26));
        contour.push(p.clone().lerp(b,mid-.14),p.clone().lerp(b,mid).add(offset),p.clone().lerp(b,mid+.13));
      }
    }
    const n=contour.length;
    const rings=[[],[],[],[]];
    for(let i=0;i<n;i++){
      const p=contour[i],a=contour[(i+n-1)%n],b=contour[(i+1)%n];
      const prev=p.clone().sub(a).normalize(),next=b.clone().sub(p).normalize();
      const delta=v(-prev.y-next.y,prev.x+next.x).multiplyScalar(bevel/(1+prev.dot(next)));
      const lum=range(.947,1.053)*(.82+.18*(p.y-1.3)/1.7);
      const hue=tint(tone,lum);
      if(curve && p.y<1.99) hue.lerp(color(0x596651),range(.03,.21));
      const flex=hewn?range(.70,1.15):1;
      const soft=hewn?range(.75,1.12):1;
      rings[0].push([p.clone().addScaledVector(delta,flex).setZ(back),hue]);
      rings[1].push([p.clone().setZ(back+bevel*soft),tint(hue,.91)]);
      rings[2].push([p.clone().setZ(front-bevel*flex),tint(hue,.96)]);
      rings[3].push([p.clone().addScaledVector(delta,soft).setZ(front),hue]);
    }
    for(let j=0;j<3;j++){
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        const [a,A]=rings[j][i],[b,B]=rings[j][k],[c,C]=rings[j+1][k],[d,D]=rings[j+1][i];
        const mul=j===1?range(.92,1.02):range(1.054,1.18);
        quad(out,a,b,c,d,tint(A,mul),tint(B,mul),tint(C,mul),tint(D,mul));
      }
    }
    for(const j of [0,3]){
      const list=rings[j];
      const tris=THREE.ShapeUtils.triangulateShape(list.map(([p])=>new THREE.Vector2(p.x,p.y)),[]);
      for(const ids of tris) {
        const [[a,A],[b,B],[c,C]]=(j===0?ids.reverse():ids).map(i=>list[i]);
        tri(out,a,b,c,A,B,C);
      }
    }
  }
  function arc(out,start,end,inner,outer,z,bev,hue,rough=false,steps=4){
    const p=[];
    for(let i=0;i<=steps;i++)p.push(arch(start+(end-start)*i/steps,outer));
    for(let i=steps;i>=0;i--)p.push(arch(start+(end-start)*i/steps,inner));
    carve(out,p,z,-z,bev,hue,true,rough);
  }
  // The recessed bedding is visible only in the joints between arch stones.
  arc(mortar,0,Math.PI,-.364,-.035,.163,.008,occlusion,false,72);
  // Continuous inner bedding seals the radial joints when multiple bays abut.
  arc(mortar,0,1.49,-.417,-.381,.239,.005,occlusion,false,36);
  arc(mortar,Math.PI-1.49,Math.PI,-.417,-.381,.239,.005,occlusion,false,36);
  const slots=[0,14.5,27.5,40,51.5,62.8,73.9,84.8,95.2,106.1,117.2,128.5,140,152.5,165.5,180].map(t=>t*TAU/360);
  for(let i=0;i<15;i++) {
    const from=slots[i]+(i===0?0:.0043),to=slots[i+1]-(i===14?0:.0043);
    const isKey=i===7;
    if(isKey){
      arc(ashlar,from,to,-.527,0,.241,.022,color(0xaaa087),true);
      arc(ribs,from+.019,to-.019,-.458,-.054,.243,.008,color(0xc2b698));
      arc(ribs,from+.035,from+.064,-.424,-.082,.25,.006,color(0x9c9583));
      arc(ribs,to-.064,to-.035,-.424,-.082,.25,.006,color(0x9c9583));
      // A broad chiseled flute, carried around the lower edge of the key.
      arc(ribs,from+.064,to-.064,-.424,-.083,.245,.004,color(0x716d61));
      arc(ribs,from+.026,to-.026,-.549,-.505,.249,.007,color(0x928975));
      continue;
    }
    const hoop=pick(stone);
    const face=.191+range(-.008,.012);
    arc(ashlar,from,to,-.369,0,face,.0185,hoop,true);
    // Sparse shallow tooling survives on the flatter parts of the voussoirs.
    for(const s of [-1,1]){
      if((i*3+s)%5===0)continue;
      const n=1+((i*71+3*s+4)%3);
      for(let k=0;k<n;k++){
        const t=from+(to-from)*(.26+.35*Math.abs(Math.sin(i*3.6+s*3.2))+.07*k);
        const y=-.145-.059*Math.abs(Math.sin(i*2.1+k*.8+s));
        const pt=(a,u)=>arch(a,u).setZ(s*(face+.00065));
        const a=pt(t-.006,y-.035),b=pt(t+.009,y+.029),c=pt(t-.004,y-.008),d=pt(t+.004,y-.007);
        if(s>0){
          tri(ashlar,a,c,b,tint(hoop,.65));tri(ashlar,b,d,a,tint(hoop,1.31));
        }else{
          tri(ashlar,a,b,c,tint(hoop,.65));tri(ashlar,b,a,d,tint(hoop,1.31));
        }
      }
    }
    // Stepped extrados and rebated inner moulding. Joints align at each wedge.
    arc(ribs,from-.0002,to+.0002,-.083,0,.217,.010,tint(hoop,1.32));
    arc(ribs,from,to,-.395,-.285,.223,.012,pick(trim));
    arc(ribs,from+.001,to-.001,-.443,-.371,.25,.013,tint(hoop,1.05));
  }
  // Splayed bearing blocks stop at the wall seats, leaving the passage clear.
  function seat(left,right,bottom,top,depth,taper,paint,bev){
    for(const sign of [-1,1]){
      const p=[v(sign*(left+taper),bottom),v(sign*right,bottom),v(sign*right,top),v(sign*left,top)];
      if(sign<0)p.reverse();
      carve(ribs,p,depth,-depth,bev,color(paint),false,true);
    }
  }
  seat(1.545,2,1.28,1.36,.234,.045,0x6d7574,.013);
  seat(1.502,1.99,1.359,1.502,.206,.074,0x85847b,.014);
  seat(1.48,2,1.496,1.545,.222,.022,0x52585c,.007);
  seat(1.435,2,1.543,spring,.25,.032,0xb5af9e,.016);
  for(const [name,buf] of [['Hand dressed blue-grey basalt',ashlar],['Rebated limestone ribs and imposts',ribs],['Deep grey vault mortar',mortar]]){
    const pos=[],clr=[],uv=[];
    for(let i=0;i<buf.length;i+=2){
      const p=buf[i],c=buf[i+1];
      pos.push(p.x,p.y,p.z);clr.push(c.r,c.g,c.b);uv.push(p.x+.46*p.z,p.y+.73*p.z);
    }
    const g=new THREE.BufferGeometry();
    for(const [n,b,w] of [['position',pos,3],['color',clr,3],['uv',uv,2]]) g.setAttribute(n,new THREE.Float32BufferAttribute(b,w));
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89});
    mat.name=name;
    const mesh=new THREE.Mesh(g,mat);mesh.name=name;vault.add(mesh);
  }
  return vault;
}
