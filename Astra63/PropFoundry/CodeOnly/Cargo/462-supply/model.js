import * as THREE from 'three';

// Three 84 cm oak casks. Two heavy hemp slings cradle the triangular load.
// The lowest rope and hoop contact is at Y=0, the bung ends face +Z.
export const view=[.65,.38,1];

export function createProp(){
  const group=new THREE.Group();group.name='나무통 묶음';
  const V=THREE.Vector3,C=THREE.Color;
  const {PI,sin,cos,sqrt,abs}=Math,TAU=PI*2;
  let seed=4623382;
  const roll=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const tint=(c,v=.12)=>new C(c).multiplyScalar(1-v+roll()*2*v);
  const all=[];
  let bottom=Infinity;
  // Indexed strips preserve the softly planed edges and continuous rope twists.
  function bucket(name,roughness,metalness=0){
    const xyz=[],rgb=[],normal=[],uv=[],ids=[];
    const shape={
      p(v,n,c,u=0,t=0){
        xyz.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);
        rgb.push(c.r,c.g,c.b);uv.push(u,t);bottom=Math.min(bottom,v.y);
        return xyz.length/3-1;
      },
      strip(a,b){
        for(let j=1;j<a.length;j++){
          ids.push(a[j-1],b[j-1],b[j],a[j-1],b[j],a[j]);
        }
      },
      face(...v){for(let k=2;k<v.length;k++)ids.push(v[0],v[k-1],v[k])},
      solid(geometry,c,center,axis=new V(0,1,0)){
        const q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis);
        const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal'),uv=geometry.getAttribute('uv');
        const index=geometry.index;
        const start=xyz.length/3;
        for(let j=0;j<p.count;j++)this.p(new V().fromBufferAttribute(p,j).applyQuaternion(q).add(center),
          new V().fromBufferAttribute(n,j).applyQuaternion(q),new C(c),uv.getX(j),uv.getY(j));
        for(let j=0;j<(index?index.count:p.count);j++)ids.push(start+(index?index.getX(j):j));
        geometry.dispose();
      },
      save(){
        const g=new THREE.BufferGeometry();g.setIndex(ids);
        for(const [key,data,n] of [['position',xyz,3],['normal',normal,3],['color',rgb,3],['uv',uv,2]])
          g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
        const m=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness});
        const mesh=new THREE.Mesh(g,m);mesh.name=name;mesh.position.y=-bottom;
        group.add(mesh);
      }};
    all.push(shape);return shape;
  }
  const oak=bucket('Quarter sawn oak staves',.8),head=bucket('Planed oak heads and bungs',.82);
  const hoop=bucket('Worn blue black hoop iron',.45,.65),stud=bucket('Oxidised copper rivets',.48,.56);
  const rope=bucket('Three strand hemp lashing',.94),tie=bucket('Dark tarred whipping',.87);
  const R=z=>.296-.049*(z/.42)**2-.004*(z/.42)**4;
  const radial=(t,depth=0)=>new V(sin(t),cos(t),depth).normalize();
  const delta=.303,base=.318,upper=base+sqrt(3)*delta;
  const centers=[new V(-delta,base,.004),new V(delta,base,-.006),new V(0,upper,.009)];
  function cask(center,offset,headAngle,wood,end,plug,knotBoards){
    const at=(t,r,z)=>new V(center.x+sin(t)*r,center.y+cos(t)*r,center.z+z);
    const step=TAU/16,sections=[-.413,-.276,-.138,0,.138,.276,.413];
    // The recess continues behind the hairline seams between the planks.
    let prev;
    for(const z of sections){
      const row=[];
      for(let i=0;i<=32;i++){
        const t=TAU*i/32;
        row.push(oak.p(at(t,R(z)-.007,z),radial(t,z*.6),new C(0x4b2e21),i/32,z));
      }
      if(prev)oak.strip(prev,row);prev=row;
    }
    for(let j=0;j<16;j++){
      const t=offset+j*step,plank=tint(wood,.215),endLength=.417+roll()*.005;
      const cross=[-.495,-.434,0,.434,.495],depth=[-.006,-.0012,0,-.0012,-.006];
      let last;
      function row(z,r,dz,dr,shade,relief){
        const current=[];
        for(let i=0;i<cross.length;i++){
          const u=cross[i],angle=t+u*step;
          const bevel=i===0?-.63:i===4?.63:0;
          const n=new V(sin(angle+bevel)*dr,cos(angle+bevel)*dr,dz).normalize();
          const c=plank.clone().multiplyScalar(shade*(i===0||i===4?.62:i===2?1.07:.955));
          current.push(oak.p(at(angle,r+relief*depth[i],z),n,c,u+.5,z+.42));
        }
        if(last)oak.strip(last,current);last=current;
      }
      row(-.389,.217,0,-1,.48,0);
      row(-endLength,.217,-.55,-.83,.79,0);
      row(-endLength,.24,-1,.21,1.22,.52);
      for(const z of sections)row(z,R(z),z*.68,1,1.055-.1*abs(z),1);
      row(endLength,.24,1,.21,1.22,.52);
      row(endLength,.217,.55,-.83,.79,0);
      row(.389,.217,0,-1,.48,0);
      // A few long latewood lines follow the chord of each stave facet.
      for(let k=0;k<4;k++){
        const side=k%2?1:-1,s=1+Math.floor(roll()*4),za=sections[s],zb=sections[s+1];
        const x=.19+.56*roll(),w=.022+.044*roll();
        const points=[[-.2,.02],[.9,.34],[.53,.72],[-.25,.949],[-.62,.43]];
        const color=plank.clone().multiplyScalar(k===0?1.29:.71);
        const ids=points.map(([a,b])=>{
          const u=x+a*w,v=t+side*.434*step;
          const p=at(t,R(za),za).lerp(at(v,R(za)-.0012,za),u);
          const q=at(t,R(zb),zb).lerp(at(v,R(zb)-.0012,zb),u);
          return oak.p(p.lerp(q,b).addScaledVector(radial(t),.0006),radial(t,za*.65),color,u,b);
        });
        if(side>0)ids.reverse();
        oak.face(...ids);
      }
    }
    for(const z0 of [-.344,-.116,.116,.344]){
      const w=abs(z0)>.2?.023:.019;
      const steel=tint(0x434d57,.13);
      let prior;
      for(const [z,d,dz,shade] of [
        [z0-w,-.004,-.9,.56],[z0-w,.008,-.71,.74],[z0-w+.004,.012,.04,1.27],
        [z0+w-.004,.012,.05,.96],[z0+w,.008,.7,1.65],[z0+w,-.004,.93,.68]]){
        const row=[];
        for(let j=0;j<=32;j++){
          const t=offset+TAU*j/32;
          const c=steel.clone().multiplyScalar(shade*(.94+.084*sin(5*t+z*11)+.065*cos(9*t)));
          row.push(hoop.p(at(t,R(z)+d,z),radial(t,z*.66+3*dz),c,j/32,z));
        }
        if(prior)hoop.strip(prior,row);prior=row;
      }
      for(let j=0;j<6;j++){
        const t=offset+j*TAU/6+.12*PI;
        stud.solid(new THREE.CylinderGeometry(.007,.0105,.0055,7),tint(0xca8853),
          at(t,R(z0)+.0127,z0),radial(t,z0*.66));
      }
    }
    for(const sign of [-1,1]){
      const axis=new V(0,0,sign);
      const a=headAngle*sign;
      const loc=(x,y,z)=>new V(center.x+cos(a)*x-sin(a)*y,center.y+sin(a)*x+cos(a)*y,center.z+z*sign);
      head.solid(new THREE.CylinderGeometry(.221,.221,.024,32),0x3f2b22,loc(0,0,.379),axis);
      // Circular heads are cut from seven individual planks, with chamfered joins.
      const half=.218,inc=half*2/7;
      for(let j=0;j<7;j++){
        const plank=tint(end,.195),x0=-half+j*inc+.00095,x1=x0+inc-.0019;
        const points=[x0,x0+.0025,...Array.from({length:4},(_,i)=>x0+.0025+(x1-x0-.005)*(i+1)/5),x1-.0025,x1];
        let previous;
        for(const [k,x] of points.entries()){
          const h=sqrt(half*half-x*x),edge=k===0||k===points.length-1;
          const row=[-1,1].map(v=>head.p(loc(x,h*v,edge?.391:.395),axis,
            plank.clone().multiplyScalar((edge?.51:1)+v*.061),x,h*v));
          if(previous)sign>0?head.strip(previous,row):head.strip(row,previous);
          previous=row;
        }
        for(let k=0;k<6;k++){
          const x=x0+.009+roll()*(inc-.018),height=sqrt(.212**2-x*x);
          const y=(roll()-.5)*.97*height,len=(.13+roll()*.38)*height;
          const w=.0015+roll()*.0024,c=plank.clone().multiplyScalar(k%3?.66:1.34);
          const ids=[[-.91,-.07],[-.3,-.61],[.26,-.43],[1,.4],[.25,.21],[-.18,.42]].map(([u,v])=>{
            return head.p(loc(x+w*v,y+u*len,.3953),axis,c,u,v);
          });
          if(sign>0)ids.reverse();head.face(...ids);
        }
        if(knotBoards.includes(j)){
          const y=(roll()-.5)*.193,x=x0+inc*(.35+.28*roll()),scale=.65+.53*roll();
          for(let m=0;m<3;m++){
            const color=plank.clone().multiplyScalar([.69,1.13,.59][m]);
            const ids=[];
            for(let k=0;k<9;k++){
              const q=TAU*k/9;
              ids.push(head.p(loc(x+scale*cos(q)*(.012-.0037*m),y+scale*sin(q)*(.027-.008*m),
                .39561+m*.00022),axis,color,.5+.5*cos(q),.5+.5*sin(q)));
            }
            if(sign<0)ids.reverse();head.face(...ids);
          }
        }
      }
      const off=plug[0]*sign,height=plug[1];
      hoop.solid(new THREE.CylinderGeometry(.037,.042,.009,16),0x584235,loc(off,height,.399),axis);
      head.solid(new THREE.CylinderGeometry(.03,.032,.019,12),0xb77340,loc(off,height,.408),axis);
      head.solid(new THREE.CylinderGeometry(.026,.03,.004,12),0xdca567,loc(off,height,.419),axis);
      const mark=[[-.018,-.006],[.011,.001],[.021,.006],[.002,.003]].map(([u,v])=>
        head.p(loc(off+u,height+v,.4212),axis,new C(0x995f35),u,v));
      if(sign<0)mark.reverse();head.face(...mark);
    }
  }
  cask(centers[0],.153,.22,0x9a5c33,0x9b6237,[-.064,.124],[1,4]);
  cask(centers[1],.05,-.31,0x8f4f2b,0xb67d43,[.07,.106],[2,5]);
  cask(centers[2],.272,.76,0xb6733e,0xb97e44,[.051,.122],[1,3,5]);

  // The path consists of three circular sectors and three straight tangents.
  // A travelling three-lobed cross section produces actual twisted rope relief.
  const bindingRadius=.3,crossRadius=.017;
  function section(l){
    const n=Math.floor(l)%3,corner=[2,1,0][n],next=[1,0,2][n];
    const u=(l%1)*2,t=PI/3*(n*2-1)+Math.min(u,1)*TAU/3;
    const center=centers[corner].clone().lerp(centers[next],Math.max(u-1,0));
    const out=radial(t);
    return {p:center.addScaledVector(out,bindingRadius),out};
  }
  for(const sign of [-1,1]){
    let prev;
    const atZ=sign*.211;
    for(let k=0;k<=156;k++){
      const {p,out}=section(k/52);p.z=atZ;
      const row=[];
      for(let n=0;n<=12;n++){
        const a=n*TAU/12,phase=a*3+TAU*(k/3)+.36;
        const r=crossRadius*(1+.09*cos(phase));
        const x=out.clone().multiplyScalar(cos(a));x.z=sin(a);
        const v=p.clone().addScaledVector(x,r);
        const normal=out.clone().multiplyScalar(cos(a+.3*sin(phase)));
        normal.z=sin(a+.3*sin(phase));
        const c=new C(0xbd8e51).multiplyScalar(.91+.32*cos(phase)+.043*sin(k*.19));
        row.push(rope.p(v,normal,c,k/156,n/12));
      }
      if(prev)rope.strip(row,prev);prev=row;
    }
  }
  // A seized splice lies against each sling on the accessible upper diagonal.
  const basis=section(.74),p=basis.p,up=basis.out;
  const tangent=new V(up.y,-up.x,0);
  for(const sign of [-1,1]){
    const knot=p.clone();knot.z=sign*.211;
    for(let i=-3;i<=3;i++){
      const g=new THREE.TorusGeometry(.0188,.0048,5,12);
      g.rotateY(PI/2);
      tie.solid(g,tint(i===-3||i===3?0xdba053:0x7b492e),knot.clone().addScaledVector(tangent,i*.0092),up);
    }
    const path=[[-.026,0,0],[.014,.009,-.012],[.025,.004,-.026],[.05,-.001,-.024],
      [.077,-.01,-.036],[.113,-.024,-.042]].map(([u,v,d])=>{
      const point=knot.clone().addScaledVector(tangent,u).addScaledVector(up,v);point.z+=d*sign;return point;
    });
    const tail=new THREE.CatmullRomCurve3(path);
    rope.solid(new THREE.TubeGeometry(tail,9,.009,7),0xbb8444,new V());
    const end=tail.getPoint(1);
    tie.solid(new THREE.CylinderGeometry(.008,.0105,.013,8),0x714328,end,tail.getTangent(1));
  }
  all.forEach(m=>m.save());return group;
}
