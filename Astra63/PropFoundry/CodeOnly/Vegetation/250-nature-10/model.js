import * as THREE from 'three';

export const view = [.36,.36,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='Riverside thicket • guelder rose';
  let seed=55732;
  const random=()=>((seed=Math.imul(1103515245,seed)+12345>>>0)/4294967296);
  const {sin,cos,PI}=Math, circle=2*PI;
  const vec=(...a)=>new THREE.Vector3(...a), c=n=>new THREE.Color(n);
  const y=vec(0,1,0), radial=(a,s,h=0)=>vec(cos(a)*s,h,sin(a)*s);

  function surface(name,roughness){
    const pos=[],rgb=[],faces=[];
    return {
      vert(point,color){pos.push(...point.toArray());rgb.push(...color.toArray());return pos.length/3-1},
      face(...f){faces.push(...f)},
      build(){
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        geo.setIndex(faces);geo.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({roughness,vertexColors:true,side:THREE.DoubleSide});
        mat.name=name;
        const o=new THREE.Mesh(geo,mat);o.name=name;group.add(o);
      }
    };
  }
  const branches=surface('Warm fissured bark and wine red shoots',.93);
  const leaves=surface('Lobed viburnum foliage turning bronze',.73);
  const berries=surface('Ripe coral drupes',.31);

  function stem(points,radii,sides,base,end){
    let prev,U=vec(.88,.16,.39).normalize();
    for(let k=0;k<points.length;k++){
      const p=points[k];
      const tangent=points[Math.min(k+1,points.length-1)].clone().sub(points[Math.max(k-1,0)]).normalize();
      U.addScaledVector(tangent,-U.dot(tangent)).normalize();
      const V=tangent.clone().cross(U),ring=[];
      for(let j=0;j<sides;j++){
        const t=circle*j/sides+.14*k;
        const r=radii[k]*(1+.07*cos(j*4.2));
        const q=p.clone().addScaledVector(U,r*cos(t)).addScaledVector(V,r*sin(t));
        q.y=Math.max(0,q.y);
        const color=c(base).lerp(c(end),k/(points.length-1)).multiplyScalar(.93+.23*sin(j*2.4));
        ring.push(branches.vert(q,color));
      }
      if(prev)for(let j=0;j<sides;j++){
        const m=(j+1)%sides;
        branches.face(prev[j],prev[m],ring[m],prev[j],ring[m],ring[j]);
      }
      if(k===points.length-1||k===0){
        for(let j=1;j<sides-1;j++) {
          if(k) branches.face(ring[0],ring[j],ring[j+1]);
          else branches.face(ring[0],ring[j+1],ring[j]);
        }
      }
      prev=ring;
    }
  }

  // Fresh leaves curl upward about the midrib. Older leaves bend down at their tips.
  const outline=[[.20,.065],[.34,.205],[.30,.238],[.437,.29],[.396,.346],
    [.487,.53],[.275,.493],[.174,.462],[.235,.624],[.162,.61],[.19,.739]];
  function leaf(origin,angle,size,tilt,palette,age){
    const along=radial(angle,size), across=radial(angle+PI/2,size*(.8+.24*random()));
    const base=origin.clone().addScaledVector(along,.22).addScaledVector(y,size*(.04+.18*tilt));
    const lean=(random()-.5)*1.01,fold=.17+.31*random(),bend=.29+.35*random(),sway=random()*.3-.15;
    const shape=(w,l,raised=0)=>base.clone().addScaledVector(along,l).addScaledVector(across,w+sway*l*l)
      .addScaledVector(y,size*(tilt*l-bend*l*l+lean*w+fold*Math.abs(w)*(1-.4*l)+raised));
    const paint=c(palette[0]).lerp(c(palette[1]),.54*age+.46*random());
    const bright=paint.clone().lerp(c(palette[2]),.44);
    const center=leaves.vert(shape(0,.38),paint.clone().multiplyScalar(.9));
    const tip=leaves.vert(shape(0,1),bright),root=leaves.vert(base,paint.clone().multiplyScalar(.62));
    const stalk=leaves.vert(origin,c(0x903a29));
    const pale=paint.clone().lerp(c(0xd2b75a),.49);
    for(const side of [-1,1]){
      let last=root;
      for(const [u,t] of outline){
        const color=paint.clone().lerp(bright,t*.78).multiplyScalar(side>0?1:.88);
        const next=leaves.vert(shape(side*u,t),color);
        if(side>0)leaves.face(last,next,center);
        else leaves.face(last,center,next);
        last=next;
      }
      if(side>0)leaves.face(last,tip,center);
      else leaves.face(last,center,tip);
    }
    // A fine, raised continuation of the petiole.
    const r0=leaves.vert(shape(-.017,0,.008),c(0xb46935)),r1=leaves.vert(shape(.017,0,.008),c(0xb46935));
    const r2=leaves.vert(shape(-.011,.38,.008),pale),r3=leaves.vert(shape(.011,.38,.008),pale);
    const r4=leaves.vert(shape(0,.84,.008),bright);
    leaves.face(stalk,r1,r0,r0,r1,r2,r1,r3,r2,r2,r3,r4);
  }
  function fruit(p,r){
    const N=7,phase=random()*circle;
    const red=c(0x781729).lerp(c(0xef4c1c),random()*.84);
    const top=berries.vert(p.clone().addScaledVector(y,r),red.clone().lerp(c(0xff8f32),.24));
    const bottom=berries.vert(p.clone().addScaledVector(y,-r*1.08),c(0x422028));
    let previous;
    for(const [h,scale,tint] of [[.69,.71,1.3],[.055,1,1],[-.69,.78,.78],[-1,.22,.47]]){
      const row=[];
      for(let i=0;i<N;i++){
        const col=h===-1?c(0x67212a):red.clone().multiplyScalar(tint);
        row.push(berries.vert(p.clone().add(radial(phase+i*circle/N,r*scale,r*h)),col));
      }
      for(let i=0;i<N;i++){
        const j=(i+1)%N;
        if(previous)berries.face(previous[i],previous[j],row[i],row[i],previous[j],row[j]);
        else berries.face(top,row[j],row[i]);
        if(h===-1)berries.face(bottom,row[i],row[j]);
      }
      previous=row;
    }
  }
  function bunch(q,a){
    const size=.86+.32*random();
    const elbow=q.clone().add(radial(a,.076*size,.028));
    const end=q.clone().add(radial(a,.117*size,-.041));
    stem([q,elbow,end],[.006,.005,.004],4,0x852e21,0xc36c37);
    for(let j=0;j<10;j++){
      const b=j*2.4+a;
      const drop=(j<7?.054:.106)+.024*random();
      const p=end.clone().add(radial(b,(j<7?.063:.032)*size,-drop*size));
      stem([end,p],[.0029,.0023],3,0xc4662e,0xa13518);
      fruit(p,(.0205+.0065*random())*size);
    }
  }
  const greens=[
    [0x154c42,0x4c833c,0xa5b43e],
    [0x184e37,0x788e32,0xb4be41],
    [0x24604c,0x4f9965,0x9bbb52],
    [0x2f6432,0x9b9e35,0xe4ad3a],
    [0x73382b,0xbb5327,0xe38a33]
  ];
  // Each cane is shaped by its reach, summit, curvature and fruiting orientation.
  function cane(x,h,z,bow,azimuth,tint,heads){
    x*=1.19;h*=.91;z*=1.09;
    const d=Math.atan2(z,x),base=radial(d,.08+.18*random());
    const nodes=[];
    for(const t of [0,.07,.16,.25,.41,.59,.77,.89,1]){
      const p=base.clone().lerp(vec(x,0,z),t*t*.38+t*.62).add(radial(d+PI/2,bow*sin(PI*t)+.024*sin(t*14)));
      p.y=h*t+.11*sin(PI*t);
      nodes.push(p);
    }
    stem(nodes,[.034,.027,.023,.021,.018,.015,.013,.009,.006],8,0x503429,0x984634);
    const count=nodes.length;
    for(let i=3;i<count;i++){
      const n=nodes[i],k=i-3, terminal=i===count-1;
      const bearing=heads[k]??(azimuth+2.398*k+.38*random());
      const radius=(.24+.22*random())*(terminal?.51:1);
      const lift=(.135+.13*random())*(terminal?.8:1);
      const limb=[n], frac=[.23,.49,.74,1];
      for(const t of frac){
        limb.push(n.clone().add(radial(bearing+.18*t,radius*t,lift*t+.055*sin(PI*t))));
      }
      stem(limb,[.011,.009,.007,.005,.003],5,0x7b4028,0xb25532);
      const color=tint===4&&k%2===1?3:tint;
      const palette=greens[random()<.26?Math.floor(random()*3):color];
      let axis=bearing;
      for(let m=1;m<5;m++){
        const length=(.169+.078*random())*(1-.06*m);
        const tilt=-.10+.15*m+.17*random();
        for(let j of [-1,1]){
          const a=axis+j*(1.26+.59*random()-m*.116);
          leaf(limb[m],a,length*(.89+random()*.23),tilt+.13*random(),palette,m/4);
        }
        axis=bearing+(m%2?.78:-.73);
      }
      if(heads[k]!==undefined)bunch(limb[4],bearing);
      else leaf(limb[4],bearing,.135+.033*random(),.58+.25*random(),palette,1);
    }
    if(z>0){
      const foot=nodes[2], heading=d*.51+.76;
      const sprout=[foot];
      for(let j=1;j<=4;j++){
        const t=j*.25;
        const tip=foot.clone().add(radial(heading+.15*t,.46*t,.13*t+.09*Math.sin(t*PI)));
        sprout.push(tip);
        for(let sign of [-1,1])
          leaf(tip,heading+sign*(1.73-.22*j),.173+.034*random(),.04+.12*j,greens[0],t);
      }
      stem(sprout,[.011,.009,.007,.005,.003],5,0x733826,0xa35529);
    }
  }
  [
    [-.65,.75,.11,.09,1.17,1,{1:2.7,5:1.45}],
    [-.37,1.34,.06,-.081,2.18,0,{3:2.22}],
    [.01,1.54,-.24,.085,.4,3,{5:1.51}],
    [.32,1.24,-.37,-.057,-1.8,0,{4:-1.29}],
    [.63,1.04,.11,-.10,-.15,1,{1:.68,5:.22}],
    [.39,.78,.37,.085,1.05,0,{3:1.54}],
    [-.11,.95,.46,-.07,2,2,{1:1.73,5:1.23}],
    [-.48,.95,-.43,-.107,-1.6,2,{3:-1.93}],
    [.21,.83,-.58,.067,-1.41,4,{3:-1.22}],
    [.25,1.35,.22,.07,.45,1,{4:.84}]
  ].forEach(set=>cane(...set));
  branches.build();leaves.build();berries.build();
  return group;
}
