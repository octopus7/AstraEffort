import * as THREE from 'three';

// 돌나물 군락 · Sedum sarmentosum. Creeping runners turn up into short
// three-leaf whorls. Coordinates are in mm until the final vertex write.
export const view = [.258,.89,1];
const vec = (x,y,z) => new THREE.Vector3(x,y,z);
const Y = vec(0,1,0), Z = vec(0,0,1);
const TAU = Math.PI*2;
const color = hex => new THREE.Color(hex);
const blend = (a,b,t) => color(a).lerp(color(b),t);

function batch(name,roughness,doubleSided=false) {
  const positions=[],uv=[],tint=[],weights=[],indices=[];
  function vertex(p,c,wind,u,v) {
    const id=weights.length;
    positions.push(p.x*.001,Math.max(0,p.y)*.001,p.z*.001);
    tint.push(c.r,c.g,c.b);
    weights.push(Math.max(0,Math.min(1,wind)));
    uv.push(u,v);
    return id;
  }
  function triangle(a,b,c) { indices.push(a,b,c); }
  function bridge(prev,next) {
    for(let i=0;i<prev.length;i++) {
      const j=(i+1)%prev.length;
      triangle(prev[i],prev[j],next[i]);
      triangle(next[i],prev[j],next[j]);
    }
  }
  function fan(ring,point,base=false) {
    for(let i=0;i<ring.length;i++) {
      const j=(i+1)%ring.length;
      if(base) triangle(point,ring[j],ring[i]);
      else triangle(point,ring[i],ring[j]);
    }
  }
  function build() {
    const g=new THREE.BufferGeometry();
    for(const [key,values,size] of [['position',positions,3],['uv',uv,2],['color',tint,3],['windWeight',weights,1]]) {
      g.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    }
    g.setIndex(indices);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,
      side:doubleSided ? THREE.DoubleSide : THREE.FrontSide});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=name;
    return mesh;
  }
  return {vertex,triangle,bridge,fan,build};
}

