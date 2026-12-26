import * as THREE from 'three';

// 긴 들풀 다발 • set the basal crowns at soil level. Height ~90 cm in flower.
export const view = [0.33, 0.22, 1];
const vec = (x,y,z) => new THREE.Vector3(x,y,z);
const color = c => new THREE.Color(c);
const tau = 2*Math.PI;
const radial = a => vec(Math.cos(a), 0, Math.sin(a));

export function createProp() {
  const plant = new THREE.Group();
  plant.name = '긴 들풀 다발';
  let seed = 66006;
  const rnd = () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296);
  const range = (a,b) => a+(b-a)*rnd();
  const p = [], uv = [], rgb = [], f = [];
  function put(v,c,u,t) {
    p.push(v.x,v.y,v.z); rgb.push(c.r,c.g,c.b); uv.push(u,t);
  }
  function bridge(start,n,closed) {
    for(let i=0;i<(closed?n:n-1);i++) {
      const a=start+i,b=start+(i+1)%n;
      f.push(a,a+n,b,b,a+n,b+n);
    }
  }
  // A rolled, longitudinal fold. The two halves catch different amounts of light.
  const palettes = [
    ['#134c41','#277357','#67aa58','#ccde72'],
    ['#215034','#659538','#b4ce4c','#fbe582'],
    ['#174c3a','#408348','#8fbc44','#e4e470'],
    ['#274a33','#588333','#a8b84b','#f1ce62'],
    ['#174e42','#398251','#6db95a','#cede72']
  ].map(p => p.map(color));
  function blade(base,az,reach,h,droop,width,k,wind=0.07) {
    const palette = palettes[k], gain=range(.81,1.09);
    const out=radial(az), side=radial(az+Math.PI/2);
    const swerve=range(-.08,.08), turn=range(-1.25,1.25), roll=range(-.65,.65);
    const bend = new THREE.CubicBezierCurve3(base,
      base.clone().addScaledVector(out,.075*reach).add(vec(0,h*.49,0)),
      base.clone().addScaledVector(out,reach*.40).addScaledVector(side,swerve*.45)
        .add(vec(wind*.21,h*1.02,0)),
      base.clone().addScaledVector(out,reach).addScaledVector(side,swerve)
        .add(vec(wind,h*(1-droop),0)));
    const ts = [0,.19,.39,.57,.72,.84,.94,1], ws=[.45,.92,1,.92,.75,.52,.26,.009];
    if(droop>.3) {
      ts.splice(3,2,.48,.57,.65,.72,.78);
      ws.splice(3,2,.975,.92,.845,.75,.65);
    }
    const nick = rnd()<.23 ? 4 : -1;
    for(let i=0;i<ts.length;i++) {
      const t = ts[i], mid = bend.getPoint(t), tangent=bend.getTangent(t);
      const w = side.clone().addScaledVector(tangent,-side.dot(tangent)).normalize()
        .applyAxisAngle(tangent,roll+turn*(t*t-.16));
      const fold=tangent.clone().cross(w);
      const radius = width*ws[i]*.5;
      const c = t<.35 ? palette[0].clone().lerp(palette[1],t/.35)
        : t<.8 ? palette[1].clone().lerp(palette[2],(t-.35)/.45)
        : palette[2].clone().lerp(palette[3],(t-.8)*5);
      c.multiplyScalar(gain);
      const a=p.length/3;
      put(mid.clone().addScaledVector(w,-radius*(i===nick?.61:1)),c.clone().multiplyScalar(.8),0,t);
      put(mid.clone().addScaledVector(fold,-radius*(.44-.24*t)),c.clone().multiplyScalar(1.17),.48,t);
      put(mid.clone().addScaledVector(w,radius),c,1,t);
      if(i===0 && base.y===0) for(let n=0;n<3;n++) p[3*(a+n)+1]=0;
      if(i) bridge(a-3,3,false);
    }
  }
  // Outlying crowns open at the sides, the sheltered heart is upright.
  for(const [x,z,heading,count,size] of [
    [-.092,-.055,3.56,8,.92],[.09,-.054,5.63,8,.88],
    [.098,.044,.48,8,.86],[-.075,.079,2.41,8,.8],[0,-.023,4.65,9,1],
    [.003,.07,1.54,6,.71]
  ]) {
    for(let i=0;i<count;i++){
      const outer=1-i/count, az=heading+range(-1.25,1.25);
      const length = size*range(.54,.68)*(1-.48*outer);
      blade(vec(x+range(-.034,.034),0,z+range(-.03,.03)),az,
         size*range(.09,.16)+outer*range(.18,.29), length,
         (.05+outer**2*range(.33,.92)),range(.027,.049)*size,
         Math.floor(rnd()*5),length*range(.09,.22));
    }
  }
  // Fine flowering culms and overlapping awned florets. Pigment ripens from
  // blue-green at the basal sheath through warm ochre to pale straw.
  function stem(path,steps,sides,radius,tint) {
    for(let i=0;i<=steps;i++){
      const t=i/steps, pos=path.getPoint(t), along=path.getTangent(t);
      const a=p.length/3,b=along.clone().cross(vec(0,0,1)).normalize(),r=radius(t,i);
      for(let j=0;j<sides;j++) {
        const v=b.clone().applyAxisAngle(along,j*tau/sides);
        put(pos.clone().addScaledVector(v,r),tint(t,i).multiplyScalar(1+.13*v.x),j/sides,t);
      }
      if(i) bridge(a-sides,sides,true);
    }
  }
  function plume(x,z,dx,dz,h,scale,lean) {
    const start=vec(x,0,z), neck=vec(x+dx,h,z+dz), dir=vec(lean,1,dz*2).normalize();
    const stalk=new THREE.CubicBezierCurve3(start,vec(x,h*.52,z),neck.clone().addScaledVector(dir,-.19),neck);
    stem(stalk,8,5,t=>.0052*(1-.41*t),
      t=>color('#367549').lerp(color('#d7c655'),t**1.55));
    const az=Math.atan2(dz,dx);
    blade(stalk.getPoint(.33),az+.61,.185,.255,.41,.026,2,.033);
    blade(stalk.getPoint(.57),az+2.97,.174,.174,.12,.021,1,.034);
    const head=new THREE.QuadraticBezierCurve3(neck,neck.clone().addScaledVector(dir,.10*scale),
      neck.clone().addScaledVector(dir,.182*scale).add(vec(.042*scale,-.01*scale,.012)));
    stem(head,4,4,t=>.003*(1-t*.75),t=>color('#b18739').lerp(color('#ffde83'),t));
    const phase=rnd()*tau;
    for(let i=0;i<11;i++) {
      const t=i/11, origin=head.getPoint(t), axis=head.getTangent(t);
      const out=axis.clone().cross(vec(0,0,1)).normalize().applyAxisAngle(axis,phase+i*2.76);
      const spread=scale*(1-.6*t)*range(.014,.026);
      const len=scale*range(.048,.063)*(1-.18*t);
      const end=origin.clone().addScaledVector(axis,len).addScaledVector(out,spread);
      const grain=new THREE.QuadraticBezierCurve3(origin,
        origin.clone().addScaledVector(axis,len*.26).addScaledVector(out,spread*.84),end);
      const r=scale*(.0108-.004*t)*range(.87,1.1);
      const gold=color('#e4a844').lerp(color('#ffe587'),t*.6+rnd()*.31);
      const shades=[color('#a5722a'),gold.clone().multiplyScalar(.76),gold,color('#fff09d'),color('#ffde81')];
      stem(grain,4,5,(u,j)=>r*[.096,.94,.8,.22,.017][j],(u,j)=>shades[j].clone());
    }
  }
  plume(-.092,-.04,-.158,.01,.482,.86,-.22);
  plume(-.05,-.066,-.023,-.051,.667,1,.23);
  plume(.029,.008,.128,.042,.545,.94,.56);
  plume(.108,-.03,.211,-.035,.402,.75,.82);
  plume(-.056,.078,-.023,.127,.36,.7,.31);
  const geometry = new THREE.BufferGeometry();
  for (const [name,data,size] of [['position',p,3],['color',rgb,3],['uv',uv,2]])
    geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  geometry.setIndex(f);
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({
    name:'Meadow grass • folded blades & honey awns',vertexColors:true,roughness:.82,side:THREE.DoubleSide
  });
  plant.add(new THREE.Mesh(geometry,material));
  return plant;
}
