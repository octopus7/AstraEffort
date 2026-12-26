import * as THREE from 'three';

export const view=[.235,.36,1];

// Wetland sedge. Three-ranked tufts, sharply keeled leaves, pendulous
// pistillate spikes and a much narrower terminal pollen spike.
export function createProp() {
  const g=new THREE.Group(), V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0),X=V(1,0,0),C=x=>new THREE.Color(x);
  const lerp=(a,b,t)=>a.clone().lerp(b,t), dir=a=>V(Math.cos(a),0,Math.sin(a));
  let n=270872;
  const r=(a=0,b=1)=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return a+(b-a)*n/4294967296};
  const layers=[];
  function layer(name){
    const pos=[],col=[],index=[];
    const m={
      vert(p,c){pos.push(p.x,Math.max(0,p.y),p.z);col.push(c.r,c.g,c.b);return pos.length/3-1},
      tri(a,b,c){index.push(a,b,c)},
      strip(a,b,c,d){index.push(a,b,c,a,c,d)},
      finish(){
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
        geo.setIndex(index);geo.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.79,vertexColors:true});
        mat.name=name;
        const obj=new THREE.Mesh(geo,mat);obj.name=name;g.add(obj);
      }
    };
    layers.push(m);return m;
  }
  const green=layer('Keel folded sedge foliage'),old=layer('Ochre thatch and leaf sheaths'),
        stalk=layer('Three edged flowering stems'),fruit=layer('Scaly copper and lime seed spikes'),
        pollen=layer('Honey pollen and stigmas');

  function ribbon(root,a,len,width,start,arc,state){
    const pale=state===2,dry=state===1;
    const surf=dry?old:green;
    const left=dir(a),side=Y.clone().cross(left);
    const tilt=r(-.3,.3),curl=r(-1.3,1.4),tipDry=r()<.19;
    const dull=dry?C(0x6d3e25):pale?C(0x80a136):C(0x203f28);
    const mid=dry?lerp(C(0xb77c32),C(0xc99647),r()):
      pale?C(0x9cb936):lerp(C(0x34795a),C(0x89aa33),r());
    const tip=dry?C(0xf2cb70):tipDry?C(0xdba13c):lerp(C(0xaec93d),C(0xc2d969),r());
    const color=mid.clone().multiplyScalar(r(.72,1));
    const axis=t=> {
      const angle=start+arc*(t*.68+t*t*.32);
      return Y.clone().multiplyScalar(Math.cos(angle)).addScaledVector(left,Math.sin(angle))
        .addScaledVector(side,tilt*t).addScaledVector(X,.11*t*t).normalize();
    };
    const k=dry?7:pale?7:10;
    let p=root.clone(),last;
    for(let j=0;j<=k;j++){
      const t=j/k;
      if(j)p.addScaledVector(axis((j-.5)/k),len/k);
      const col=t<.58?lerp(dull,color,t/.58):lerp(color,tip,Math.pow((t-.58)/.42,2.4));
      if(j===k){
        const id=surf.vert(p,col);
        surf.tri(last,id,last+1);surf.tri(last+1,id,last+2);
        break;
      }
      const f=axis(t),w=side.clone().applyAxisAngle(f,curl*t),normal=f.clone().cross(w).normalize();
      const size=width*.5*(.91+.12*Math.sin(3.2*t)-.91*t**2.6);
      const id=surf.vert(p.clone().addScaledVector(w,-size),col.clone().multiplyScalar(1.15));
      surf.vert(p.clone().addScaledVector(normal,size*(.48-.28*t)),col.clone().multiplyScalar(.96));
      surf.vert(p.clone().addScaledVector(w,size),col.clone().multiplyScalar(.62));
      if(j)for(let h=0;h<2;h++)surf.strip(last+h,id+h,id+h+1,last+h+1);
      last=id;
    }
  }

  // Cross-sections follow a guide curve and keep their angular registration.
  function branch(surf,curve,width,color,div,sides,ref){
    let start,last;
    for(let i=0;i<=div;i++){
      const t=i/div,p=curve(t),T=curve(t+.002).sub(curve(t-.002)).normalize();
      const u=ref.clone().cross(T).normalize(),v=T.clone().cross(u);
      let id;
      for(let j=0;j<sides;j++){
        const a=2*Math.PI*j/sides;
        const h=surf.vert(p.clone().addScaledVector(u,width(t)*Math.cos(a)).addScaledVector(v,width(t)*Math.sin(a)),color(t));
        if(!j)id=h;
        if(i)surf.strip(last+j,last+(j+1)%sides,id+(j+1)%sides,h);
      }
      if(!i)start=id;
      last=id;
    }
    for(let j=1;j<sides-1;j++){
      surf.tri(start,start+j+1,start+j);
      surf.tri(last,last+j,last+j+1);
    }
  }
  function spike(root,a,s,ripe){
    const f=dir(a),w=Y.clone().cross(f),swing=r(.11,.39);
    const knot=t=>root.clone().addScaledVector(f,s*(.063*t-.024*t*t)).addScaledVector(Y,s*(.022*t-.052*t*t));
    branch(stalk,knot,t=>s*(.0021-.00088*t),t=>lerp(C(0x889c32),C(0x9d7029),t),5,3,w);
    const top=knot(1);
    const line=t=>top.clone().addScaledVector(Y,-.102*s*t).addScaledVector(f,s*(.026*t-.027*t*t))
      .addScaledVector(w,.091*s*t*swing);
    const brown=lerp(C(0x7d401d),C(0x88742a),1-ripe);
    const gold=lerp(C(0xb7b237),C(0xd0842a),ripe),tip=lerp(C(0xe5e681),C(0xffce6b),ripe);
    const radius=t=>s*(.0041+.0084*Math.sin(Math.PI*t)**.65);
    branch(fruit,line,radius,t=>lerp(brown,gold,.12+t*.46),8,6,w);
    const rot=r(0,6.28);
    for(let j=0;j<49;j++){
      const t=(j+.5)/49,theta=j*2.39996+rot,p=line(t);
      const forward=line(t+.01).sub(line(t-.01)).normalize();
      const outward=vecAround(forward,w,theta),across=forward.clone().cross(outward);
      const rr=radius(t),sz=r(.95,1.38)*s;
      const center=p.clone().addScaledVector(outward,rr*.72);
      const hue=lerp(brown,gold,r(.29,.94));
      const base=fruit.vert(center.clone().addScaledVector(forward,-.006*sz),brown);
      for(const k of [-1,1])fruit.vert(center.clone().addScaledVector(across,.0046*k*sz),hue);
      fruit.vert(center.clone().addScaledVector(outward,.0052*sz).addScaledVector(forward,.003*sz),gold);
      fruit.vert(center.clone().addScaledVector(outward,.0081*sz).addScaledVector(forward,.014*sz),tip);
      fruit.tri(base,base+1,base+3);fruit.tri(base,base+3,base+2);
      fruit.tri(base+1,base+4,base+3);fruit.tri(base+2,base+3,base+4);
      fruit.tri(base+4,base+1,base+2);
    }
  }
  function vecAround(axis,ref,angle){
    const u=ref.clone().cross(axis).normalize();
    return u.applyAxisAngle(axis,angle);
  }
  function flowering(x,z,h,a,sway,ripeness){
    const root=V(x,0,z),f=dir(a),w=Y.clone().cross(f);
    const stem=t=>root.clone().addScaledVector(Y,h*(1.34*t-.34*t*t))
      .addScaledVector(f,sway*(.34*t+.66*t**3)).addScaledVector(w,.039*t*t);
    branch(stalk,stem,t=>.0051-.00265*t,t=>lerp(C(0x43633b),C(0xc3c532),t),12,3,w);
    for(let j=0;j<3;j++){
      const t=[.715,.84,.94][j],side=a+(j*2.095)-.62;
      const base=stem(t);
      ribbon(base,side,.24-j*.057,.014-j*.002,r(.19,.69),r(.49,1.26),2);
      spike(base,side+.17,r(.74,.93)-j*.095,ripeness);
    }
    const waving=t=>stem(1).addScaledVector(f,.076*t).addScaledVector(Y,.063*t-.021*t*t);
    const amber=C(0xb86827),gold=C(0xe2a735);
    branch(pollen,waving,t=>.001+.0043*Math.sin(Math.PI*t)**.7,t=>lerp(amber,gold,t),8,5,w);
    for(let j=0;j<33;j++){
      const t=(j+.7)/34;
      const p=waving(t),v=waving(t+.01).sub(waving(t-.01)).normalize();
      const out=vecAround(v,w,j*2.39996),lateral=v.clone().cross(out);
      const id=pollen.vert(p.clone().addScaledVector(lateral,-.0031),amber);
      pollen.vert(p.clone().addScaledVector(lateral,.0031),gold);
      pollen.vert(p.clone().addScaledVector(out,.0083).addScaledVector(v,.004),gold);
      pollen.vert(p.clone().addScaledVector(out,.0085).addScaledVector(v,.013),C(0xffdf78));
      pollen.tri(id,id+1,id+2);pollen.tri(id,id+2,id+3);pollen.tri(id+1,id+3,id+2);
    }
  }
  for(const flower of [
    [-.18,-.08,.62,3.27,.29,.78],[-.048,.06,.772,2.32,.151,.4],
    [.01,-.12,.82,5.4,.17,.82],[.12,-.052,.705,-.31,.31,.54],
    [.19,.064,.56,.53,.31,.18],[.015,.13,.586,1.025,.23,.91],
    [-.32,.119,.415,2.70,.19,.45]
  ])flowering(...flower);

  // Dense, arching tussock with a smaller offset crown.
  function crown(x,z,radius,height,count){
    for(let k=0;k<count;k++){
      const a=k*2.39996,t=Math.sqrt((k+.3)/count),d=dir(a);
      const root=V(x,0,z).addScaledVector(d,radius*t);
      for(let j=0;j<3;j++){
        const az=a+j*2.0944+r(-.29,.29);
        const arc=r(.55,1.82)+t*t*1.42;
        ribbon(root,az,height*r(.8,1.15)*(1-.24*t),r(.013,.024),r(.03,.23)+.18*t,arc,0);
      }
      if(k%2===0)ribbon(root,a+r(-.4,.4),height*r(.52,1.04),r(.013,.022),r(.18,.43),r(1.72,2.65),0);
      if(t>.48){
        for(let j=0;j<2;j++)ribbon(root,a+r(-1.4,1.4),height*r(.34,.69),r(.009,.02),r(.17,.36),r(2.46,2.92),1);
      }
    }
  }
  crown(.043,-.02,.18,.67,55);
  crown(-.288,.089,.081,.38,16);
  crown(.228,.125,.071,.32,10);
  layers.forEach(l=>l.finish());
  return g;
}
