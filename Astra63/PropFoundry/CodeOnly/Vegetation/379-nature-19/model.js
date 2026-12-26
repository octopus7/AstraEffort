import * as THREE from 'three';

export const view=[.44,.13,1];

export function createProp(){
  const poplar=new THREE.Group();
  poplar.name='Windbreak poplar';
  let state=37982807;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*random();
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=hex=>new THREE.Color(hex);
  const sin=Math.sin, cos=Math.cos, pi=Math.PI, tau=2*pi;
  const up=V(0,1,0);
  // A single stream for each type of surface, with hand-selected seasonal colours.
  function stream(name,roughness=.86,two=false){
    const p=[],c=[],f=[];
    function put(v,color){
      p.push(v.x,Math.max(0,v.y),v.z);
      c.push(color.r,color.g,color.b);return p.length/3-1;
    }
    function skin(a,b){
      a.forEach((v,i)=>{
        const j=(i+1)%a.length;
        f.push(v,a[j],b[i],a[j],b[j],b[i]);
      });
    }
    function fill(r,mid,flip){
      r.forEach((v,i)=>{
        const w=r[(i+1)%r.length];
        f.push(mid,flip?w:v,flip?v:w);
      });
    }
    function finish(){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      geo.setIndex(f); geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,side:two?THREE.DoubleSide:THREE.FrontSide,vertexColors:true});
      const part=new THREE.Mesh(geo,mat);
      part.name=name;poplar.add(part);
    }
    return {put,skin,fill,f,finish};
  }
  const stem=stream('Silvery poplar bark with olive fissures',.95),
    spray=stream('Poplar boughs in early autumn'),foliage=stream('Yellow and gold poplar leaves',.8,true);
  function rod(points,radii,n,tone=1){
    let u=V(1,0,0),last;
    const stripes=Array.from({length:n},(_,i)=>range(-.065,.07)+.042*sin(tau*i*5/n));
    for(let i=0;i<points.length;i++){
      const m=points[i],r=radii[i];
      const d=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      if(Math.abs(d.dot(u))>.97)u=V(0,0,1);
      u.addScaledVector(d,-u.dot(d)).normalize();
      const w=d.clone().cross(u),ring=[];
      for(let j=0;j<n;j++){
        const a=j*tau/n+.06*i, k=r*(1+stripes[j]+.024*sin(i*.64+j));
        const p=m.clone().addScaledVector(u,cos(a)*k).addScaledVector(w,sin(a)*k);
        const value=THREE.MathUtils.smoothstep(p.y,.24,2.82)*THREE.MathUtils.smoothstep(r,.024,.135);
        const color=C(0x63503c).lerp(C(0xc1b693),value)
          .multiplyScalar((1+stripes[j]*4.8)*tone*range(.84,1.16));
        if(p.y<.32)color.lerp(C(0x565629),.43);
        ring.push(stem.put(p,color));
      }
      if(last)stem.skin(last,ring);
      else stem.fill(ring,stem.put(m,C(0x563e2e)),true);
      if(i===points.length-1)stem.fill(ring,stem.put(m,C(0x754732)));
      last=ring;
    }
  }

  // The one-sided bend continues all the way up the leader.
  const height=13.6;
  const axis=y=>V(.72*(y/height)**2+.085*sin(y*1.04),y,.069*sin(y*.83));
  const radius=y=>.26*(1-.96*y/height)+.187*Math.exp(-y*3.7);
  const ys=[0,.18,.46,.85,1.33,1.84,2.55,3.26,4.06,4.8,5.75,6.65,7.6,8.5,9.43,10.2,11.03,11.8,12.61,13.14,13.55];
  rod(ys.map(axis),ys.map(radius),24);
  for(let j=0;j<7;j++){
    const a=j*tau/7+range(-.14,.14),l=range(.65,1.03);
    const foot=(d,y,b)=>axis(y).add(V(cos(a+b)*d,0,sin(a+b)*d));
    rod([foot(.16,range(.52,.83),0),foot(.235,.28,.013),foot(.33,.136,0),foot(l*.69,.069,.15),foot(l,.01,.32)],
      [.09,.121,.158,.086,.019],9,.9);
  }

  // Elliptical traces of the branches shed from the lower stem.
  function eye(y,a,s){
    const u=V(cos(a),0,-sin(a)),w=V(sin(a),0,cos(a));
    const p=axis(y).addScaledVector(w,radius(y));
    let last;
    for(const [r,k,col] of [[1.37,-.55,0x786454],[1.1,.2,0x866746],[.89,.32,0xad8757],[.63,.28,0x513829],[.47,.23,0x885b37]]){
      const ring=[];
      for(let j=0;j<12;j++){
        const t=j*tau/12;
        const b=p.clone().addScaledVector(u,s*r*cos(t)).addScaledVector(up,s*r*(.76*sin(t)-.18*cos(2*t))).addScaledVector(w,s*k);
        ring.push(stem.put(b,C(col)));
      }
      if(last)stem.skin(last,ring);last=ring;
    }
    stem.fill(last,stem.put(p.clone().addScaledVector(w,s*.19),C(0x3e2a20)));
  }
  [[1.08,.44,.087],[1.71,-.29,.104],[2.01,1.29,.069],[2.58,.43,.062],
    [.74,2.97,.086],[1.33,3.66,.102],[2.15,2.46,.068],[2.81,-1.59,.078]].forEach(q=>eye(...q));

  // Triangular blades fold about their midrib on thin, flattened petioles.
  function leaf(p,d,h,size,tone){
    const side=d.clone().cross(h).normalize();
    const mid=p.clone().addScaledVector(d,.39*size);
    const a=foliage.put(p,tone.clone().multiplyScalar(.67)),
      b=foliage.put(mid.clone().addScaledVector(side,-size*.46),tone.clone().multiplyScalar(.83)),
      c=foliage.put(p.clone().addScaledVector(d,size),tone.clone().multiplyScalar(1.04)),
      e=foliage.put(mid.clone().addScaledVector(side,size*.46),tone),
      f=foliage.put(mid.addScaledVector(h,.175*size),tone.clone().multiplyScalar(1.2));
    foliage.f.push(a,b,f,b,c,f,c,e,f,e,a,f);
  }

  function spire(from,to,rx,rz,spin,shade,sun,main){
    const d=to.clone().sub(from).normalize();
    const u=V(cos(spin),0,sin(spin));
    u.addScaledVector(d,-u.dot(d)).normalize();
    const w=d.clone().cross(u),n=main?10:7,bands=main?6:4;
    let last;
    const phase=range(0,tau);
    for(let i=1;i<bands;i++){
      const f=i/bands, r=Math.sin(pi*f)**.64*(1.275-.55*f);
      const p=from.clone().lerp(to,f);
      const ring=[];
      for(let j=0;j<n;j++){
        const a=tau*(j+.19*(i%2))/n;
        const k=r*(1+.164*sin(3*a+phase)+.107*cos(5*a+.4*i)+range(-.102,.114));
        const q=p.clone().addScaledVector(u,rx*cos(a)*k).addScaledVector(w,rz*sin(a)*k).addScaledVector(d,range(-.19,.17)*rx);
        const lum=THREE.MathUtils.clamp(f+range(-.19,.19)-.09*cos(a),.02,.98);
        ring.push(spray.put(q,shade.clone().lerp(sun,lum).multiplyScalar(range(.8,1.11))));
        if((!main && (i+j*2)%3===0) || (main && i===1 && j%2===0)){
          const normal=q.clone().sub(p).normalize();
          const anchor=q.clone().lerp(p,.083);
          const color=shade.clone().lerp(sun,Math.min(1,lum+.2));
          for(let k=-1;k<=1;k++){
            const t=normal.clone().multiplyScalar(.64).addScaledVector(d,range(-.54,.68))
              .addScaledVector(d.clone().cross(normal),.64*k).normalize();
            leaf(anchor,t,d,range(.151,.31),color.clone().multiplyScalar(range(.74,1.24)));
          }
        }
      }
      if(last)spray.skin(last,ring);
      else spray.fill(ring,spray.put(from,shade),true);
      last=ring;
    }
    spray.fill(last,spray.put(to,sun));
  }

  // Fastigiate boughs rise beside the leader. The fastest-growing middle shoots
  // give the crown its long, narrow spindle shape rather than a conical outline.
  const shootCount=40;
  for(let i=0;i<shootCount;i++){
    const t=i/(shootCount-1),a=i*2.39996+range(-.22,.22);
    const radial=V(cos(a),0,sin(a)),side=V(-sin(a),0,cos(a));
    const start=1.58+10.27*t+range(-.1,.1);
    const width=(.97+.67*sin(pi*t**.68)-.63*t**3)*range(.84,1.16);
    const length=(3.24-.56*t)*range(.81,1.09);
    const bend=range(-.32,.32);
    const point=(s,k,q=0)=>{
      const y=start+s*length;
      return axis(y).addScaledVector(radial,width*k).addScaledVector(side,bend*s+q)
        .add(V(.17*s*s,0,0));
    };
    const r=(.121-.087*t)*range(.79,1.06);
    const path=[point(0,0),point(.13,.31),point(.33,.6,.058),point(.55,.81,-.046),point(.77,.93),point(.935,1.07)];
    rod(path,[r,r*.92,r*.765,r*.53,r*.299,.013],8,1.05);
    const size=(.567+.21*sin(pi*t)-.11*t*t)*range(.86,1.08);
    const bright=range(.73,1.08)*(.76+.29*t);
    const gold=THREE.MathUtils.clamp(t*.81+range(-.21,.49),0,1);
    const shade=C(0x1e4c35).lerp(C(0x924522),gold).multiplyScalar(bright);
    const sun=C(0x82a232).lerp(C(0xef9c26),gold).multiplyScalar(bright);
    const foot=point(.16,.47),tip=point(1.09,1.12).addScaledVector(side,.04);
    spire(foot,tip,size*.95,size,a,shade,sun,true);
    for(let j=0;j<3;j++){
      const f=.24+j*.179;
      const outward=radial.clone().multiplyScalar(j===1?.83:.30).addScaledVector(side,(j-1)*.65);
      const root=point(f,.63+.27*j*.5).addScaledVector(outward,.43*size);
      const peak=point(f+range(.38,.58),.88+.14*j).addScaledVector(outward,size*.83);
      const sc=range(.46,.68);
      const val=range(.86,1.13)*(.88+.1*j);
      spire(root,peak,size*sc,size*.76*sc,a+.36*j,shade.clone().multiplyScalar(val),
        sun.clone().multiplyScalar(val),false);
      if(j===1)rod([path[2],root.clone().lerp(peak,.28),root.clone().lerp(peak,.7)],[r*.47,r*.29,.018],6,.96);
    }
  }
  spire(axis(12.03),axis(14.83).add(V(.42,0,-.09)),.54,.52,.11,C(0x805924),C(0xe6ad35),true);
  stem.finish();spray.finish();foliage.finish();
  return poplar;
}
