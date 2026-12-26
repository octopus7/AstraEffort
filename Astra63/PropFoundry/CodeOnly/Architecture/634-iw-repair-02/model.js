import * as THREE from 'three';

// 4 m factory bay on the 1 m grid. Brickwork x = ±2, z = ±.175, y = 0..4.
// +Z street. Reserve 2.34 m in front of the wall centre for the raking shores.
// Clear masonry opening 1.60 × 1.60 m, sill y = 1.25 m.
export const view = [.55,.34,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Damaged mill wall • paired oak raking shores';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=value=>new THREE.Color(value);
  const X=V(1),Y=V(0,1),Z=V(0,0,1),world=[X,Y,Z];
  let seed=76348;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tint=(h,variation=.14)=>C(h).multiplyScalar(1+variation*(rand()*2-1));
  const batches=[];
  function surface(name,roughness,metalness=0) {
    const p=[],rgb=[],uv=[],n=[],tri=[];
    batches.push(()=>{
      const g=new THREE.BufferGeometry();
      for(const [name,values,size] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',rgb,3]]){
        g.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
      }
      g.setIndex(tri);
      const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,side:THREE.DoubleSide});
      m.name=name;
      const part=new THREE.Mesh(g,m);part.name=name;root.add(part);
    });
    return function face(points,normal,paint){
      const start=p.length/3;
      const perp=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0]));
      const flip=perp.dot(normal)<0;
      const ax=points[1].clone().sub(points[0]).normalize(),ay=normal.clone().cross(ax).normalize();
      for(const [i,q] of points.entries()){
        p.push(q.x,Math.max(0,q.y),q.z);
        n.push(normal.x,normal.y,normal.z);
        rgb.push(...(Array.isArray(paint)?paint[i]:paint).toArray());
        uv.push(q.dot(ax),q.dot(ay));
      }
      for(let k=2;k<points.length;k++) {
        if(flip)tri.push(start,start+k,start+k-1);else tri.push(start,start+k-1,start+k);
      }
    };
  }
  const brick=surface('Weathered red clay • English mill brick',.93);
  const lime=surface('Shell lime mortar and frost cracks',1);
  const stone=surface('Warm granite water table and sill',.92);
  const oak=surface('Honey oak shores and silvered boards',.83);
  const fittings=surface('Forged iron bolts, straps and washers',.51,.61);
  const frame=surface('Bottle teal lead paint on iron sash',.54,.18);
  const panes=surface('Smoke blue window glass and chipped edges',.22,.26);

  function point(p,axes,coords){
    return p.clone().addScaledVector(axes[0],coords[0]).addScaledVector(axes[1],coords[1]).addScaledVector(axes[2],coords[2]);
  }
  function box(f,p,size,bevel,col,axes=world){
    const half=size.map(n=>n/2);
    const r=Math.min(bevel,Math.min(...half)*.8);
    const local=(signs,side)=>point(p,axes,half.map((s,k)=>signs[k]*(s-(k===side?0:r))));
    for(let i=0;i<3;i++){
      const j=(i+1)%3,k=(i+2)%3;
      for(const side of [-1,1]){
        const corners=[];
        for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          const signs=[];
          signs[i]=side;signs[j]=a;signs[k]=b;
          corners.push(local(signs,i));
        }
        f(corners,axes[i].clone().multiplyScalar(side),col);
      }
      if(r>0)for(const a of [-1,1])for(const b of [-1,1]){
        const sign=[];
        sign[i]=a;sign[j]=b;sign[k]=1;
        const edge=[local(sign,i),local(sign,j)];
        sign[k]=-1;
        edge.push(local(sign,j),local(sign,i));
        const normal=axes[i].clone().multiplyScalar(a).addScaledVector(axes[j],b).normalize();
        f(edge,normal,col.clone().multiplyScalar(1.045));
      }
    }
    if(r>0)for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
      const signs=[x,y,z];
      boxCorner(signs);
    }
    function boxCorner(signs){
      const normal=point(V(),axes,signs).normalize();
      f([local(signs,0),local(signs,1),local(signs,2)],normal,col);
    }
  }
  function cylinder(p,axis,r,h,sides,paint){
    const u=(Math.abs(axis.x)>.8?Y:X).clone().cross(axis).normalize(),v=axis.clone().cross(u);
    const a=[],b=[];
    for(let i=0;i<sides;i++){
      const t=i*Math.PI*2/sides+.21;
      const q=p.clone().addScaledVector(u,r*Math.cos(t)).addScaledVector(v,r*Math.sin(t));
      a.push(q);b.push(q.clone().addScaledVector(axis,h));
    }
    fittings(a,axis.clone().negate(),paint);fittings(b,axis,paint.clone().multiplyScalar(1.23));
    for(let i=0;i<sides;i++){
      const j=(i+1)%sides,normal=a[i].clone().lerp(a[j],.5).sub(p).normalize();
      fittings([a[i],a[j],b[j],b[i]],normal,paint);
    }
  }
  function bolt(p,N=Z,r=.035){
    cylinder(p,N,r,.009,10,C(0x3e3732));
    cylinder(p.clone().addScaledVector(N,.009),N,r*.63,r*.52,6,C(0x77746a));
  }
  // Riven grain and occasional splits lie in the long faces of each timber.
  function timber(p,w,h,d,color,axes=world,silver=false){
    const sizes=[w,h,d];
    box(oak,p,sizes,.009,C(color),axes);
    const length=sizes.indexOf(Math.max(...sizes)),L=sizes[length];
    for(let side=0;side<3;side++){
      if(side===length)continue;
      const width=3-side-length,W=sizes[width];
      if(W<.057)continue;
      for(const sign of [-1,1]){
        const N=axes[side].clone().multiplyScalar(sign);
        const base=p.clone().addScaledVector(N,sizes[side]*.5+.0009);
        const q=(x,y)=>base.clone().addScaledVector(axes[width],x).addScaledVector(axes[length],y);
        for(let i=0;i<7;i++){
          const a=(rand()-.5)*W*.69,s=(rand()-.5)*L*.61;
          const r=(.06+.12*rand())*L,drift=(rand()-.5)*W*.07;
          const color2=rand()<.36?0xd3ad77:(silver?0x67503b:0x744125);
          const b=.0014+.004*rand();
          const hue=C(color).lerp(C(color2),.67);
          oak([q(a,s-r),q(a+b+drift,s),q(a+.45*drift,s+r),q(a-b+drift,s)],N,hue);
        }
      }
    }
  }
  const iron=C(0x414a48),teal=C(0x255052);
  const mortar=C(0xb8aa94);
  // The collapsed top courses are deliberately ragged on both faces.
  const breaks={28:[-.38,-.13],29:[-.625,.25],30:[-.875,.75],31:[-1.25,1.25]};
  function course(lo,hi,i,offset){
    const y=(i+.5)*.125;
    const topWear=i>=27?.012:0,underlap=i>=28?.012:0;
    box(lime,V((lo+hi)/2,y-(topWear+underlap)/2,0),[hi-lo-.018,.125-topWear+underlap,.321],0,mortar);
    for(let x=-2+offset-.25;x<hi-.0001;x+=.25){
      const a=Math.max(x,lo),b=Math.min(x+.25,hi);
      if(b-a<.04)continue;
      const width=b-a,variation=rand(),d=.35-.006*rand();
      const tone=tint(0xa7543c,.16).lerp(C(variation<.34?0x784035:0xc26442),variation<.34?.38:.2);
      if(i<6)tone.multiplyScalar(.79+.04*(i-2));
      if(i>27)tone.multiplyScalar(.89);
      const padA=a===-2?0:.0055,padB=b===2?0:.0055;
      const crown=i===31?.0055:0;
      const p=V((a+b+padA-padB)*.5,y+crown*.5,0);
      box(brick,p,[width-padA-padB,.114+crown,d],.0065,tone);
      if(width>.176&&Math.cos(a*21.7+i*27.196)>.35){
        for(const s of [-1,1]){
          const cx=p.x+.051*Math.cos(i+8*x+s),cy=y+.029*Math.sin(i*2+x+s);
          const pt=(dx,dy)=>V(cx+dx,cy+dy,s*(d*.5+.0009));
          brick([pt(-.024,.002),pt(-.013,.006),pt(.023,0),pt(.007,-.006)],Z.clone().multiplyScalar(s),tone.clone().multiplyScalar(.77));
          brick([pt(.029,-.012),pt(.034,-.016),pt(.027,-.018)],Z.clone().multiplyScalar(s),tone.clone().multiplyScalar(1.19));
        }
      }
    }
  }
  box(lime,V(0,.125,0),[4,.25,.33],0,mortar);
  for(let i=0;i<8;i++){
    box(stone,V(-1.75+i*.5,.125,0),[.49,.244,.415],.012,tint(0x998f80));
  }
  for(let i=2;i<32;i++){
    const cut=breaks[i]||(i===9?[-1,1]:i>=10&&i<=22?[-.8,.8]:i===23||i===24?[-1,1]:null);
    const offset=i%2?.125:0;
    if(cut){course(-2,cut[0],i,offset);course(cut[1],2,i,offset)}
    else course(-2,2,i,offset);
  }
  box(stone,V(0,1.1875,0),[2,.125,.482],.012,C(0xad9d82));
  box(stone,V(0,1.106,.184),[1.91,.048,.058],.006,C(0x90816b));
  box(lime,V(0,2.991,0),[2,.282,.34],0,mortar);
  for(let i=0;i<16;i++){
    if(i===7||i===8)continue;
    box(brick,V(-.9375+.125*i,2.99,0),[.115,.26,.379],.007,tint(0x9c4932,.2));
  }
  box(stone,V(0,2.988,0),[.245,.296,.411],.012,C(0xb09f83));

  // Offset fractures link the failed header and the remaining brick steps.
  function fault(points,side=1){
    const N=Z.clone().multiplyScalar(side);
    let prior;
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i];
      const w=(.004+.013*Math.sin(Math.PI*i/(points.length-1)));
      const prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)];
      const d=V(next[1]-prev[1],prev[0]-next[0],0).normalize();
      const p=V(x,y,.176*side);
      const row=[p.clone().addScaledVector(d,-w*.72),p.clone().addScaledVector(d,w),p.clone().addScaledVector(d,w+.005)];
      if(prior){
        lime([prior[0],prior[1],row[1],row[0]],N,C(0x442722));
        lime([prior[1],prior[2],row[2],row[1]],N,C(0xc77e55));
      }
      prior=row;
    }
  }
  for(const side of [-1,1]){
    fault([[-.19,3.499],[-.28,3.417],[-.26,3.36],[-.49,3.37],[-.56,3.244],[-.61,3.185],[-.59,3.12]],side);
    fault([[.98,2.887],[1.04,2.842],[1,2.746],[1.12,2.741],[1.155,2.625],[1.23,2.601],[1.241,2.5],[1.38,2.492],[1.439,2.35],[1.567,2.26],[1.527,2.169],[1.616,2.124],[1.63,2.021],[1.691,1.98]],side);
    fault([[-.88,1.125],[-.99,1.051],[-.972,.995],[-1.12,.911],[-1.16,.874],[-1.21,.86]],side);
  }
  // Steel sash in the reveal with missing panes and a temporary boarded repair.
  for(const s of [-1,1]){
    box(frame,V(s*.766,2.05,.022),[.065,1.6,.104],.007,teal);
    box(frame,V(0,2.05+s*.767,.022),[1.48,.065,.104],.006,teal);
    box(frame,V(0,2.05+s*.241,.03),[1.473,.035,.073],.004,teal);
  }
  for(const x of [-.367,0,.367])box(frame,V(x,2.05,.029),[x===0?.05:.029,1.472,.074],.005,teal);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const x=(i-1.5)*.367,y=2.05+(j-1)*.485;
    if((i===2&&j===2)||(i===1&&j===1)||(i===2&&j===1)){
      const edge=V(x-.17,y+.229,.019);
      const frag=(a,b)=>edge.clone().add(V(a,-b,0));
      for(const [a,b,h] of [[0,.117,.127],[.117,.248,.054],[.248,.34,.171]]){
        panes([frag(a,0),frag(b,0),frag(a+.032,h)],Z,C(0x85a09b));
      }
      panes([frag(.0,.46),frag(.088,.46),frag(0,.29)],Z,C(0x546e71));
      continue;
    }
    const lo=tint(0x385358),hi=tint(0x86a3a2);
    const q=(u,v)=>V(x+u,y+v,.015);
    panes([q(-.177,-.236),q(.177,-.236),q(.177,.236),q(-.177,.236)],Z,[lo,lo,hi,hi]);
    if((i+j)%2===0)panes([q(-.17,.031),q(.13,.231),q(.167,.231),q(-.17,.056)],Z,C(0x8eacab));
  }
  for(const [height,tilt,shade] of [[1.655,-.107,0x936643],[2.053,.255,0x9e8059]]){
    const axis=V(Math.cos(tilt),Math.sin(tilt),0);
    const axes=[axis,Z.clone().cross(axis),Z];
    const p=V(0,height,tilt>0?.267:.21);
    timber(p,2.023,.164,.054,shade,axes,true);
    for(const s of [-1,1]){
      const at=p.clone().addScaledVector(axis,s*.92).addScaledVector(Z,.027);
      for(const a of [-.043,.043])cylinder(at.clone().addScaledVector(Y,a),Z,.013,.007,7,iron);
      if(tilt>0)box(oak,V(at.x,at.y,.207),[.091,.132,.064],.005,C(0x8e633e),axes);
    }
  }

  // Wall spreaders transfer the load through the cleats and inclined shores to
  // a pair of staked sleepers. The keeper straps are bolted through both cheeks.
  const frontBar=[];
  for(const s of [-1,1]){
    const x=1.355*s,top=s<0?3.109:2.91;
    const H=top+.453;
    timber(V(x,.258+H/2,.257),.225,H,.156,0x9a602f);
    timber(V(x,.081,1.327),.36,.162,2.016,0x865032);
    timber(V(x,.281,2.036),.313,.24,.211,0xa96d37);
    timber(V(x,top+.195,.379),.235,.251,.094,0xba8246);
    for(const xx of [x-.081,x+.081]){
      bolt(V(xx,top+.238,.426),Z,.026);
      bolt(V(xx,.279,2.142),Z,.028);
    }
    for(const h of [.47,1.86,top+.399])bolt(V(x,h,.335));
    bolt(V(x,.162,.531),Y,.043);
    const foot=V(x,.214,1.855),nose=V(x,top,.34);
    const dy=nose.clone().sub(foot),length=dy.length(),axis=dy.normalize(),normal=X.clone().cross(axis);
    const axes=[X,axis,normal],mid=foot.clone().lerp(nose,.5);
    timber(mid,.22,length+.066,.223,s<0?0xb5753b:0xb07941,axes);
    for(const t of [.078,.903]){
      const p=foot.clone().lerp(nose,t);
      box(fittings,p,[.238,.085,.242],.006,iron,axes);
      bolt(p.clone().addScaledVector(normal,.121),normal,.033);
      for(const e of [-1,1]){
        const N=X.clone().multiplyScalar(e);
        bolt(p.clone().addScaledVector(N,.119),N,.028);
      }
    }
    for(const e of [-1,1]){
      const a=x+e*.119;
      timber(V(a,.208,2.206),.084,.416,.099,0x714229);
      box(fittings,V(a,.36,2.206),[.094,.049,.109],.004,iron);
      bolt(V(a,.21,2.256),Z,.021);
    }
    const t=(.805-foot.y)/(top-foot.y);
    const meet=foot.clone().lerp(nose,t);
    frontBar.push(meet.z+.168);
  }
  const dx=frontBar[1]-frontBar[0],dir=V(2.71,0,dx).normalize(),out=dir.clone().cross(Y);
  const tie=V(0,.805,(frontBar[0]+frontBar[1])*.5);
  timber(tie,3.161,.156,.087,0x996136,[dir,Y,out]);
  for(const s of [-1,1]){
    const p=tie.clone().addScaledVector(dir,s*1.355).addScaledVector(out,.044);
    bolt(p,out,.044);
  }
  for(const build of batches)build();
  return root;
}
