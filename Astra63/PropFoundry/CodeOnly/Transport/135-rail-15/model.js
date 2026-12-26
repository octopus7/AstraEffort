import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Tile on X at 4 m centres, with the cut faces at x=-2 and +2.
// 1.435 m clear between 65 mm heads. Sleeper base y=0, rail top y=.20.
export const view = [1.34,1.02,1];
export function createProp() {
  const root = new THREE.Group();
  const parts = new Map();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi;
  function finish() {
    for (const [material, shapes] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(shapes), material);
      mesh.name = material.name;
      root.add(mesh);
    }
    return root;
  }
  function paint(name, color, roughness=.72, metalness=0) {
    const m = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    m.name = name;
    return m;
  }
  function place(g, m, x=0, y=0, z=0, rotation=null) {
    if (rotation) g.applyQuaternion(rotation);
    g.translate(x,y,z);
    if (!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function box(m,x,y,z,w,h,d,r=0,angle=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    if (angle) g.rotateY(angle);
    place(g,m,x,y,z);
  }
  function post(m,x,y,z,r,h,n=12) {
    place(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
  }
  function rod(m,a,b,r,n=8) {
    const d=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(d,.5);
    const g=new THREE.CylinderGeometry(r,r,d.length(),n);
    place(g,m,mid.x,mid.y,mid.z,new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  function facet(m,vertices) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    const uv=[];
    for(let i=0;i<vertices.length;i+=3) uv.push(vertices[i]+vertices[i+1]*.35,vertices[i+2]+vertices[i+1]*.5);
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    place(g,m);
  }
  root.name='Jointed standard gauge track';
  const wood=[0x855134,0x9c673e,0x825137,0x905b39,0x794831,0x99613b].map((v,i)=>paint('Oil cured oak '+(i+1),v,.85));
  const grain=[0x643e29,0x693e2a,0xaf7444,0x72442c,0xab6a40].map((v,i)=>paint('Oak grain '+(i+1),v,.92));
  const split=paint('Dry timber checks',0x4b3025,.92);
  let seed=8741;
  function random(){
    seed=(1664525*seed+1013904223)>>>0;
    return seed/4294967296;
  }
  const stain=paint('Seepage from tie plates',0x583c2b,.79);
  // Individually hewn sleepers. A bevelled section and slight tool marks along both edges.
  function sleeper(i,x,a,b,width) {
    const w=width/2, m=wood[i%wood.length], L=b-a;
    const verts=[];
    const rim=(z,wa,wb,cl,cr)=>{
      const l=x-wa,r=x+wb;
      return [[l+.011,0,z],[r-.009,0,z],[r,.009,z],[r,.078-cr,z],
              [r-cr,.078,z],[l+cl,.078,z],[l,.078-cl,z],[l,.011,z]];
    };
    const sections=[rim(a,w-.009,w-.01,.022,.018)];
    for(let j=0;j<9;j++){
      const z=j===0?a+.014:j===8?b-.016:a+L*(j+random()*.5-.25)/8;
      sections.push(rim(z,w-.006*random(),w-.005*random(),.009+.014*random(),.008+.011*random()));
    }
    sections.push(rim(b,w-.01,w-.008,.018,.017));
    for(let k=1;k<sections.length;k++){
      const left=sections[k-1],right=sections[k];
      for(let j=0;j<8;j++){
        const n=(j+1)%8;
        verts.push(...left[j],...left[n],...right[n],...left[j],...right[n],...right[j]);
      }
    }
    for(let j=1;j<7;j++){
      const lo=sections[0],hi=sections.at(-1);
      verts.push(...lo[0],...lo[j+1],...lo[j],...hi[0],...hi[j],...hi[j+1]);
    }
    facet(m,verts);
    // Tapered strokes, checks at the ends and a pin knot.
    const stroke=(m,p,q,d,y=.0785)=>{
      const v=[];
      for(let j=0;j<p.length-1;j++){
        const point=(k,s)=>[p[k]+d[k]*s,y,q[k]];
        v.push(...point(j,-1),...point(j+1,-1),...point(j,1),...point(j,1),...point(j+1,-1),...point(j+1,1));
      }
      facet(m,v);
    };
    for(let j=0;j<20;j++){
      const t=x+(.5-random())*(width-.078),z=a+random()*(L-.45);
      const l=Math.min(.078+random()*.89,b-z-.005),r=.0015+.004*random();
      stroke(grain[Math.floor(random()*5)],[t,t+.005,t+.002,t-.004],[z,z+l*.23,z+l*.69,z+l],[.0002,r,.75*r,.0002],.07822+j*.000013);
    }
    for(const end of [a,b]){
      const k=end===a?1:-1;
      for(let j=0;j<2;j++){
        const t=x+(.5-random())*(width-.09),l=.12+random()*.32;
        const P=[t,t+.005,t-.004,t-.006],Q=[end,end+l*.23*k,end+l*.34*k,end+l*k],R=[.006,.004,.003,.0002];
        if(k<0) [P,Q,R].forEach(arr=>arr.reverse());
        stroke(split,P,Q,R,.07863);
        const z=end-k*.0004;
        facet(split,[t-.005*k,.078,z,t+.005*k,.078,z,t-.009,.018+random()*.048,z]);
      }
    }
    // Hammered S-shaped end dogs arrest splits in the exposed end grain.
    for(const side of [-1,1]){
      const z=(side>0?b:a)+side*.0013;
      const curve=[[-.034,.028],[-.036,.042],[-.023,.056],[-.008,.052],[.006,.026],[.021,.021],[.036,.033],[.033,.046]];
      for(let j=1;j<curve.length;j++){
        const span=k=>[x+curve[k][0],curve[k][1],z];
        rod(chair,span(j-1),span(j),.0045,6);
      }
    }
    for(const k of [-1,1]){
      const z=.75*k;
      for(const s of [-1,1]){
        const t=z+.135*s;
        for(let j=0;j<8;j++){
          const u=x+s*(-.104+.026*j), end=t+(.034+.062*random())*s;
          facet(stain,[u,.07814,t, u+.001,.07814,end,u+s*.026,.07814,t,
            u+s*.026,.07814,t, u+.001,.07814,end,u+s*.026,.07814,t+s*.028]);
        }
      }
    }
    const px=x+(.5-random())*.089, pz=(random()-.5)*.96;
    for(let j=0;j<3;j++){
      const g=new THREE.CylinderGeometry(1,1,.0003,9);
      g.scale([.025,.021,.012][j],1,[.051,.044,.024][j]);
      place(g,[grain[0],m,split][j],px,.0787+j*.00029,pz);
    }
  }
  const crown=paint('Wheel burnished rail crown',0xc8c8bf,.28,.68);
  const steel=paint('Cold rolled edge',0x8899a0,.37,.61);
  const railRust=paint('Old red oxide web',0x8a452b,.72,.32);
  const railBase=paint('Rolled foot scale',0x633d30,.68,.36);
  const chair=paint('Blacked cast steel chair',0x465559,.54,.55);
  const rim=paint('Worn bearing faces',0x778684,.44,.54);
  const oil=paint('Oiled threads',0x393936,.52,.52);
  const heads=paint('Hammered spike heads',0x8a7660,.49,.57);
  const plate=paint('Joint bar patina',0x80553e,.48,.44);
  // Rail section is defined in (transverse offset, height).
  // The face at each listed point continues to the following point.
  const profile=[
    [-.070,.094,railBase],[.070,.094,railBase],[.070,.103,railRust],
    [.019,.112,railRust],[.011,.118,railRust],[.011,.151,railBase],
    [.027,.158,railRust],[.0325,.163,steel],[.0325,.193,steel],
    [.026,.199,crown],[.016,.200,crown],[-.016,.200,crown],
    [-.026,.199,steel],[-.0325,.193,steel],[-.0325,.163,railRust],
    [-.027,.158,railBase],[-.011,.151,railRust],[-.011,.118,railRust],
    [-.019,.112,railRust],[-.070,.103,railBase]
  ];
  const triangles=THREE.ShapeUtils.triangulateShape(profile.map(p=>new THREE.Vector2(p[0],p[1])),[]);
  function rail(start,end,z) {
    const pt=(x,i)=>[x,profile[i][1],z+profile[i][0]];
    for(let i=0;i<profile.length;i++){
      const j=(i+1)%profile.length;
      facet(profile[i][2],[...pt(start,i),...pt(end,i),...pt(end,j),...pt(start,i),...pt(end,j),...pt(start,j)]);
    }
    const caps=[];
    for(const [a,b,c] of triangles) caps.push(...pt(start,a),...pt(start,b),...pt(start,c),...pt(end,a),...pt(end,c),...pt(end,b));
    facet(railBase,caps);
  }
  // Cast tie plates. The driven dogs hook over the toe of the rail.
  function seat(x,z) {
    box(chair,x,.086,z,.206,.016,.316,.006);
    for(const s of [-1,1]){
      box(rim,x,.0984,z+s*.148,.181,.009,.012,.003);
      box(chair,x,.099,z+s*.081,.173,.02,.021,.004);
      for(const k of [-1,1]){
        const u=x+.057*k,v=z+s*.108;
        box(oil,u,.101,v,.046,.014,.044,.005);
        box(plate,u,.109,v,.026,.026,.023);
        const head=new RoundedBoxGeometry(.043,.024,.061,1,.006);
        head.rotateX(.106*s);
        place(head,heads,u,.119,v-.019*s);
        box(steel,u,.1308,v-s*.024,.019,.002,.017);
      }
    }
  }
  function joint(x,z) {
    for(const s of [-1,1]){
      box(plate,x,.135,z+s*.029,.513,.046,.037,.007);
      box(railRust,x,.116,z+s*.041,.51,.009,.033,.003);
      for(const d of [-.196,-.081,.081,.196]){
        const u=x+d;
        rod(oil,[u,.136,z+.047*s],[u,.136,z+.053*s],.021,10);
        rod(rim,[u,.136,z+.052*s],[u,.136,z+.067*s],.0165,6);
        rod(steel,[u,.136,z+.067*s],[u,.136,z+.071*s],.008,8);
      }
    }
  }

  for(let i=0;i<6;i++){
    const x=(i-2.5)*2/3;
    sleeper(i,x,-1.291+.028*random(),1.291-.023*random(),.274+.015*random());
    seat(x,.75);
    seat(x,-.75);
  }
  for(const z of [-.75,.75]){
    rail(-2,-.004,z);
    rail(.004,2,z);
    joint(0,z);
  }
  return finish();
}
