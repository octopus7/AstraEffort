import * as THREE from 'three';

// 부유하는 뿌리섬. The pivot lies under the suspended root tips. The fixed
// tissue is the woven heart of the raft, with mobile shoots above and below.
export const view = [.38,.265,1];
const V = THREE.Vector3, C = THREE.Color;
const TAU = Math.PI * 2, Y = new V(0,1,0);
const mix = (a,b,t) => a.clone().lerp(b,t);
const scaled = (a,s) => a.clone().multiplyScalar(s);
const dir = a => new V(Math.sin(a),0,Math.cos(a));
const polar = (a,r,h) => new V(Math.sin(a)*r,h,.855*Math.cos(a)*r);
const cross = (a,b) => a.clone().cross(b).normalize();
const clamp = t => Math.max(0,Math.min(1,t));
function frame(axis) {
  const u=cross(axis,Math.abs(axis.y)>.92?new V(1,0,0):Y);
  return [u,cross(axis,u)];
}
function ramp(stops,t) {
  const j=clamp(t)*(stops.length-1),k=Math.min(Math.floor(j),stops.length-2);
  return new C(stops[k]).lerp(new C(stops[k+1]),j-k);
}

export function createProp() {
  const group=new THREE.Group();group.name='부유하는 뿌리섬';
  let seed=615496;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const r=(lo,hi)=>lo+(hi-lo)*rand();
  const parts=[];
  function surface(name,roughness,extra={}) {
    const data={name,p:[],c:[],w:[],uv:[],faces:[],roughness,extra};
    parts.push(data);return data;
  }
  const roots=surface('Twisted heartwood and amber rootlets',.83);
  const verdure=surface('Verdigris foliage and curled gold veins',.59,{side:THREE.DoubleSide});
  const silk=surface('Vermilion water silk and golden pollen',.5,{side:THREE.DoubleSide});
  const sap=surface('Luminous turquoise sap bladders',.29,{emissive:0x0b817e,emissiveIntensity:.52});
  const vtx=(p,c,w)=>({p,c,w});
  function vertex(dst,o,u,v) {
    dst.p.push(o.p.x,o.p.y,o.p.z);dst.c.push(o.c.r,o.c.g,o.c.b);
    dst.uv.push(u,v);dst.w.push(clamp(o.w));
    return dst.w.length-1;
  }
  function grid(dst,rows,cols,sample,loop=false) {
    const start=dst.w.length,n=loop?cols:cols+1;
    for(let i=0;i<=rows;i++) for(let j=0;j<n;j++) {
      const t=i/rows,u=j/cols;
      vertex(dst,sample(t,u,i,j),u,t);
    }
    for(let i=0;i<rows;i++) for(let j=0;j<cols;j++) {
      const a=start+i*n+j,b=start+i*n+(j+1)%n;
      dst.faces.push(a,b,a+n,a+n,b,b+n);
    }
    if(loop) for(const i of [0,rows]) {
      const a=start+i*n;
      for(let j=1;j<n-1;j++) {
        if(i)dst.faces.push(a,a+j,a+j+1);
        else dst.faces.push(a,a+j+1,a+j);
      }
    }
  }
  // Transport the section along the tendril so the strands can loop back
  // on themselves. The angular ridges and warm streaks twist with the wood.
  function stem(path,radius,colors,w0,w1,rows=15,sides=7,dst=roots,wood=true) {
    const spline=new THREE.CatmullRomCurve3(path);
    const phi=rand()*TAU, turn=r(-1.6,1.6);
    const first=dst.w.length;
    let axis,u,b,center,rad;
    grid(dst,rows,sides,(t,s,i,j)=>{
      if(j===0) {
        center=spline.getPoint(t);
        axis=spline.getTangent(t);
        if(!i)u=frame(axis)[0];
        else u.addScaledVector(axis,-u.dot(axis)).normalize();
        b=cross(axis,u);
        rad=radius(t);
      }
      const a=s*TAU+phi+turn*t;
      const outward=scaled(u,Math.cos(a)).addScaledVector(b,Math.sin(a));
      const furrow=Math.sin(3*TAU*s+phi);
      const p=center.clone().addScaledVector(outward,rad*(1+(wood?.088:.03)*furrow));
      const tint=ramp(colors,t);
      if(wood) tint.multiplyScalar(.87+.31*furrow+.18*Math.sin(s*TAU*2+phi)+.27*outward.y);
      else tint.multiplyScalar(.92+.09*Math.sin(2*TAU*s+phi));
      return vtx(p,tint,THREE.MathUtils.lerp(w0,w1,t*t));
    },true);
    // Sapwood streaks sit on the actual longitudinal edges of each twisting
    // section. The darker lip beside a bright fibre gives the bark relief.
    if(wood&&rows>=16) {
      for(let j=0;j<sides;j+=2) {
        const start=1+(Math.floor(41*phi)+j*3)%5;
        const run=Math.min(rows-start-1,5+(Math.floor(19*phi)+j*2)%7);
        const sample=(i,k)=>new V().fromArray(dst.p,3*(first+i*sides+(k+sides)%sides));
        grid(roots,run,1,(t,u,i)=>{
          const row=start+i,a=sample(row,j),b=sample(row,j+1),d=sample(row,j-1);
          const n=cross(b.clone().sub(d),sample(row+1,j).sub(sample(row-1,j)));
          const w=.015+.135*Math.sin(t*Math.PI)**.7;
          const p=mix(a,b,u*w).addScaledVector(n,.0011);
          const color=ramp(colors,row/rows).multiplyScalar((j%4===0?1.81:.46)*(u?.7:1.14));
          return vtx(p,color,dst.w[first+row*sides+j]);
        });
      }
    }
    return spline;
  }
  // Ribbed bodies of revolution, with a controlled taper at each end.
  function spindle(dst,a,b,radius,profile,colors,w0,w1,n=10,lobes=0,depth=1) {
    const axis=b.clone().sub(a).normalize(),[u,v]=frame(axis);
    grid(dst,profile.length-1,n,(t,s,i)=>{
      const [f,width]=profile[i],angle=TAU*s+.52*f;
      const rib=lobes?Math.cos(TAU*s*lobes):0;
      const heart=dst===sap&&radius>.2;
      const rad=radius*width*(1+rib*(heart?.083:.068));
      const p=mix(a,b,f).addScaledVector(u,rad*Math.cos(angle)*depth).addScaledVector(v,rad*Math.sin(angle));
      const color=ramp(colors,f).multiplyScalar(.965+rib*(heart?.39:.13)+.08*Math.cos(angle));
      if(heart&&rib>.98) color.lerp(new C(0xf9ee8f),clamp(3.2*Math.abs(.56-f)-.4));
      return vtx(p,color,w0+(w1-w0)*f);
    },true);
  }
  const globe=[[0,.045],[.13,.69],[.43,1],[.74,.88],[.96,.39],[1,.041]];
  const drop=[[0,.13],[.17,.57],[.47,.95],[.65,1],[.85,.77],[.97,.4],[1,.04]];
  const amber=[0x54262a,0x853623,0xb35b24,0xd89b3b];
  const rind=[0x3c2026,0x713129,0x994322,0xba732a];
  const blue=[0x113741,0x076470,0x14bcae,0x68efc8,0xffeda4];
  const green=[0x1c4734,0x468a38,0xa3b841];
  // A moss seam seals the centre of the raft between the arched roots.
  spindle(roots,new V(0,.923,0),new V(0,1.326,0),.685,
    [[0,.41],[.24,.84],[.57,1],[.82,.88],[1,.31]],
    [0x391e27,0x532826,0x34462e,0x568639,0x82ab41],0,0,28,7,.84);
  // An inflated, translucent-looking sap organ is cradled by the main
  // taproots. Its smaller offshoots form the pendants around the raft.
  spindle(sap,new V(-.025,1.063,-.025),new V(.021,.351,.014),.246,
    [[0,.36],[.14,.76],[.36,1],[.57,.94],[.74,.78],[.89,.48],[.98,.18],[1,.025]],
    [0x102444,0x123669,0x087a8b,0x29e9c3,0xeef699],0,.25,40,10);
  const cages=[-.74,.98,1.92,3.16,4.39];
  for(const [i,a] of cages.entries()) {
    const s=i===0?-1:1;
    const path=[
      polar(a-.37,.13,1.25),polar(a-.24,.51,1.237),polar(a+.09,.72,1.11),
      polar(a+.25,.646,.964),polar(a+.12,.476,.839),
      polar(a+s*.16,.338,.75),polar(a+s*.29,.267,.609),
      polar(a+s*.68,.208,.496),polar(a+s*1.07,.118,.394),polar(a+s*1.37,.038,.361)
    ];
    const thick=r(.078,.101);
    stem(path,t=>thick*(1.1-t**1.77*1.06)*(1+.09*Math.sin(t*13+i)),i%2?rind:amber,0,.24,19,8);
  }
  // The upper coils cross at different heights. They start and end buried
  // in the moss, instead of making a regular rim around the island.
  for (let j=0;j<4;j++) {
    const a=j*1.57-.28;
    const path=Array.from({length:8},(_,k)=>{
      const f=k/7;
      return polar(a+2.28*f,.49+.285*Math.sin(Math.PI*f)+.039*Math.sin(11*f+j),
        1.13+.089*Math.sin(8*f+j*1.52)+.042*Math.cos(j+6*f));
    });
    stem(path,t=>.037+.033*Math.sin(Math.PI*t)+.009*Math.sin(t*13+j),j%2?amber:rind,0,.04,16,7);
  }
  // A few long aerial roots split below the raft into finer curls.
  const nodes=[];
  const streamers=[
    [[-.44,1.22,.18],[-.719,1.085,.21],[-.8,.82,.116],[-.69,.601,.09],
      [-.615,.433,.082],[-.639,.31,.095],[-.75,.268,.107],[-.819,.348,.125],[-.78,.394,.131]],
    [[-.132,1.2,.41],[-.35,1.08,.565],[-.404,.849,.53],[-.494,.679,.46],
      [-.426,.496,.383],[-.298,.338,.33],[-.31,.161,.357],[-.4,.073,.397]],
    [[.434,1.219,.284],[.68,1.093,.335],[.796,.897,.244],[.76,.732,.233],
      [.642,.562,.268],[.635,.402,.262],[.754,.296,.232]],
    [[.385,1.188,-.32],[.561,1.037,-.411],[.519,.803,-.429],[.385,.616,-.378],
      [.337,.429,-.339],[.412,.193,-.313],[.362,.104,-.299],[.3,.159,-.316]],
    [[-.194,1.196,-.4],[-.413,1.07,-.553],[-.577,.924,-.486],[-.524,.742,-.371],
      [-.44,.612,-.308],[-.482,.522,-.274],[-.551,.556,-.264]],
    [[.015,1.172,.41],[.156,1.08,.637],[.34,.913,.607],[.465,.851,.473],
      [.484,.709,.334],[.377,.583,.279],[.349,.489,.187],[.429,.38,.139]]
  ];
  function dew(p,len,weight) {
    const direction=new V(.04,-1,.048);
    const start=p.clone().addScaledVector(direction,-len*.13);
    const end=p.clone().addScaledVector(direction,len);
    spindle(sap,start,end,len*.359,drop,blue,weight,weight+.09,8,4);
    spindle(roots,start.clone().addScaledVector(Y,len*.07),mix(start,end,.39),len*.31,
      [[0,.44],[.42,.79],[1,1]], [0x8d4b24,0xe19436,0xffcd63],weight,weight+.02,8,4);
  }
  for(const [i,row] of streamers.entries()) {
    const path=row.map(p=>new V(...p));
    const w0=i===1||i===2?.08:.067;
    const curve=stem(path,t=>w0*(.045+(1-t)**1.28),i%2?rind:amber,0,.95,20,7);
    if(i===1||i===2||i===5) dew(path.at(-1),i===1?.069:.119,.9);
    const s=i===0||i===1||i===4?-1:1;
    const a=curve.getPoint(.318),b=curve.getPoint(.443);
    nodes.push(a);
    const end=b.clone().add(new V(s*.124,-r(.18,.315),.039));
    const curl=[a,b.clone().add(new V(.047*s,.027,.009)),
      mix(b,end,.47).add(new V(s*.113,0,.038)),end];
    stem(curl,t=>.029*(1-.87*t),amber,.096,.81,9,5);
    if (i!==1&&i!==5)dew(end,r(.079,.126),.81);
  }

  // Folded blades carry a raised midrib. The outer blades spill over
  // the root belt and the smaller leaflets follow the aerial roots.
  const leafColors=[
    [0x082c30,0x0b5540,0x28773c,0x88b539],
    [0x0c2933,0x0c4e47,0x0c725c,0x49a987],
    [0x113730,0x216126,0x559322,0xc6c640]
  ];
  function leaf(base,a,len,rise,fall,width,palette,weight,small=false) {
    const forward=dir(a),right=cross(forward,Y);
    const bend=r(-.17,.17), twist=r(-.91,.91),phase=TAU*rand();
    const axis=t=>base.clone().addScaledVector(forward,len*t)
      .addScaledVector(right,len*bend*t*t).addScaledVector(Y,rise*Math.sin(t*2.134)-fall*t*t*t);
    function point(t,s) {
      const p=axis(t),tangent=axis(t+.002).sub(axis(t-.002)).normalize();
      const side=right.clone().applyAxisAngle(tangent,twist*t);
      const n=cross(side,tangent);
      const w=width*(.006+Math.sin(Math.PI*t)**.76)*(.76+.41*t);
      const ripple=.069*Math.sin(t*12+phase+2*s)*s*s;
      const cup=Math.abs(s)*.32-.26*s*s+.13*Math.cos(t*5)*s*s+ripple;
      return p.addScaledVector(side,w*s).addScaledVector(n,w*cup);
    }
    const w=t=>weight+(1-weight)*t**1.64;
    grid(verdure,small?5:7,small?4:8,(t,u,i,j)=>{
      const s=small?2*u-1:[-1,-.63,-.19,-.066,0,.066,.19,.63,1][j];
      const tint=ramp(palette,clamp(t*.91+.095*Math.abs(s)));
      tint.multiplyScalar(.83+.22*Math.abs(s)+s*.199);
      const p=point(t,s);
      if(!small&&j===4) {
        tint.lerp(ramp([0x425427,0x9fbf42,0xc6ca5a],t),.92);
        p.addScaledVector(Y,.006*Math.sin(t*Math.PI));
      }
      return vtx(p,tint,w(t));
    });
  }
  for(let i=0;i<11;i++) {
    const a=i*TAU/11+r(-.067,.067);
    leaf(polar(a,.27,r(1.265,1.29)),a,r(.586,.756),r(.126,.231),
      r(.173,.326),r(.147,.214),leafColors[i%3],.015);
  }
  for(let i=0;i<8;i++) {
    const a=i*TAU/8+.24;
    leaf(polar(a,.13,1.26),a,r(.36,.63),r(.29,.46)*(Math.cos(a)>.55?.61:1),
      r(.13,.236),r(.092,.156),leafColors[(i+2)%3],.014);
  }
  for(let i=0;i<11;i++) {
    const a=TAU*(i+.5)/11;
    leaf(polar(a,.49,1.24),a+r(-.05,.05),r(.255,.377),r(.14,.203),r(.116,.26),
      r(.055,.085),leafColors[i%2===0?2:1],.07,true);
  }

  // Open crown: three interleaved whorls and a ring of pollen-tipped
  // filaments seated on the raised receptacle.
  const flowerAxis=new V(.239,1,.47).normalize();
  const flower=new V(-.131,1.557,.055);
  const [e1,e2]=frame(flowerAxis);
  const pink=[0x871c34,0xad1738,0xe6253f,0xf85e48,0xffb672];
  const gold=[0xb73931,0xd14a21,0xf47a1d,0xffad35,0xffcd69];
  stem([new V(0,1.18,0),new V(-.119,1.37,-.02),flower],
    t=>.052-.018*t,green,0,.26,8,8,verdure,false);
  function petal(origin,N,fwd,len,width,h,curve,palette,weight,n=7) {
    const right=cross(fwd,N),swirl=r(.04,.23),twist=r(-.18,.18);
    grid(silk,n,n===5?4:6,(t,u)=>{
      const s=2*u-1;
      const w=width*(.01+Math.sin(Math.PI*t)**.72)*(1.09-.23*t);
      const p=origin.clone().addScaledVector(fwd,len*(t+.085*Math.sin(Math.PI*t)))
        .addScaledVector(right,len*t*t*swirl+w*s)
        .addScaledVector(N,h*t+curve*Math.sin(Math.PI*t)+w*(.48*s*s+s*twist+.071*Math.cos(s*7)));
      const tint=ramp(palette,clamp(t*.93+s*s*.151));
      tint.multiplyScalar(1+.06*Math.cos(s*5.8)-s*.087);
      return vtx(p,tint,weight+(1-weight)*t**1.58);
    });
  }
  for(const [count,len,width,h,arc,palette,rot] of [
    [9,.417,.114,.117,.047,pink,.13],[7,.314,.114,.221,.027,pink,.47],[6,.19,.08,.24,-.018,gold,.04]
  ]) {
    for(let i=0;i<count;i++) {
      const a=i*TAU/count+rot+r(-.048,.048);
      const forward=scaled(e1,Math.cos(a)).addScaledVector(e2,Math.sin(a));
      const base=flower.clone().addScaledVector(flowerAxis,count===9?0:count===7?.019:.031);
      petal(base,flowerAxis,forward,len*r(.942,1.071),width*r(.92,1.13),h*r(.86,1.16),arc,palette,.26);
    }
  }
  const heart=flower.clone().addScaledVector(flowerAxis,.189);
  spindle(silk,flower,heart,.094,globe,[0xb84119,0xf5a421,0xffff73],.26,.4,14,7);
  for(let i=0;i<10;i++) {
    const a=i*TAU/10, f=scaled(e1,Math.cos(a)).addScaledVector(e2,Math.sin(a));
    const tip=heart.clone().addScaledVector(f,r(.063,.115)).addScaledVector(flowerAxis,r(.031,.069));
    stem([flower.clone().addScaledVector(flowerAxis,.076),mix(flower,tip,.7),tip],
      t=>.0068-t*.0031,[0xfc7b1a,0xffd342],.31,.79,3,4,silk,false);
    spindle(silk,tip.clone().addScaledVector(flowerAxis,-.014),tip.clone().addScaledVector(flowerAxis,.021),
      .0146,globe,[0xf8961c,0xffd82e,0xfff99c],.79,.86,6,0);
  }
  // Tightly furled sister buds lean away from the open flower.
  for(const [s,scale,h,z] of [[1,.99,1.693,-.073],[-1,.74,1.592,.147]]) {
    const origin=new V(.12*s,1.219,.026);
    const base=new V(s>0?.486:-.637,h,z);
    stem([origin,new V(.344*s,1.324,z),new V(base.x*.88,h-.103,z-.026),base],
      t=>scale*(.028-.009*t),green,0,.52,10,7,verdure,false);
    const axis=new V(s*.296,1,.245).normalize();
    const top=base.clone().addScaledVector(axis,.241*scale);
    spindle(silk,base,top,.086*scale,[[0,.15],[.168,.77],[.375,1],[.617,.826],[.91,.271],[1,.025]],
      pink,.52,.816,15,5);
    const [u,v]=frame(axis);
    for(let i=0;i<5;i++) {
      const a=TAU*i/5;
      const forward=scaled(u,Math.cos(a)).addScaledVector(v,Math.sin(a));
      petal(base.clone().addScaledVector(axis,-.015),axis,forward,.093*scale,.045*scale,
        .097*scale,-.035*scale,green,.52,5);
    }
  }
  for(const i of [0,2,4,5]) {
    const a=Math.atan2(nodes[i].x,nodes[i].z);
    leaf(nodes[i],a+.41,.151,.036,.108,.052,leafColors[2],.101,true);
    leaf(nodes[i],a-.62,.12,.039,.066,.046,leafColors[1],.101,true);
  }
  for(const part of parts) {
    const geo=new THREE.BufferGeometry();
    for(const [attr,data,n] of [['position',part.p,3],['color',part.c,3],['uv',part.uv,2],['windWeight',part.w,1]]) {
      geo.setAttribute(attr,new THREE.Float32BufferAttribute(data,n));
    }
    geo.setIndex(part.faces);geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:part.name,roughness:part.roughness,vertexColors:true,...part.extra});
    const mesh=new THREE.Mesh(geo,mat);mesh.name=part.name;group.add(mesh);
  }
  return group;
}
