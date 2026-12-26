import * as THREE from 'three';

// 어린 소나무 • young red pine. Plant the root flare at y=0.
export const view=[.51,.19,1];

export function createProp() {
  const pine=new THREE.Group();
  pine.name='어린 소나무';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0), C=c=>new THREE.Color(c);
  const {sin,cos,PI}=Math, tau=PI*2;
  const out=a=>V(cos(a),0,sin(a));
  let seed=539621;
  function rand(a=0,b=1){
    seed=(1664525*seed+1013904223)>>>0;
    return a+(b-a)*(seed/4294967296);
  }
  // Each finish is emitted as one mesh, with individual colors for the folds.
  function layer(name,roughness){
    const vv=[],cc=[],uv=[];
    return {
      face(a,b,c,ca,cb,ccol){
        vv.push(...a.toArray(),...b.toArray(),...c.toArray());
        cc.push(...ca.toArray(),...cb.toArray(),...ccol.toArray());
        uv.push(0,0,1,0,.5,1);
      },
      finish(){
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(vv,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.computeVertexNormals();
        const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
        const mesh=new THREE.Mesh(g,m);
        mesh.name=name;
        pine.add(mesh);
      }
    };
  }
  const wood=layer('Cinnamon red pine bark',.86);
  const needles=layer('Evergreen folded needle fans',.72);
  const fresh=layer('Spring green leaders',.69);
  const growth=layer('Pine buds and pale branch scars',.74);

  // Slightly fluted branches with a golden edge on the upper bark.
  function branch(pts,radii,n,lo,hi,cap=false){
    const rings=[], colors=[];
    let U=V(0,0,1);
    const striations=Array.from({length:n},()=>rand(.82,1.13));
    for(let i=0;i<pts.length;i++){
      const axis=pts[Math.min(pts.length-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
      const B=axis.clone().cross(U).normalize();
      U=B.clone().cross(axis).normalize();
      const row=[], shades=[];
      for(let j=0;j<n;j++){
        const angle=tau*j/n;
        const dir=U.clone().multiplyScalar(cos(angle)).addScaledVector(B,sin(angle));
        const p=pts[i].clone().addScaledVector(dir,radii[i]*rand(.93,1.08));
        p.y=Math.max(0,p.y);
        row.push(p);
        shades.push(C(lo).lerp(C(hi),Math.min(1,.65*i/(pts.length-1)+.19+.16*dir.y))
          .multiplyScalar(striations[j]));
      }
      rings.push(row); colors.push(shades);
      if(i>0) for(let j=0;j<n;j++){
        const k=(j+1)%n;
        wood.face(rings[i-1][j],rings[i-1][k],row[j],colors[i-1][j],colors[i-1][k],shades[j]);
        wood.face(row[j],rings[i-1][k],row[k],shades[j],colors[i-1][k],shades[k]);
      }
    }
    const end=rings.at(-1), tone=C(cap?0xcb9151:hi);
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      (cap?growth:wood).face(pts.at(-1),end[j],end[k],tone,tone,tone);
      if(pts[0].y<=.01) wood.face(pts[0],rings[0][k],rings[0][j],tone,tone,tone);
    }
  }
  const stalk=h=>V(.048*sin(3.95*h)-.025*h,h,.037*sin(5.8*h));
  const trunkHeights=[0,.07,.18,.38,.56,.82,1.04,1.29,1.48,1.76,1.96,2.12];
  branch(trunkHeights.map(stalk),[.099,.08,.062,.053,.047,.042,.035,.029,.025,.018,.012,.006],
    11,0x57342b,0xcb7541);
  for(let i=0;i<6;i++){
    const d=out(i*tau/6+rand(-.2,.2));
    branch([stalk(.12),stalk(.04).addScaledVector(d,.07),d.clone().multiplyScalar(rand(.118,.182))],
      [.041,.033,.004],5,0x80492d,0x67382c);
  }
  for(let i=0;i<7;i++){
    const h=.16+.117*i,d=out(1.33+i*2.39);
    branch([stalk(h),stalk(h+.023).addScaledVector(d,.066),stalk(h+rand(.03,.065)).addScaledVector(d,rand(.081,.123))],
      [.019,.012,.009],6,0x73422b,0xab623d,true);
  }
  // Tapered flakes catch a little light along the trunk, breaking up its lower silhouette.
  for(let i=0;i<12;i++){
    const angle=2.4*i,d=out(angle),s=out(angle+PI*.5),y=.027+(i%4)*.128;
    const width=.007+(i%3)*.0028;
    const pt=(h,w,bump)=>stalk(h).addScaledVector(d,.064-.032*h+(.065-h>0?.016:0)+bump)
      .addScaledVector(s,w);
    const a=pt(y,0,-.006),b=pt(y+.069,-width,.002),c=pt(y+.087,width,.002);
    const e=pt(y+.136,.002,-.007), f=pt(y+.089,-.003,.009);
    const dark=C(0x583326),warm=C(0x8c4d30),hi=C(0xa45f3c);
    wood.face(a,b,f,dark,dark,warm);wood.face(b,e,f,dark,warm,warm);
    wood.face(a,f,c,dark,warm,hi);wood.face(c,f,e,hi,warm,warm);
  }

  // A folded fan is an aggregate of needles. They grow in spirals round a twig,
  // leaving individual pointed silhouettes rather than a solid conical canopy.
  function spray(base,direction,size,juvenile=false,count=18){
    const mat=juvenile?fresh:needles;
    const axis=direction.clone().normalize();
    const right=axis.clone().cross(V(.17,.03,1)).normalize();
    const front=right.clone().cross(axis);
    const phase=rand(0,tau);
    const root=C(0x0e3934).lerp(C(0x266039),.18*base.y);
    const mid=C(0x0a5144).lerp(C(0x689a2d),.12*base.y+rand(.02,.4));
    const tip=C(0x3a915b).lerp(C(juvenile?0xb6d955:0x91c744),Math.min(1,.29*base.y+rand(-.09,.31)));
    if(juvenile){mid.lerp(C(0x83aa35),.27);tip.lerp(C(0xa7d44e),.24);}
    for(let i=0;i<count;i++){
      const t=i/(count-1),a=phase+2.4*i+rand(-.19,.19);
      const fan=right.clone().multiplyScalar(cos(a)).addScaledVector(front,sin(a));
      const tangent=fan.clone().cross(axis).normalize();
      const height=size*rand(.88,1.13);
      const s=base.clone().addScaledVector(axis,t*height*.47).addScaledVector(fan,height*.025);
      const open=height*(.72-.59*t);
      const lift=height*(.44+.24*t);
      const at=(f,spread,rise)=>s.clone().addScaledVector(axis,f*lift)
        .addScaledVector(fan,spread*open).addScaledVector(Y,rise*height);
      const width=height*rand(.10,.16)*(1-.26*t);
      const left=at(.39,.48,.03).addScaledVector(tangent,width);
      const fold=at(.43,.61,.025);
      const rightEdge=at(.39,.48,.03).addScaledVector(tangent,-width);
      const end=at(1,1,.043+.11*(1-t));
      const tint=rand(.78,1.1), hi=tip.clone().multiplyScalar(tint), low=root.clone().lerp(mid,t*.51);
      const body=mid.clone().multiplyScalar(tint), ridge=body.clone().lerp(hi,.38);
      mat.face(s,left,fold,low,body,ridge);
      mat.face(s,fold,rightEdge,low,ridge,body);
      mat.face(fold,left,end,ridge,body,hi);
      mat.face(rightEdge,fold,end,body,ridge,hi);
    }
  }
  // The shallower lower branches turn upwards only near their ends.
  const whorls=[
    [.42,.53,5,.09,.19,.2], [.74,.591,5,.105,.218,2.73],
    [1.02,.507,5,.138,.195,1.84],[1.31,.384,4,.144,.18,3.7],
    [1.56,.283,4,.151,.162,.83],[1.78,.178,3,.156,.14,2.64]
  ];
  for(const [level,span,branches,lift,r,start] of whorls) {
    for(let i=0;i<branches;i++){
      const angle=start+i*tau/branches+rand(-.24,.24);
      const along=out(angle),across=out(angle+PI*.5);
      const h=level+rand(-.045,.045), reach=span*rand(.84,1.1);
      const sway=rand(-.074,.074),scale=r/.19;
      const center=stalk(h);
      const arc=t=>center.clone().addScaledVector(along,reach*t)
        .addScaledVector(Y,lift*t*t+.032*sin(2*PI*t)-.033*t*(1.6-level))
        .addScaledVector(across,sway*t*Math.sin(2*t));
      const path=[0,.21,.43,.69,.89,1.04].map(arc);
      branch(path,[.022,.017,.014,.01,.007,.004].map(x=>x*scale),5,0x6c3927,0xaf653b);
      const end=arc(.92);
      const bearing=along.clone().addScaledVector(Y,.69+.41*level);
      spray(end,bearing,r*1.15,level>1.5,22);
      spray(arc(.61),along.clone().addScaledVector(Y,.76),r*.93,false,17);
      const twigs=span>.41?4:span>.25?3:2;
      for(let j=0;j<twigs;j++){
        const t=.26+.13*j+rand(-.041,.041);
        const u=arc(t),side=(j%2?-1:1)*(i%2?-1:1);
        const lateral=out(angle+side*rand(.62,1.13));
        const l=reach*(.49-.047*j);
        const v=u.clone().addScaledVector(lateral,l).addScaledVector(Y,rand(.039,.096));
        const knee=u.clone().lerp(v,.47).addScaledVector(Y,-.026);
        branch([u,knee,v],[.011*scale,.007*scale,.0034],4,0x70452f,0xb5723c);
        spray(v.clone().lerp(knee,.15),lateral.clone().addScaledVector(Y,rand(.54,1.44)),
          r*rand(.81,1.02),level>1.3&&j===1,17);
      }
    }
  }
  // The leader candle reaches above its latest whorl of soft new growth.
  for(let i=0;i<4;i++){
    const n=out(tau*i/4+.28);
    const tip=stalk(1.96).addScaledVector(n,.087);
    branch([stalk(1.83),tip],[.008,.003],4,0x9e5830,0xa87638);
    spray(tip,n.multiplyScalar(.59).addScaledVector(Y,1),.145,true,17);
  }
  spray(stalk(1.99),Y,.196,true,24);
  branch([stalk(2.06),stalk(2.11),stalk(2.11).addScaledVector(Y,.14)],[.012,.014,.003],6,0x875633,0xe2a84b);
  for(const item of [wood,needles,fresh,growth]) item.finish();
  return pine;
}
