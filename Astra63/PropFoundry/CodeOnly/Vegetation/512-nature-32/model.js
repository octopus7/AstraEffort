import * as THREE from 'three';

export const view=[.37,.48,1];

const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const up = V(0,1,0);
const {sin,cos,PI} = Math, tau = 2*PI;
const polar = (a,r=1,h=0) => V(r*cos(a),h,r*sin(a));
const color = hex => new THREE.Color(hex);
const tint = (c,k) => c.clone().multiplyScalar(k);
const mix = (a,b,t) => a.clone().lerp(b,t);
function frame(n) {
  const u = V().crossVectors(Math.abs(n.y)>.9 ? V(0,0,1) : up,n).normalize();
  const v = V().crossVectors(n,u);
  return a => u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
}

// Index each surface independently, so hard edges and the folds in the foliage stay crisp.
class Surface {
  constructor(name,roughness=.8,metalness=0) {
    this.name=name;
    this.p=[]; this.c=[]; this.f=[];
    this.roughness=roughness; this.metalness=metalness;
  }
  point(p,c) {
    this.p.push(p.x*.001,p.y*.001,p.z*.001); this.c.push(c.r,c.g,c.b);
    return this.p.length/3-1;
  }
  quad(a,b,c,d) { this.f.push(a,b,d, b,c,d); }
  join(A,B,wrap=true) {
    for(let j=0;j<A.length-(wrap?0:1);j++) {
      const k=(j+1)%A.length;
      this.quad(A[j],A[k],B[k],B[j]);
    }
  }
  cap(row,p,c,flip=false) {
    const tip=this.point(p,c);
    for(let j=0;j<row.length;j++) {
      const a=row[j], b=row[(j+1)%row.length];
      this.f.push(tip,flip?b:a,flip?a:b);
    }
    return tip;
  }
  solid(p,x,y,z,c,segments=7,rings=3) {
    let row;
    for(let i=1;i<rings;i++) {
      const a=PI*i/rings, r=sin(a);
      const next=Array.from({length:segments},(_,j)=>{
        const b=j*tau/segments;
        return this.point(p.clone().add(V(r*x*cos(b),y*cos(a),r*z*sin(b))),tint(c,1+.18*cos(a)));
      });
      if(row) this.join(row,next);
      else this.cap(next,p.clone().addScaledVector(up,y),tint(c,1.18),true);
      row=next;
    }
    this.cap(row,p.clone().addScaledVector(up,-y),tint(c,.65));
  }
  stem(path,radii,c,steps=5) {
    const axis=path.at(-1).clone().sub(path[0]).normalize(), ring=frame(axis);
    let row;
    for(let i=0;i<path.length;i++) {
      const next=Array.from({length:steps},(_,j)=>{
        const p=path[i].clone().addScaledVector(ring(tau*j/steps),radii[i]);
        if(path[i].y===0) p.y=0;
        return this.point(p,tint(c,.53+.47*i/(path.length-1)));
      });
      if(row) this.join(row,next);
      else if(path[i].y===0) this.cap(next,path[i],c,true);
      row=next;
    }
  }
  finish(root) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setIndex(this.f); g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:this.name,roughness:this.roughness,
      metalness:this.metalness,vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,m); mesh.name=this.name;
    root.add(mesh);
  }
}


