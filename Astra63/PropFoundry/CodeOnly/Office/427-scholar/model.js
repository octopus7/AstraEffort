import * as THREE from 'three';

export const view = [.45,.385,1];
const V=(...args)=>new THREE.Vector3(...args);
const {PI,sin,cos,abs,min,max}=Math;
const TAU=2*PI;
const C=(q,f=1)=>new THREE.Color(q).multiplyScalar(f);

// 작은 깃펜과 잉크병. Tabletop origin at the centre of the bottom of
// the glass. Millimetre measurements are converted to metres on assembly.
export function createProp() {
  const group=new THREE.Group();
  group.name='작은 깃펜과 잉크병';
  let seed=4271009;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const layers=[];
  function finish(name,metalness,roughness) {
    const m={p:[],c:[],uv:[],name,material:new THREE.MeshStandardMaterial({
      name,metalness,roughness,side:THREE.DoubleSide,vertexColors:true})};
    layers.push(m);return m;
  }
  const glass=finish('Pressed peacock-blue glass',.37,.18);
  const gilt=finish('Turned brass • lightly tarnished',.67,.32);
  const liner=finish('Worn cork seal',.02,.79);
  const ink=finish('Blue-black writing ink',.19,.105);
  const plume=finish('Pale brown barred goose feather',.02,.68);
  const shaft=finish('Honey ivory • hollow quill',.06,.4);
  const brass=0xcd8944, pale=0xf7ba62, old=0x92502a, umber=0x6f371e;
  function polygon(m,points,colors,uv=null) {
    for (const i of points.length===4?[0,1,2,0,2,3]:[0,1,2]){
      const v=points[i],c=Array.isArray(colors)?colors[i]:colors;
      const color=c.isColor?c:C(c);
      m.p.push(v.x*.001,v.y*.001,v.z*.001);
      m.c.push(color.r,color.g,color.b);
      m.uv.push(...(uv?uv[i]:[v.x*.01+v.z*.004,v.y*.01+v.z*.003]));
    }
  }
  const origin=V(0,0,0), up=V(0,1,0);
  // A revolved section may return along its inside surface. This makes
  // the ink well mouth and the open lid read properly from high angles.
  function lathe(m,o,axis,rows,n=32,caps=true,phase=0) {
    const u=abs(axis.z)<.93?V(0,0,1):V(1,0,0);
    u.addScaledVector(axis,-axis.dot(u)).normalize();
    const v=axis.clone().cross(u);
    const p=(k,i)=>{
      const [h,r]=rows[k],t=TAU*i/n+phase;
      return o.clone().addScaledVector(axis,h).addScaledVector(u,r*cos(t)).addScaledVector(v,r*sin(t));
    };
    for(let i=0;i<n;i++) {
      const f=.93+.06*cos(6.4*PI*i/n)+.045*sin(TAU*4*i/n);
      for(let j=0;j<rows.length-1;j++) {
        const a=rows[j],b=rows[j+1];
        const c=C(a[2],f),d=C(a[3]??a[2],f*1.08);
        polygon(m,[p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i)],[c,c,d,d],
          [[i/n,j/rows.length],[(i+1)/n,j/rows.length],[(i+1)/n,(j+1)/rows.length],[i/n,(j+1)/rows.length]]);
      }
      if(caps){
        const j=rows.length-1;
        polygon(m,[o.clone().addScaledVector(axis,rows[0][0]),p(0,i+1),p(0,i)],rows[0][2]);
        polygon(m,[o.clone().addScaledVector(axis,rows[j][0]),p(j,i),p(j,i+1)],rows[j][2]);
      }
    }
  }
  // A hollow-ground square bottle rounds out at the shoulder. Colour
  // trapped in the thick base is a lighter blue than the full ink chamber.
  const section=[
    [0,29.6,.91,0x16405e],[1.3,32.5,.94,0x205675],[3.8,34.3,.95,0x228ba0],
    [5.3,34.3,.95,0x125374],[6.4,33.1,.94,0x183048],[8.3,33.1,.94,0x21405e],
    [10,34,.94,0x115278],[14.7,34.5,.94,0x10425f],[25,34.3,.94,0x152e4e],
    [28.6,34,.93,0x134669],[30.5,33.3,.92,0x196280],[32.6,31.3,.88,0x247792],
    [34.3,27.5,.81,0x175979],[36.2,21.4,.68,0x163d5c],[38,18.4,.54,0x153858],
    [40,16.4,.5,0x185475],[43,16.3,.5,0x163449]];
  const corners=[];
  for(let i=0;i<4;i++)for(const a of [-.52,-.21,.21,.52])corners.push(i*PI/2+a);
  const bottle=section.map(([y,r,s,c],k)=>corners.map((a,i)=>{
    const x=sin(a),z=cos(a);
    const exponent=2+8*(s-.5);
    const radius=r/Math.pow(abs(x)**exponent+abs(z)**exponent,1/exponent);
    const point=V(x*radius,y,z*radius*(.865+.135*(1-min(1,(s-.5)*3))));
    const highlight=[.97,1.15,.76,1.03][i%4]+.07*sin(i*1.33+k*.54);
    return {point,c:C(c,highlight)};
  }));
  for(let k=0;k<bottle.length-1;k++){
    for(let i=0;i<corners.length;i++) {
      const j=(i+1)%corners.length;
      const q=[bottle[k][i],bottle[k][j],bottle[k+1][j],bottle[k+1][i]];
      polygon(glass,q.map(p=>p.point),q.map(p=>p.c),[[i/16,k/17],[(i+1)/16,k/17],
        [(i+1)/16,(k+1)/17],[i/16,(k+1)/17]]);
      if(k===0)polygon(glass,[origin,q[1].point,q[0].point],0x19415c);
    }
  }
  lathe(gilt,origin,up,[
    [38,16.55,old],[38.8,18.5,brass],[40.5,18.5,pale],[41.2,17.1,umber],
    [42.2,17.1,old],[42.9,17.8,brass],[46,17.8,old],[46.9,17.2,old],
    [47.7,17.4,pale],[48.5,19,brass],[50.9,19,pale],[51.8,18.2,pale],
    [51.8,14.1,brass],[51,13.4,old],[48.6,13.4,0x38263a],[40,13.4,umber]],40,false);
  lathe(ink,origin,up,[[45.8,13.8,0x08142c],[49.1,13.55,0x122945],
    [48.62,12.8,0x0c1b36],[48.28,11,0x07132d]],40);

  // Joint of a hinged dust cover. The axis runs through three knuckles.
  const hingeDir=V(-.875,0,-.484).normalize();
  const pin=V(-hingeDir.z,0,hingeDir.x);
  const hinge=V(0,48.85,0).addScaledVector(hingeDir,19.15);
  lathe(gilt,hinge,pin,[[-10.2,1.36,old],[-9.7,2,pale],[-9.2,2.15,brass],
    [-8.8,1.37,old],[8.8,1.37,brass],[9.2,2.15,pale],[9.7,2,old],[10.2,1.36,brass]],16);
  for(const [a,b] of [[-9,-4.2],[-3.85,3.85],[4.2,9]]) {
    lathe(gilt,hinge,pin,[[a,2.44,pale],[a+.46,2.88,brass],[b-.46,2.88,pale],[b,2.44,old]],14);
  }
  const lidNormal=hingeDir.clone().multiplyScalar(-.84).addScaledVector(up,.543).normalize();
  const lidCenter=hinge.clone().addScaledVector(up,15.9).addScaledVector(hingeDir,10.27);
  lathe(gilt,lidCenter,lidNormal,[[-6.4,5.3,pale],[-5.6,7.6,brass],[-4.1,13.8,old],
    [-3.4,16.9,pale],[-2.9,18.7,brass],[-1.3,19.2,pale],[.56,19.2,brass],
    [1.23,18.45,pale],[1.23,16.4,brass],[.35,15.44,old],[.3,13.62,umber]],36);
  lathe(liner,lidCenter,lidNormal,[[0,13.7,0x64372a],[.9,13.8,0x996044],
    [2.52,13.13,0x956440],[3.1,12.49,0x694734],[3.1,11.5,0x92603f],
    [3.3,10,0xae7751]],28);
  lathe(gilt,lidCenter,lidNormal,[[-9.4,3.5,brass],[-8.8,5.5,pale],[-7.7,5.58,old],[-6,4,old]],20);
  // The circular seal has picked up a dark crescent of ink at the hinge.
  const down=hinge.clone().sub(lidCenter).normalize();
  const stain=(t,r)=>lidCenter.clone().addScaledVector(lidNormal,3.38)
    .addScaledVector(down,cos(t)*r).addScaledVector(pin,sin(t)*r);
  for(let i=0;i<26;i++){
    const q=k=>-1.24+2.37*k/26;
    const inner=k=>9.82-(1.9+.68*sin(k*1.28)+.54*cos(k*2.1))*sin(PI*k/26);
    polygon(liner,[stain(q(i),inner(i)),stain(q(i),10),stain(q(i+1),10),stain(q(i+1),inner(i+1))],
      [0x623f33,0x362a34,0x362a34,0x623f33]);
  }
  for(const [t,r,b] of [[.5,6.2,1.37],[.15,5.2,.6],[-.38,7.1,.63],[-.7,5.7,.44]]) {
    const o=stain(t,r);
    for(let i=0;i<9;i++)polygon(liner,[o,stain(t+sin(i*TAU/9)*b/r,r+b*cos(i*TAU/9)),
      stain(t+sin((i+1)*TAU/9)*b/r,r+b*cos((i+1)*TAU/9))],0x553638);
  }

  // Tubes follow the local curve rather than shearing a flat outline.
  function sweep(m,points,radii,colors,n=8) {
    const rings=[];
    for(let i=0;i<points.length;i++){
      const along=points[min(points.length-1,i+1)].clone().sub(points[max(0,i-1)]).normalize();
      const u=abs(along.z)<.85?V(0,0,1):V(1,0,0);
      u.addScaledVector(along,-u.dot(along)).normalize();
      const v=along.clone().cross(u);
      const row=[];
      for(let j=0;j<n;j++){
        const a=TAU*j/n;
        row.push(points[i].clone().addScaledVector(u,cos(a)*radii[i]).addScaledVector(v,sin(a)*radii[i]));
      }
      rings.push(row);
    }
    for(let j=0;j<n;j++) {
      const k=(j+1)%n,q=rings.length-1;
      for(let i=0;i<q;i++) polygon(m,[rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]],
        [colors[i],colors[i],colors[i+1],colors[i+1]]);
      polygon(m,[points[0],rings[0][k],rings[0][j]],colors[0]);
      polygon(m,[points[q],rings[q][j],rings[q][k]],colors[q]);
    }
  }

  // The calamus is pared clean above the ink. The rachis gets thinner as
  // the vane curls away, and has a narrow ridge on its convex face.
  const curve=new THREE.CubicBezierCurve3(V(-3,30,-3),V(26,64,6),V(31,134,-14),V(125,186,-11));
  const path=t=>curve.getPoint(t);
  const width=t=>2.12*(1-t)**.69+.129;
  const samples=Array.from({length:65},(_,i)=>i/64);
  const ivory=t=>t<.151?0x132a3f:t<.17?0x815537:t<.29?0xd79952:t<.64?0xe8b973:0xf5da9a;
  sweep(shaft,samples.map(path),samples.map(width),samples.map(ivory),10);
  const ridge=samples.slice(10,63);
  sweep(shaft,ridge.map(t=>path(t).add(V(0,0,width(t)*.932))),ridge.map(t=>width(t)*.22),
    ridge.map(()=>0xffe3a9),5);
  // A pair of dark menisci around the dipped stem.
  lathe(ink,path(.156),up,[[-.6,3.49,0x0f223a],[.1,3.23,0x172c46],[.55,2.15,0x091b2d]],18,false);
  // One stray run from the last dip. It narrows as it crosses the threads,
  // beads up again on the shoulder and hangs from the glass.
  const drip=[
    [1,48.51,12.9,1.63],[1.2,50.37,13.48,1.74],[1.2,51.68,14.48,1.78],
    [1.23,51.6,17.6,1.54],[1.23,50.79,18.77,1.4],[1.43,49,19.08,1.17],
    [1.55,47.45,17.8,1.04],[1.63,46,17.82,.95],[1.79,43.27,17.85,.79],
    [2,41.54,17.21,1.04],[2.1,40.52,18.36,.98],[2.25,39.1,18.47,.89],
    [2.48,38.14,18.15,.8],[2.65,36.17,20.1,.94],[2.62,34.36,23.92,1.02],
    [2.8,32.73,27.4,1.16],[2.78,30.67,28.72,1.23],[2.6,28.55,29.29,1.88],
    [2.55,27.5,29.36,1.82],[2.52,26.5,29.38,1.24],[2.5,26,29.36,.26]];
  sweep(ink,drip.map(([x,y,z])=>V(x,y,z)),drip.map(p=>p[3]),drip.map(()=>0x131932),9);

  // Each barb is swept up from the spine. Small changes to its width and
  // angle make actual gaps between bundles, visible from either side.
  const ramp=[[0,0],[.045,.51],[.12,.79],[.23,.90],[.35,1],[.50,.955],
    [.65,.84],[.78,.68],[.90,.395],[.966,.152],[1,.015]];
  const radius=q=>{
    let i=1;while(i<ramp.length-1&&ramp[i][0]<q)i++;
    const [a,w]=ramp[i-1],[b,k]=ramp[i];
    return w+(k-w)*(q-a)/(b-a);
  };
  for(const side of [1,-1]){
    const count=side===1?60:54;
    const slots=side===1?[[3,.40],[7,.72],[13,.43],[21,.79],[24,.34],[38,.59],[45,.30],[51,.68]]:
      [[3,.72],[6,.56],[9,.38],[16,.61],[23,.28],[30,.76],[32,.45],[41,.59],[48,.32]];
    const start=side===1 ? .306 : .323;
    const vane=(f,u,hair=0)=>{
      const q=min(1,max(0,f));
      const t=start+(1-start)*q;
      const adv=(.078+.038*sin(q*PI*1.4))*(1-q**3)*u+.016*u*u*(1-q);
      const s=min(1,t+adv);
      const point=path(s), tangent=curve.getTangent(s);
      const lateral=V(-tangent.y,tangent.x,0).normalize();
      const w=(side===1?21.3:17.55)*radius(q)*(1+.027*sin(13*q+(side>0?0:2)));
      const arc=(.27*sin(t*6.7+1.8)-.17)*side*u-.37*u*u;
      point.addScaledVector(lateral,side*w*u);
      point.z+=w*arc+hair;
      return point;
    };
    const tint=(f,u,brightness)=>{
      const base=C(side===1?0xd5ba93:0xdec293);
      const edge=C(side===1?0xebd2b3:0xeed7a6);
      const c=base.lerp(edge,u*.82);
      c.lerp(C(0xb68350),.48*(1-u)**3+.28*(1-f)**6);
      const tip=f+.053*u+.013*sin(f*41+u*5);
      c.lerp(C(0x77533d),min(.85,max(0,(tip-.826)*11))*(.44+.54*u));
      if(tip>.765&&tip<.808)c.lerp(C(0x95613e),.28+.31*u);
      return c.multiplyScalar(brightness*(.92+.08*sin(12*f+u*1.65)));
    };
    const gaps=Array(count+1).fill(0);
    for(const [i,v] of slots)gaps[i]=v;
    const offsets=gaps.map((_,i)=>i>0&&i<count?(random()-.5)*.63:0);
    const cols=[0,.19,.39,.59,.765,.905,1];
    for(let i=0;i<count;i++){
      const value=.88+random()*.18;
      const edgeAt=(k,u,sign)=>{
        const gap=gaps[k],lift=gap?max(0,u+gap-1)/gap:0;
        const f=(k+offsets[k]*u+sign*lift*gap*.91)/count;
        const cut=u*(1-lift*.038);
        const point=vane(f,cut,sign*.52*lift);
        const shade=tint(f,u,value*(sign>0 ? .88 : 1.08));
        return {point,shade,uv:[.5+side*u*.5,f]};
      };
      for(let k=0;k<cols.length-1;k++){
        const a=cols[k],b=cols[k+1];
        const q=[edgeAt(i,a,1),edgeAt(i+1,a,-1),edgeAt(i+1,b,-1),edgeAt(i,b,1)];
        if(side<0)q.reverse();
        polygon(plume,q.map(v=>v.point),q.map(v=>v.shade),q.map(v=>v.uv));
      }
    }
    // Wisps remaining at the trimmed lower edge.
    for(let i=0;i<5;i++){
      const y=.272+i*.011+random()*.006;
      const len=4+8*random()+i*.99;
      const p=path(y);
      const tip=p.clone().add(V(side*len*(.16+.42*random())+5,len*(.91+.48*random()),(random()-.6)*8));
      const arc=new THREE.QuadraticBezierCurve3(p,p.clone().add(V(side*len*.5,len*.47,3)),tip);
      const samples=[0,.24,.52,.76,.97];
      sweep(plume,samples.map(t=>arc.getPoint(t)),[.18,.46,.44,.19,.041],
        [0xc49457,0xe4c68f,0xe9d5b5,0xf3dfb2,0xffe9d4],4);
    }
  }
  for(const m of layers) {
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,m.material);
    mesh.name=m.name;group.add(mesh);
  }
  return group;
}
