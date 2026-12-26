import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 갱도 환기구. The bottom mounting flange sits flush on a 1.30 m shaft opening.
export const view = [.72, .37, 1];
const {sin,cos,PI}=Math;
const tau=2*PI, start=1.02, bend=.89, exit=start+PI*.5*bend;
const cy=start+bend, cz=.655;
const Y=new T.Vector3(0,1,0), Z=new T.Vector3(0,0,1);
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const tint=c=>new T.Color(c);

// The elbow and its rolled seams all follow the same curved axis u.
function frame(u,p,r) {
  const a=Math.min(PI/2,Math.max(0,(u-start)/bend)), d=cos(p)*r;
  return vec(r*sin(p),Math.min(start,u)+(bend-d)*sin(a),
    cz-(bend-d)*cos(a)+Math.max(0,u-exit));
}

export function createProp(){
  const root=new T.Group();
  root.name='갱도 환기구';
  const pile=new Map();
  function finish(name,roughness,metalness) {
    const m=new T.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    pile.set(m,[]);
    return m;
  }
  const enamel=finish('Worn blue green enamel',.55,.27);
  const cast=finish('Charcoal cast iron',.61,.52);
  const steel=finish('Machined steel edges and wire guard',.35,.72);
  const yellow=finish('Ochre safety paint',.52,.23);
  const rotor=finish('Vermilion ventilator vanes',.39,.34);
  const bronze=finish('Bronze bearing cap',.31,.65);
  const dark=0x26333b, edge=0x8c9a99, iron=0x485b62, black=0x162328;
  function add(g,m,c,at) {
    if (c!==null) {
      const col=tint(c),rgb=[];
      for(let i=0;i<g.attributes.position.count;i++)rgb.push(...col);
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    }
    if (at) g.translate(...at);
    pile.get(m).push(g.index?g.toNonIndexed():g);
  }
  function cyl(m,c,r1,r2,h,pos,n,axis=Y) {
    const g=new T.CylinderGeometry(r1,r2,h,n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,axis));
    add(g,m,c,pos);
  }
  function bolt(pos,axis,size,col=edge) {
    cyl(cast,dark,size*1.27,size*1.3,size*.24,pos,10,axis);
    cyl(steel,col,size*.88,size,size*.69,pos.clone().addScaledVector(axis,size*.39),6,axis);
  }
  // Build a connected grid, with optional smooth closure around its first coordinate.
  function patch(n,k,m,fn,closed=false) {
    const points=[],uv=[],colors=[],tri=[];
    for(let i=0;i<=k;i++) for(let j=0;j<=n;j++){
      const [p,c]=fn(j/n,i/k,i,j);
      points.push(...p); colors.push(...c); uv.push(j/n,i/k);
      if(j&&i) {
        const d=i*(n+1)+j;
        tri.push(d-n-2,d-n-1,d,d-n-2,d,d-1);
      }
    }
    const g=new T.BufferGeometry();
    for(const [key,data,num] of [['position',points,3],['color',colors,3],['uv',uv,2]]) {
      g.setAttribute(key,new T.Float32BufferAttribute(data,num));
    }
    g.setIndex(tri);
    g.computeVertexNormals();
    if(closed) for(let i=0;i<=k;i++) {
      const a=i*(n+1),b=a+n,N=g.attributes.normal;
      const v=vec().fromBufferAttribute(N,a).add(vec().fromBufferAttribute(N,b)).normalize();
      N.setXYZ(a,...v); N.setXYZ(b,...v);
    }
    add(g,m,null);
  }
  function ring(m,rows,n=48) {
    patch(n,rows.length-1,m,(t,v,i)=>{
      const [u,r,color]=rows[i], a=t*tau;
      const f=1+.083*sin(4*a-2.7*u)+.047*sin(a*13+1.7*u)+.055*cos(a*7+u*5.5);
      return [frame(u,a,r),tint(color).multiplyScalar(f)];
    },true);
  }
  const duct=[[.05,.662,0x204346],[.2,.68,0x204346],[.44,.68,0x32676c],
    [.59,.68,0x468487],[.86,.68,0x477f85],[1.02,.68,0x326268]];
  for(let i=1;i<=18;i++)duct.push([start+(exit-start)*i/18,.68,0x428286]);
  duct.push([exit+.1,.68,0x305b64],[exit+.255,.68,0x263b46]);
  ring(enamel,duct);
  ring(cast,[[exit+.131,.581,black],...duct.slice(1,-2).reverse()
    .map(([u])=>[u,.581,black]),[.15,.581,black]]);
  // Hollow foot, machined rebates and raised rolled joints.
  ring(cast,[[.16,.582,black],[0,.582,black],[0,.874,iron],[.014,.895,edge],
    [.095,.895,iron],[.113,.878,edge],[.113,.714,dark],[.17,.704,iron],
    [.2,.696,edge],[.205,.675,dark]]);
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    bolt(frame(.116,a,.794),Y,.047);
  }
  function seam(u,w,r=.716) {
    ring(cast,[[u-w-.008,.678,black],[u-w,.702,dark],[u-w+.009,r,edge],
      [u+w-.009,r,iron],[u+w,r-.008,edge],[u+w+.003,.678,dark]]);
  }
  seam(.305,.047); seam(.615,.046); seam(.989,.056);
  seam(start+.485*(exit-start),.043); seam(exit+.031,.044);
  ring(yellow,[[.344,.681,0x865027],[.37,.684,0xd78927],[.545,.684,0xe5a039],[.58,.683,0x8d5223]]);
  for(let j=0;j<14;j++) {
    patch(4,3,cast,(x,y)=>{
      const a=(j+.51*x+.37*y)*tau/14;
      return [frame(.346+.23*y,a,.685),tint(0x292f31).multiplyScalar(.88+.19*y)];
    });
  }
  for(const u of [.99,exit+.032]) {
    for(let j=0;j<16;j++) {
      const a=tau*(j+.5)/16;
      const axis=frame(u,a,1).sub(frame(u,a,0)).normalize();
      cyl(steel,0x9b9988,.017,.024,.019,frame(u,a,.718),8,axis);
    }
  }
  // Two slim external copper lines, set off the curved casing by iron saddles.
  for(const sign of [-1,1]){
    const pts=[];
    const p=sign*1.685;
    for(let i=0;i<23;i++){
      const u=.689+(exit-.56)*i/22;
      const r=i===0||i===22?.655:i===1||i===21?.762:.777;
      pts.push(frame(u,p,r));
    }
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),35,.030,10),bronze,0xcf8450);
    for(const u of [.86,start+.485*(exit-start),exit-.082]){
      const out=frame(u,p,1).sub(frame(u,p,0));
      cyl(cast,iron,.053,.077,.145,frame(u,p,.736),8,out);
      cyl(steel,edge,.034,.04,.018,frame(u,p,.813),6,out);
    }
  }
  // Scattered dragged scuffs just above the seams, kept larger than fine surface noise.
  for(let i=0;i<32;i++) {
    const p=i*2.401;
    const u=[.22,.676,1.07,1.774,2.28][i%5]+.023*sin(i*3.1);
    const size=.071+.04*sin(i*13);
    patch(5,1,enamel,(x,y)=>{
      const skew=.007*sin(4*x+i);
      const width=.003+.006*sin(x*PI)*(.7+.3*cos(i));
      return [frame(u+skew+y*width,p+x*size,.681),tint(i%3===0?0x264a4e:0x81a6a0)];
    });
  }
  // Recessed intake bell, crown, sun-faded hazard paint and twelve fasteners.
  const lip=exit+.305;
  ring(cast,[[exit+.047,.676,dark],[exit+.076,.716,iron],[lip-.087,.716,iron],
    [lip-.068,.762,dark],[lip-.05,.78,edge],[lip+.02,.78,iron],
    [lip+.032,.765,edge],[lip+.032,.61,iron],[lip+.013,.592,dark],
    [lip-.175,.587,black],[lip-.19,.543,black]]);
  ring(yellow,[[lip-.049,.78,0x93522a],[lip-.038,.784,0xd08a2d],[lip+.015,.784,0xe29b38],
    [lip+.036,.764,0xffcc63],[lip+.038,.634,0xe09634],
    [lip+.03,.615,0xffbc57],[lip+.021,.602,0x965027]]);
  ring(steel,[[lip+.033,.748,iron],[lip+.047,.74,edge],[lip+.045,.733,iron],[lip+.031,.73,dark]]);
  for(let j=0;j<12;j++){
    const a=tau*(j+.5)/12;
    bolt(frame(lip+.043,a,.687),Z,.036,0xdad1b1);
    if(j%2===0) patch(6,1,yellow,(x,y)=>{
      return [frame(lip+.04,a+.073+x*(.049+.021*cos(j)),.717+.004*cos(x*8)-y*.01*sin(3*x)),
        tint(0x86512d)];
    });
  }

  const face=(r,a,d)=>frame(lip+d,a,r);
  cyl(cast,0x101c24,.594,.598,.032,face(0,0,-.175),48,Z);
  // Curled cast blades, varying both attack angle and chord from root to tip.
  for(let j=0;j<7;j++) {
    patch(12,9,rotor,(x,t)=>{
      const q=x*tau, c=cos(q);
      const r=.096+.463*t-.019*c*c*t*t;
      const a=j*tau/7+.53*t*t-.18*t+(.187+.104*sin(t*2.29))*c;
      const d=-.085+.052*c+.011*sin(q);
      const shade=tint(0x883527).lerp(tint(0xf06b36),.31+.66*t);
      if(t>.85)shade.lerp(tint(0xffb051),.55);
      shade.multiplyScalar(1-.25*c);
      return [face(r,a,d),shade];
    },true);
    patch(12,1,rotor,(x,t)=>{
      const q=x*tau,c=cos(q);
      return [face(.559-.019*c*c,j*tau/7+.35+(.187+.104*sin(2.29))*c,
        -.085+.052*c+.011*sin(q)*(1-t)),tint(0xffaa51)];
    });
  }
  // Safety grille mounted just ahead of the impeller.
  for(const r of [.303,.463,.599]){
    add(new T.TorusGeometry(r,r===.599?.018:.0105,7,44),steel,0x819092,face(0,0,.025));
  }
  for(let i=0;i<6;i++){
    const a=2*PI*i/6;
    const axis=vec(sin(a),-cos(a),0);
    cyl(steel,0x667779,.014,.014,.501,face(.36,a,.034),8,axis);
  }
  ring(cast,[[lip-.156,.147,black],[lip+.042,.171,iron],[lip+.062,.155,edge],[lip+.066,.098,dark]],32);
  ring(bronze,[[lip+.057,.129,0xa0522e],[lip+.077,.127,0xe99746],
    [lip+.096,.114,0xffcb75],[lip+.11,.08,0xd88238],[lip+.113,.039,0xfac976]],32);
  cyl(cast,dark,.054,.063,.031,face(0,0,.117),6,Z);
  cyl(steel,edge,.028,.032,.014,face(0,0,.138),12,Z);
  for(const [mat,geos] of pile) {
    const mesh=new T.Mesh(mergeGeometries(geos).translate(0,0,.0125),mat);
    mesh.name=mat.name; root.add(mesh);
  }
  return root;
}