// Millimetres in the planting sketch. Surface.point emits metres.
export function createProp() {
  const root=new THREE.Group();
  root.name='Park rose | remontant shrub';
  let seed=11625;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const between=(a,b)=>a+(b-a)*rand();
  const leaf=new Surface('Evergreen pinnate foliage',.55);
  const stems=new Surface('Olive canes and ochre thorns',.8);
  const corolla=new Surface('Blush pink double roses',.73);
  const buds=new Surface('Crimson rosebuds',.72);
  const calyx=new Surface('Folded green sepals',.7);
  const flowers=[];

  function sepalSet(p,n,r,isBud) {
    const ring=frame(n), c=color(0x637c35);
    const q=p.clone().addScaledVector(n,-r*.08);
    calyx.solid(q,r*.235,r*.21,r*.235,c,7,3);
    for(let j=0;j<5;j++) {
      const a=j*tau/5;
      const ray=ring(a), side=ring(a+PI/2);
      const base=q.clone().addScaledVector(n,-r*.13);
      const tip=p.clone().addScaledVector(ray,r*(isBud?.42:.69))
        .addScaledVector(n,r*(isBud?.94:between(-.19,.05)));
      const mid=p.clone().addScaledVector(ray,r*(isBud?.54:.32)).addScaledVector(n,r*(isBud?.36:-.03));
      const b=calyx.point(base,tint(c,.72)), t=calyx.point(tip,tint(c,1.3));
      const l=calyx.point(mid.clone().addScaledVector(side,-r*.19),c);
      const h=calyx.point(mid.clone().addScaledVector(n,.065*r),tint(c,1.33));
      const m=calyx.point(mid.clone().addScaledVector(side,r*.19),c);
      calyx.f.push(b,l,h,b,h,m,t,h,l,t,m,h);
    }
  }
  function rose(p,n,r,openness,blush) {
    sepalSet(p,n,r,false);
    flowers.push({center:p.clone().addScaledVector(n,r*.53),n,r});
    const ring=frame(n), start=tau*rand();
    const lip=mix(color(0xff5474),color(0xffc3a0),blush);
    const body=mix(color(0xb70336),color(0xf13354),blush);
    const shadow=color(0x82092c);
    corolla.solid(p.clone().addScaledVector(n,r*.48),r*.22,r*.21,r*.22,body,8,3);
    const bowl=Array.from({length:12},(_,j)=>corolla.point(
      p.clone().addScaledVector(n,r*.43).addScaledVector(ring(j*tau/12),r*.54),body));
    corolla.cap(bowl,p.clone().addScaledVector(n,r*.18),shadow);
    // Reflexed guard petals give way to a denser upright pinwheel in the centre.
    for(const [layer,count,radius,height] of [[0,5,1,.46],[1,5,.788,.615],[2,4,.54,.736],[3,3,.295,.784]]) {
      const slope=openness*radius;
      for(let j=0;j<count;j++) {
        const angle=start+j*tau/count+layer*2.025+between(-.08,.08);
        const h=height*between(.92,1.09)+.55*radius*(1-openness)+.13;
        const spread=radius*(.35+.65*openness)*between(.92,1.04);
        const shade=between(.86,1.08);
        let prev;
        for(const [t,dist,width] of [[0,.04,.53],[.38,.56,.91],[.76,.784,1.1],[1,1,.84]]) {
          const row=[];
          for(let i=0;i<=6;i++) {
            const u=(i-3)/3, f=u*u, edge=t**4;
            const a=angle+u*4.9*width/count+.31*t;
            const d=spread*dist*(1+.155*u-.15*f*edge)+.075*t*(1-slope)*sin(PI*t);
            const y=h*(t-.216*f*f*edge)+.2*slope*sin(PI*t)+.037*(sin(4*u+j)+u)*edge;
            const v=p.clone().addScaledVector(n,r*y).addScaledVector(ring(a),r*d);
            const c=mix(mix(shadow,body,t),lip,edge*(.92-.16*layer));
            row.push(corolla.point(v,tint(c,shade*(.94+.08*u))));
          }
          if(prev) corolla.join(prev,row,false);
          prev=row;
        }
      }
    }
    let prev;
    for(let i=0;i<=19;i++) {
      const t=i/19, a=start+3.52*PI*t;
      const v=p.clone().addScaledVector(ring(a),(.01+.182*t)*r);
      const row=[corolla.point(v.clone().addScaledVector(n,r*.48),shadow),
        corolla.point(v.clone().addScaledVector(n,r*(.935+.06*t)),mix(body,lip,.21+t*.14))];
      if(prev) corolla.join(prev,row,false);
      prev=row;
    }
  }
  function rosebud(p,n,size) {
    sepalSet(p,n,size,true);
    const ring=frame(n);
    let prev;
    for(const [t,r,hex] of [[0,.1,0x782437],[.28,.47,0xae223d],[.75,.52,0xda2646],[1.08,.34,0xec4460],[1.24,.17,0xff817a]]) {
      const row=Array.from({length:9},(_,i)=>{
        const a=tau*i/9+t*.77;
        return buds.point(p.clone().addScaledVector(n,size*t).addScaledVector(ring(a),r*size),tint(color(hex),i%3===0?.74:1));
      });
      if(prev) buds.join(prev,row);
      prev=row;
    }
    buds.cap(prev,p.clone().addScaledVector(n,1.2*size),color(0x941127));
  }

  function leaflet(p,angle,slope,length,c) {
    const width=length*between(.31,.41), twist=between(-.41,.41);
    const tangent=polar(angle), s=polar(angle+PI/2);
    const point=(t,u,h,k)=>{
      const pos=p.clone().addScaledVector(tangent,length*t).addScaledVector(s,width*u)
        .addScaledVector(up,length*(slope*t+.14*sin(PI*t))+width*(twist*u+h));
      return leaf.point(pos,tint(c,k));
    };
    const center=[point(0,0,0,.48),point(.51,0,.21,1.19),point(1,0,0,1.26)];
    for(const side of [-1,1]) {
      const edge=[[.24,.71],[.44,1],[.424,.87],[.65,.94],[.63,.81],[.82,.63]]
        .map(([t,w])=>point(t,w*side,-.09*w,.65+.43*t));
      const row=[center[0],...edge,center[2]];
      for(let i=0;i<row.length-1;i++) {
        if(side>0) leaf.f.push(center[1],row[i],row[i+1]);
        else leaf.f.push(center[1],row[i+1],row[i]);
      }
    }
  }
  function frond(p,a,size,rise,sun) {
    const c=mix(color(0x144936),color(0x669636),Math.max(0,Math.min(1,sun+between(-.16,.22))));
    const mid=p.clone().add(polar(a,size*.34,size*(.34*rise+.046)));
    const end=p.clone().add(polar(a+.08,size*.62,size*rise*.62));
    const first=mix(p,mid,.69);
    stems.stem([p,mid,end],[1.85,1.46,.78],mix(c,color(0x95723b),.36),4);
    for(const sign of [-1,1]) {
      leaflet(first,a+sign*1.22,rise*.47+between(-.25,.32),size*.39,tint(c,.86));
      leaflet(mix(mid,end,.48),a+sign*.89,rise*.76+between(-.17,.23),size*.416,c);
    }
    leaflet(end,a+between(-.16,.18),rise-.09,size*.49,tint(c,1.12));
  }
  function thorn(p,a) {
    const ray=polar(a), across=polar(a+PI/2);
    const c=color(0xa3613f);
    const root=p.clone().addScaledVector(ray,3);
    const corner=[root.clone().addScaledVector(up,7),root.clone().addScaledVector(across,4),
      root.clone().addScaledVector(up,-7),root.clone().addScaledVector(across,-4)];
    stems.cap(corner.map(q=>stems.point(q,c)),p.clone().addScaledVector(ray,16).addScaledVector(up,-7),color(0xca8f52));
  }
  // Full canes radiate from a low, woody graft. The second flush sprouts below the flowers.
  stems.stem([V(),V(5,17,-3),V(6,45,-5),V(2,111,12)],[48,36,31,19],color(0x724831),9);
  for(let j=0;j<6;j++){
    const a=j*tau/6;
    stems.stem([polar(a,59,0),polar(a+.17,33,16),V(5,59,-3)],[9,15,18],color(0x855739),5);
  }
  const arrangement=[
    [-384,419,49,69,.78],[-248,541,161,75,.96],[-80,360,306,81,.91],[148,471,263,73,.8],
    [350,352,129,76,1],[336,532,-112,66,.76],[138,407,-323,69,.96],[-168,503,-263,80,.9],
    [-338,336,-172,63,.72],[-116,676,-54,81,.87],[80,614,55,74,.96],[171,702,-135,72,.73]
  ];
  for(let i=0;i<arrangement.length;i++) {
    const [x,y,z,r,open]=arrangement[i];
    const p=V(x,y,z), angle=Math.atan2(z,x), side=i%2?1:-1;
    const n=polar(angle+between(-.44,.44),i>=9?.55:1,between(.52,1.12)).normalize();
    if(i===9) n.set(-.36,.91,.59).normalize();
    if(i===1) n.set(-.72,.75,.96).normalize();
    if(i===11) n.set(.69,.91,.32).normalize();
    const foot=V(3,between(13,67),2);
    const a=mix(foot,p,.26).add(polar(angle+.24*side,between(-22,37),25));
    const b=mix(foot,p,.45).add(polar(angle-.45*side,between(35,68),8));
    const d=mix(foot,p,.72).add(polar(angle+.75*side,between(22,60),-20));
    const e=p.clone().addScaledVector(n,-57);
    const cane=[foot,a,b,d,e,p];
    stems.stem(cane,[12,9,7,5.5,4,3],color(0x6f8139),6);
    for(let j=1;j<=4;j++) {
      const base=cane[j], dir=angle+side*(j%2?-.79:.88);
      frond(base,dir,between(140,186),between(-.15,.52),.14*j);
      if(j===2 || j===3) frond(base,angle+side*(j%2?1.05:-1.09),between(124,169),between(-.22,.47),.13*j);
      thorn(mix(cane[j-1],base,.79),dir+1.8);
    }
    rose(p,n,r,open,between(.18,.87));

    const budAngle=angle+side*1.13;
    const fork=mix(b,d,.71);
    const budBase=fork.clone().add(polar(budAngle,between(74,114),between(34,69)));
    const budTip=budBase.clone().add(polar(budAngle+.4*side,between(23,59),between(65,134)));
    const budAxis=budTip.clone().sub(budBase).normalize();
    stems.stem([fork,budBase,budTip],[4,3.3,2.4],color(0x738445),5);
    frond(budBase,budAngle+side*.43,between(101,152),.3,.67);
    frond(mix(budBase,budTip,.55),budAngle-side*1.43,between(81,105),.42,.77);
    rosebud(budTip,budAxis,between(22,36));

    // Lower, arching laterals break up the outline near the foot.
    const low=a.clone().add(polar(angle+.34,between(91,147),between(31,65)));
    const end=low.clone().add(polar(angle+.17,between(61,105),between(13,58)));
    stems.stem([a,low,end],[6,4.6,2.1],color(0x527538),5);
    frond(low,angle+1.12,158,-.34,.21);
    frond(end,angle-.72,between(106,141),-.13,.26);
    frond(end,angle+.29,between(136,164),.38,.37);
    const save=seed;
    frond(mix(d,e,.35),angle+side*.93,between(145,188),between(.04,.73),.51);
    frond(fork,budAngle-side*.78,between(155,193),between(.13,.58),.43);
    frond(mix(a,b,.52),angle+.15,between(156,218),between(.08,.47),.26);
    frond(mix(foot,a,.49),angle+side*.4,between(109,161),between(-.08,.27),.12);
    seed=save;
  }
  // Bend encroaching leaflets behind the petals while leaving the stems attached.
  for(let i=0;i<leaf.p.length;i+=3) {
    const p=V().fromArray(leaf.p,i).multiplyScalar(1000);
    for(const {center,n,r} of flowers) {
      const offset=p.clone().sub(center), along=offset.dot(n);
      const radial=offset.addScaledVector(n,-along).length();
      if(radial<r*1.05 && along>-.51*r && along<.82*r)
        p.addScaledVector(n,-(along+.51*r)*Math.min(1,(1.05-radial/r)*4));
    }
    p.multiplyScalar(.001).toArray(leaf.p,i);
  }
  for(const s of [leaf,stems,corolla,buds,calyx]) s.finish(root);
  return root;
}
