import * as THREE from 'three';

export const view=[.35,.235,1];

// Late September. The mature culms nod down the canal in a common breeze.
export function createProp(){
  const group=new THREE.Group();
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), Y=V(0,1,0);
  const C=c=>new THREE.Color(c), mix=(a,b,t)=>a.clone().lerp(b,t);
  let seed=608199;
  function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const range=(a,b)=>a+(b-a)*r(), radial=a=>V(Math.cos(a),0,Math.sin(a));
  function batch(name){
    const p=[],c=[],i=[];
    return {
      v(pos,col){p.push(pos.x,Math.max(0,pos.y),pos.z);c.push(...col.toArray());return p.length/3-1},
      tri(a,b,d){i.push(a,b,d)},
      finish(){
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
        g.setIndex(i); g.computeVertexNormals();
        const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.84});
        m.name=name;
        const mesh=new THREE.Mesh(g,m); mesh.name=name;group.add(mesh);
      }
    }
  }
  const stem=batch('Reed cane and clasping nodes'), green=batch('Silver green folded blades'),
        dry=batch('Dry straw sheaths and flags'), seedhead=batch('Copper and champagne reed florets');

  // A continuous sweep, with the same radial seam along the shaft.
  function cane(b,path,n=6,flat=false){
    const axis=flat?Y:path[path.length-1][0].clone().sub(path[0][0]).normalize();
    const u=V().crossVectors(axis,Math.abs(axis.z)<.92?V(0,0,1):V(1,0,0)).normalize();
    const w=V().crossVectors(axis,u);
    let start=0;
    for(let j=0;j<path.length;j++){
      const [o,s,col]=path[j];
      for(let k=0;k<n;k++){
        const a=k*2*Math.PI/n;
        const d=b.v(o.clone().addScaledVector(u,s*Math.cos(a)).addScaledVector(w,s*Math.sin(a)),col);
        if(!j&&!k)start=d;
        if(j){
          const e=k<n-1?d+1:d-n+1;
          b.tri(d-n,e-n,d);b.tri(e-n,e,d);
        }
      }
    }
    const last=start+(path.length-1)*n;
    for(let k=1;k<n-1;k++){
      b.tri(start,start+k+1,start+k);
      b.tri(last,last+k,last+k+1);
    }
  }
  const palette=[0x8e9c51,0x8f9b53,0x779155,0xa6aa55,0x7d9d69,0x95a355,0x789469];
  function blade(root,az,l,w,fall,old){
    const b=old?dry:green;
    const hue=old?mix(C(0xb57b36),C(0xe0b965),r()):C(palette[Math.floor(r()*palette.length)]);
    const base=old?C(0x865334):C(0x496342);
    const tip=old?C(0xf4d790):mix(C(0xb8c779),C(0xe1ba59),r()*.75);
    const f=radial(az),s=V().crossVectors(Y,f);
    const bow=range(-.22,.22), twist=range(-1.22,1.22), lift=range(.48,.78);
    const position=t=>root.clone().addScaledVector(f,l*(.13*t+.73*Math.pow(Math.max(0,t),1.45)))
      .addScaledVector(Y,l*(lift*Math.sin(t*1.89)-fall*t*t))
      .addScaledVector(s,l*bow*t*t).addScaledVector(V(1,0,-.09),l*.17*t*t);
    const steps=[0,.12,.32,.55,.76,.91,1], widths=[.32,.71,1,.94,.61,.28,0];
    let prev;
    steps.forEach((t,j)=>{
      const o=position(t),tangent=position(t+.001).sub(position(t-.001)).normalize();
      const across=s.clone().applyAxisAngle(tangent,twist*t);
      const normal=V().crossVectors(tangent,across).normalize();
      const col=t<.4?mix(base,hue,t/.4):mix(hue,tip,Math.pow((t-.4)/.6,2));
      const size=w*widths[j]*.5;
      if(size===0){
        const tipID=b.v(o,col);
        b.tri(prev,tipID,prev+1);b.tri(prev+1,tipID,prev+2);
      }else{
        const idx=b.v(o.clone().addScaledVector(across,-size),col.clone().multiplyScalar(.78));
        b.v(o.clone().addScaledVector(normal,.29*size),col.clone().multiplyScalar(1.19));
        b.v(o.clone().addScaledVector(across,size),col.clone().multiplyScalar(.99));
        if(j)for(let k=0;k<2;k++){
          b.tri(prev+k,idx+k,prev+k+1);b.tri(prev+k+1,idx+k,idx+k+1);
        }
        prev=idx;
      }
    });
  }

  // Short, overlapping sprays spiral around an arching central rachis.
  function plume(root,L,angle){
    const f=radial(angle),side=V().crossVectors(Y,f), arch=range(.37,.63);
    const point=t=>root.clone().addScaledVector(Y,L*(1.08*t-arch*.65*t*t))
        .addScaledVector(f,L*(.18*t+arch*t*t));
    const straw=mix(C(0xb57655),C(0xd9a572),r());
    const silk=mix(C(0xefce94),C(0xffedc6),r()),rust=mix(C(0x914033),C(0xa06546),r());
    const spine=[];
    for(let j=0;j<7;j++)spine.push([point(j/6),L*(.008-.006*j/6),mix(rust,straw,j/6)]);
    cane(seedhead,spine,5);
    const phase=r()*6.28;
    for(let k=0;k<25;k++){
      const t=k/26, o=point(t), a=phase+2.39996*k;
      const tangent=point(t+.02).sub(point(t-.02)).normalize();
      const out=V().crossVectors(side,tangent).multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a));
      const length=L*range(.31,.41)*(1-.58*t),spread=L*range(.135,.21)*Math.pow(1-t,.59);
      const end=o.clone().addScaledVector(tangent,length).addScaledVector(out,spread)
        .addScaledVector(Y,-L*.037*(1-t)).addScaledVector(f,.038*L);
      const q=mix(o,end,.48).addScaledVector(Y,L*.02);
      const quill=L*range(.029,.043)*(1-.49*t);
      const base=mix(rust,straw,t*.67),light=mix(straw,silk,range(.03,.55)+t*.37);
      cane(seedhead,[[o,.0024,base],[q,quill,straw],[mix(q,end,.56),quill*.65,light],[end,.00055,silk]],5);
      for(const sign of [-1,1]){
        const start=mix(o,q,range(.30,.84));
        const d=mix(q,end,range(.43,.95)).addScaledVector(out,L*range(.02,.049))
          .addScaledVector(V().crossVectors(out,tangent),L*sign*range(.039,.072));
        cane(seedhead,[[start,.0015,base],[mix(start,d,.6),quill*.62,light],[d,.00042,silk]],4);
      }
    }
  }
  function shoot(x,z,h,lean,head){
    const root=V(x,0,z), offset=V(x*.23+lean,0,z*.32+range(-.11,.11));
    const at=t=>root.clone().addScaledVector(Y,h*t).addScaledVector(offset,.5*t+.5*t*t)
        .addScaledVector(V(1,0,0),.09*t*t*t);
    const c1=C(0x8a5937),c2=mix(C(0x9b954b),C(0x779351),r()),c3=C(0xd5b069);
    const size=range(.008,.0125), path=[[root,size*1.32,c1]];
    const n=head?8:6,turn=r()*6.28;
    for(let j=0;j<n;j++){
      const t=(j+.75+range(-.08,.08))*.88/n,radius=size*(1-.45*t);
      const col=t<.45?mix(c1,c2,t/.45):mix(c2,c3,(t-.45)/.55);
      path.push([at(t-.012),radius,col],[at(t),radius*1.34,col.clone().multiplyScalar(1.23)],
                [at(t+.007),radius*.95,col.clone().multiplyScalar(.71)]);
      const az=turn+j*3.03+range(-.46,.46);
      const old=j<2||(j===2&&r()<.42);
      const l=range(.32,.54)*(.56+.48*Math.sin(t*3.03))*(head?1:.87);
      const fall=old?range(.67,.94):range(.05,.38)+.48*(1-t);
      blade(at(t),az,l,range(.039,.068),Math.min(fall,.45+(t*h-.026)/l),old);
    }
    path.push([at(1),size*.42,c3]);
    cane(stem,path,7,true);
    if(head)plume(at(1),head,range(-.42,.43));
    else blade(at(1),turn+.13,.36,.048,.04,false);
  }
  for(const row of [
    [-.61,-.08,1.32,.03,.43],[-.46,-.19,1.75,-.01,.56],[-.28,.03,1.52,.05,.49],
    [-.14,-.28,1.99,.07,.62],[.13,-.17,1.62,.17,.54],[.28,-.28,1.80,.15,.55],
    [.49,-.02,1.39,.20,.49],[-.44,.18,1.06,-.1,0],[-.12,.22,1.23,.03,.44],
    [.075,.036,1.72,-.02,.57],[.28,.24,1.04,.12,.42],[.55,.16,.84,.10,0],
    [.015,.31,.76,.08,0]
  ])shoot(...row);
  for(let j=0;j<21;j++){
    const x=range(-.65,.56),z=range(-.29,.35),base=V(x,0,z),a=r()*6.28;
    if(j%3===0){
      const top=base.clone().addScaledVector(radial(a),.08).addScaledVector(Y,range(.21,.59));
      cane(dry,[[base,.012,C(0x79432b)],[mix(base,top,.76),.01,C(0xca9655)],[top,.008,C(0xe2b473)]],6,true);
    }
    for(let k=0;k<4;k++)blade(base,a+k*2.34,range(.19,.47),range(.025,.055),range(.02,.40),r()<.35);
  }
  [stem,green,dry,seedhead].forEach(b=>b.finish());
  return group;
}