export function createProp() {
  let seed=59275;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const jitter=d=>(rand()*2-1)*d;
  const leaves=batch('Jade succulent leaf blades',.55);
  const stems=batch('Red runners and lime flowering stems',.67);
  const petals=batch('Butter-yellow star petals',.61,true);
  const hearts=batch('Saffron anthers and ribbed buds',.58);

  // The first vector is perpendicular to the axis, the second completes a right-handed frame.
  function axes(d) {
    const u=d.clone().cross(Math.abs(d.y)>.92 ? Z : Y).normalize();
    return [u,d.clone().cross(u)];
  }
  function stem(path,r0,r1,w0,w1,green=false,n=6) {
    let u,ring;
    const from=green?0x507831:0x8b3222, to=green?0xabc638:0x709a34;
    for(let i=0;i<path.length;i++) {
      const t=i/(path.length-1), p=path[i];
      const d=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize();
      u=u ? u.addScaledVector(d,-u.dot(d)).normalize() : axes(d)[0];
      const v=d.clone().cross(u);
      const next=[];
      const radius=THREE.MathUtils.lerp(r0,r1,t)*(1+.038*Math.sin(i*3.7));
      for(let j=0;j<n;j++) {
        const a=TAU*j/n;
        const q=p.clone().addScaledVector(u,radius*Math.cos(a)).addScaledVector(v,radius*Math.sin(a));
        if(w0===0 && i===0 && q.y<1)q.y=0;
        const c=blend(from,to,t).multiplyScalar(.88+.16*Math.sin(a+.68));
        next.push(stems.vertex(q,c,THREE.MathUtils.lerp(w0,w1,t),j/n,t));
      }
      if(ring) stems.bridge(ring,next);
      else stems.fan(next,stems.vertex(p,color(from),w0,.5,0),true);
      ring=next;
    }
    stems.fan(ring,stems.vertex(path.at(-1),color(to),w1,.5,1));
  }

  // A plump lower face and a shallow, folded upper surface. Each ring is
  // independently rolled, so even neighbouring leaf tips catch light differently.
  const section=[[0,.31],[-.67,.84],[-1,.04],[-.68,-.69],[0,-1],[.68,-.69],[1,.04],[.67,.84]];
  function blade(base,azimuth,elev,len,age,wind,light) {
    const dir=vec(Math.cos(azimuth),0,Math.sin(azimuth));
    const side=Y.clone().cross(dir);
    const bend=jitter(.18), curl=.234+jitter(.27), roll=jitter(.375);
    const width=len*(.177+jitter(.021)), thick=width*(.49+jitter(.074));
    const warm=THREE.MathUtils.clamp(.19+.42*age+jitter(.28)+light,0,1);
    const baseTint=blend(0x103f39,0x426320,warm);
    const middle=blend(0x117253,0x73a72a,warm);
    const tip=blend(0x4ca94b,0xaaca2c,warm);
    const blush=rand()>.79 && age<.71;
    if(blush)tip.lerp(color(0xd74b27),.82);
    function center(t) {
      const a=elev+curl*(t-.5);
      const p=base.clone().addScaledVector(dir,len*t*Math.cos(a))
        .addScaledVector(side,len*bend*t*t);
      p.y+=len*(t*Math.sin(a)+.07*Math.sin(t*Math.PI));
      return p;
    }
    const fixed=leaves.vertex(base,baseTint,wind,.5,0);
    let ring;
    for(const [t,w,h] of [[.115,.46,.6],[.436,1,1],[.713,.835,.83],[.904,.388,.44]]) {
      const point=center(t),d=center(t+.01).sub(center(t-.01)).normalize();
      const u=Y.clone().cross(d).normalize().applyAxisAngle(d,roll*(.3+t));
      const vertical=d.clone().cross(u);
      const current=[];
      for(const [x,y] of section) {
        const p=point.clone().addScaledVector(u,x*width*w).addScaledVector(vertical,y*thick*h);
        const c=t<.44 ? baseTint.clone().lerp(middle,t/.44) : middle.clone().lerp(tip,Math.pow((t-.44)/.56,blush?2.1:1.35));
        if(y<0) c.lerp(color(0x115342),.37).multiplyScalar(.71);
        if(Math.abs(x)===1)c.lerp(color(0xb8da53),.19);
        if(y>0&&x!==0)c.multiplyScalar(.88);
        if(x===0&&y>0)c.multiplyScalar(1.24);
        current.push(leaves.vertex(p,c,wind+.285*t*t,.5+x*w*.5,t));
      }
      if(!ring) leaves.fan(current,fixed,true);
      else leaves.bridge(ring,current);
      ring=current;
    }
    leaves.fan(ring,leaves.vertex(center(1),tip.clone().multiplyScalar(1.1),wind+.32,.5,1));
  }

  function bud(p,axis,scale,weight,ripe) {
    const [u,v]=axes(axis);
    let ring;
    for(const [level,r] of [[0,.84],[.31,1.95],[.69,1.42]]) {
      const next=[];
      for(let j=0;j<6;j++) {
        const a=TAU*j/6, at=p.clone().addScaledVector(axis,level*5.9*scale)
          .addScaledVector(u,r*Math.cos(a)*scale).addScaledVector(v,r*Math.sin(a)*scale);
        const c=blend(0x729935,ripe?0xffcb22:0xcad745,level).multiplyScalar(j%2?.88:1.1);
        next.push(hearts.vertex(at,c,weight+level*.07,j/6,level));
      }
      if(ring) hearts.bridge(ring,next);
      else hearts.fan(next,hearts.vertex(p,color(0x7c9935),weight,.5,0),true);
      ring=next;
    }
    hearts.fan(ring,hearts.vertex(p.clone().addScaledVector(axis,scale*5.9),color(ripe?0xffe74d:0xdfdf61),weight+.09,.5,1));
  }
  function star(p,normal,size,wind) {
    const [u,v]=axes(normal);
    const phase=rand()*TAU;
    const ray=a=>u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
    // Five pointed petals, each with a fine raised fold and honey-coloured throat.
    for(let j=0;j<5;j++) {
      const a=phase+TAU*j/5+jitter(.052), radial=ray(a), cross=normal.clone().cross(radial);
      const len=size*(1+jitter(.095)), rise=.16+jitter(.16);
      let ring;
      for(const [t,span,cup] of [[.035,.092,.016],[.335,.215,.1],[.7,.171,.088],[1,.009,.2]]) {
        const middle=p.clone().addScaledVector(radial,t*len)
          .addScaledVector(normal,len*(cup+rise*t*t));
        const next=[];
        for(const f of [-1,0,1]) {
          const pos=middle.clone().addScaledVector(cross,len*span*f)
            .addScaledVector(normal,Math.abs(f)*.055*len);
          const c=blend(0xdf5f04,0xffb908,Math.min(1,t*1.31));
          if(f!==0)c.lerp(color(0xffd834),.14);
          next.push(petals.vertex(pos,c,wind+.114*t,(f+1)/2,t));
        }
        if(ring)for(let k=0;k<2;k++) {
          petals.triangle(ring[k],next[k],next[k+1]);
          petals.triangle(ring[k],next[k+1],ring[k+1]);
        }
        ring=next;
      }
    }
    const foot=hearts.vertex(p.clone().addScaledVector(normal,-.1*size),color(0x95a535),wind,.5,0);
    const core=hearts.vertex(p.clone().addScaledVector(normal,.34*size),color(0xd7dc48),wind+.086,.5,1);
    const skirt=[];
    for(let j=0;j<10;j++) {
      const r=ray(phase+TAU*j/10);
      const q=p.clone().addScaledVector(r,(j%2?.223:.32)*size).addScaledVector(normal,.106*size);
      skirt.push(hearts.vertex(q,color(j%2?0xeb8f0a:0xffb616),wind+.02,j/10,.4));
      // Delicate triangular filaments with an orange pollen sac on each tip.
      const tangent=normal.clone().cross(r);
      const base=p.clone().addScaledVector(r,.135*size).addScaledVector(normal,.118*size);
      const end=p.clone().addScaledVector(r,(j%2?.25:.34)*size).addScaledVector(normal,(.394+jitter(.08))*size);
      const a=[],b=[];
      for(let k=0;k<3;k++) {
        const off=r.clone().multiplyScalar(Math.cos(TAU*k/3)).addScaledVector(tangent,Math.sin(TAU*k/3));
        a.push(hearts.vertex(base.clone().addScaledVector(off,size*.024),color(0xffcc28),wind,k/3,0));
        b.push(hearts.vertex(end.clone().addScaledVector(off,size*.061),color(0xa53309),wind+.09,k/3,.8));
      }
      hearts.bridge(a,b);
      hearts.fan(b,hearts.vertex(end.clone().addScaledVector(normal,size*.07),color(0xdd5307),wind+.1,.5,1));
    }
    hearts.fan(skirt,foot,true);hearts.fan(skirt,core);
  }
  // Branching terminal cymes with progressively smaller, less mature tips.
  function inflorescence(base,head,flowers,buds,phase,weight) {
    const joint=base.clone().lerp(head,.54).add(vec(jitter(2),0,jitter(2)));
    stem([base,joint],1.02,.84,weight,.741,true);
    for(let i=0;i<flowers+buds;i++) {
      const open=i<flowers;
      const a=i===0?phase:open?phase+TAU*(i-1)/(flowers-1):phase+TAU*((i-flowers+.36)/buds);
      const dir=vec(Math.cos(a),0,Math.sin(a));
      const r=i===0?0:open?16.4+jitter(.94):16.8+jitter(1.7);
      const p=head.clone().addScaledVector(dir,r);
      p.y+=i===0?3:open?-2+jitter(3):-5+jitter(3);
      if (open && flowers===5 && i===4) p.y+=6;
      if (!open && flowers===5 && i===6) p.addScaledVector(dir,3);
      const n=dir.clone().multiplyScalar(i===0?.12:open?.34:.62).add(vec(.09,1,.19)).normalize();
      const mid=joint.clone().lerp(p,.64);mid.y-=1.9;
      stem([joint,mid,p],.77,open?.65:.5,.741,.886,true,5);
      if(open)star(p,n,(i===0?8.4:7.35)+jitter(.47),.886);
      else bud(p,n,.84+jitter(.21),.886,i%2===0);
    }
  }
  const root=vec(0,1.48,0);
  function shoot(knee,apex,nodeCount,phase,light,cluster=null) {
    const low=vec(...knee), tip=vec(...apex);
    const mid=low.clone().lerp(tip,.52).add(vec(jitter(6),-1,jitter(5)));
    const rising=new THREE.CatmullRomCurve3([low,mid,tip]);
    const runner=root.clone().lerp(low,.73);
    runner.y=1.96;
    const path=[root,runner];
    for(let j=0;j<nodeCount;j++) {
      const t=j/(nodeCount-1),point=rising.getPoint(t);
      path.push(point);
      phase+=1.04+jitter(.21);
      for(let k=0;k<3;k++) {
        const angle=phase+TAU*k/3+jitter(.085);
        const young=cluster?0:Math.pow(t,4);
        const elev=.118+.34*t+.68*young+jitter(.2);
        const length=21.3+2.4*Math.sin(t*Math.PI)-6.5*young+jitter(2.3);
        blade(point,angle,elev,length,t,.564*(j+2)/(nodeCount+1),light);
      }
    }
    stem(path,1.48,.99,0,.564);
    if(cluster) inflorescence(tip,vec(...cluster[0]),cluster[1],cluster[2],cluster[3],.564);
    else {
      for(let k=0;k<3;k++)blade(tip,phase+1.04+k*TAU/3,1.13+jitter(.14),10+jitter(1.5),1,.564,light+.14);
    }
  }
  shoot([-15,7,-9],[-30,61,-18],7,.86,.034,[[-33,81,-16],5,3,-.09]);
  shoot([16,8,-1],[33,42,6],6,1.85,.15,[[38,68,8],4,2,-.66]);
  shoot([-4,7,18],[-11,31,38],5,1.34,.03,[[-13,49,42],2,3,-.48]);
  shoot([6,7,-24],[11,48,-43],6,2.49,-.08);
  shoot([-33,6,0],[-58,28,-6],5,.58,-.13);
  shoot([30,8,-19],[54,27,-25],5,.22,-.06);
  shoot([18,7,23],[36,20,45],5,.94,-.03);
  shoot([-26,6,18],[-45,22,31],5,1.04,-.09);
  shoot([0,8,2],[5,40,6],4,.87,.012);
  shoot([-6,7,-17],[-12,34,-37],4,.12,-.19);

  const group=new THREE.Group();
  group.name='돌나물 군락';
  for(const batch of [stems,leaves,petals,hearts])group.add(batch.build());
  return group;
}
