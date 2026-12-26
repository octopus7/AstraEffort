import * as THREE from 'three';

// 콩 덩굴 지주. The four root positions are inscribed in a 1.30 m circle.
// Leave about 1.65 m between centres for a row of mature runner beans.
export const view = [.23,.33,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=hex=>new THREE.Color(hex);
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const {sin,cos,PI}=Math, tau=2*PI;
const radial=a=>V(cos(a),0,sin(a));

export function createProp(){
  const root=new THREE.Group();
  root.name='콩 덩굴 지주';
  let seed=325004;
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function material(name,roughness,side=THREE.FrontSide){
    const p=[],f=[],c=[],uv=[];
    return {
      v(q,color,u=0,v=0) {
        p.push(q.x,Math.max(0,q.y),q.z);c.push(color.r,color.g,color.b);uv.push(u,v);
        return p.length/3-1;
      },
      face(a,b,d,e) {
        f.push(a,b,d);
        if(e!==undefined) f.push(a,d,e);
      },
      finish(){
        const g=new THREE.BufferGeometry();
        for(const [key,values,size] of [['position',p,3],['color',c,3],['uv',uv,2]])
          g.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
        g.setIndex(f);
        g.computeVertexNormals();
        const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,side});
        m.name=name;
        const mesh=new THREE.Mesh(g,m);mesh.name=name;root.add(mesh);
      }
    };
  }
  const wood=material('Coppiced poles • bark and sawn sapwood',.87);
  const cord=material('Sun bleached jute bindings',.95);
  const shoots=material('Twining stalks and petioles',.65);
  const greens=material('Runner bean leaflets • dark veins and lime tips',.71,THREE.DoubleSide);
  const crop=material('Fresh bean pods',.56);
  const flowers=material('Scarlet runner blossom',.65);
  // A parallel-transport frame keeps the grooves and contrasting edges continuous.
  function sweep(mat,point,n,sides,radius,paint,initial=null,caps=false,ground=false) {
    let U=initial, last,first;
    for(let i=0;i<=n;i++){
      const t=i/n,p=point(t);
      const D=point(Math.min(1,t+.0001)).sub(point(Math.max(0,t-.0001))).normalize();
      if(U===null)U=Math.abs(D.x)<.85?X:Z;
      U=U.clone().addScaledVector(D,-U.dot(D)).normalize();
      const W=D.clone().cross(U);
      let start;
      for(let j=0;j<sides;j++){
        const a=tau*j/sides;
        const [r,h]=radius(t,a,j);
        const q=p.clone().addScaledVector(U,r*cos(a)).addScaledVector(W,h*sin(a));
        if(ground&&i===0)q.y=0;
        const id=mat.v(q,paint(t,a,j),j/sides,t);
        if(!j)start=id;
      }
      if(!i)first=start;
      if(i)for(let j=0;j<sides;j++){
        const k=(j+1)%sides;
        mat.face(last+j,last+k,start+k,start+j);
      }
      last=start;
    }
    if(caps){
      for(let j=1;j<sides-1;j++){
        mat.face(first,first+j+1,first+j);
        mat.face(last,last+j,last+j+1);
      }
    }
  }
  function tube(mat,curve,r,color,n,sides=5,end=1,caps=false) {
    const tint=C(color);
    sweep(mat,curve,n,sides,t=>{
      const u=r*(1+(end-1)*t);
      return [u,u];
    },(t,a)=>tint.clone().multiplyScalar(.83+.21*t+.13*cos(a)),null,caps);
  }
  const curve=(a,b,c,d)=>{
    const path=new THREE.CubicBezierCurve3(a,b,c,d);
    return t=>path.getPoint(t);
  };
  const poles=[];
  const knots=1.72;
  const polesData=[
    [-.56,.31,2.121,0xa06334],
    [.387,.49,2.087,0xb47440],
    [.53,-.348,1.945,0xad6834],
    [-.368,-.527,1.987,0x98592c]
  ];
  for(const [x,z,height,tone] of polesData){
    const foot=V(x,0,z),lat=foot.clone().cross(Y).normalize();
    const tether=lat.clone().multiplyScalar(.033).addScaledVector(Y,knots);
    const point=y=>foot.clone().lerp(tether,y/knots).addScaledVector(lat,.013*sin(y/knots*tau));
    poles.push(point);
    const shades=Array.from({length:11},()=>.59+.72*random());
    const bulge=shades.map(()=>.91+.17*random());
    const radius=y=>.030-.0057*y+.0025*cos(y*9+x*14);
    const axis=point(height).sub(point(height-.01)).normalize();
    const U=lat.clone().addScaledVector(axis,-axis.dot(lat)).normalize(),W=axis.clone().cross(U);
    const sample=(y,j,r=1)=>{
      const a=tau*j/11;
      return point(y).addScaledVector(U,r*radius(y)*bulge[j]*cos(a)).addScaledVector(W,r*radius(y)*bulge[j]*sin(a));
    };
    const bark=C(tone);
    let last;
    for(let layer=0;layer<=14;layer++){
      const y=layer===14?height:layer*(height-.006)/13;
      let start;
      for(let j=0;j<11;j++){
        const q=sample(y,j,layer===14?.86:1);
        if(!layer)q.y=0;
        const p=bark.clone().multiplyScalar(shades[j]*(layer===14?1.64:.86+.22*random()));
        p.lerp(C(0x51331f),Math.max(0,.69-y*3));
        const id=wood.v(q,p,j/11,y);
        if(!j)start=id;
      }
      if(layer)for(let j=0;j<11;j++){
        const k=(j+1)%11;
        wood.face(last+j,last+k,start+k,start+j);
      }
      if(!layer)for(let j=1;j<10;j++)wood.face(start,start+j+1,start+j);
      last=start;
    }
    // Honey-coloured cut ends, with pith and a darker ring just under the bark.
    let ring;
    for(const [r,col] of [[.86,0x9c6136],[.755,0xf2c78a],[.48,0xe4a662],[.41,0xc7814b],[.335,0xf3c780]]){
      let start;
      for(let j=0;j<11;j++){
        const v=wood.v(sample(height,j,r),C(col));
        if(!j)start=v;
      }
      if(ring!==undefined)for(let j=0;j<11;j++){
        const k=(j+1)%11;
        wood.face(ring+j,ring+k,start+k,start+j);
      }
      ring=start;
    }
    for(let j=1;j<10;j++)wood.face(ring,ring+j,ring+j+1);
    // Short stripped slivers follow the grain of each irregular pole.
    for(let j=0;j<11;j++){
      const k=(j+1)%11;
      for(let s=0;s<2;s++) {
        const y0=.09+random()*(height-.6),len=.09+random()*.3;
        const w=.07+.31*random(),paint=C(s?0x734023:0xe09a54);
        let last;
        for(let k0=0;k0<4;k0++){
          const t=k0/3,y=y0+t*len,a=.22+.18*sin(y*6+j);
          const left=sample(y,j,1.029),right=sample(y,k,1.029);
          const ix=wood.v(left.clone().lerp(right,a),paint);
          wood.v(left.clone().lerp(right,a+w*(k0===0||k0===3?.035:1)),paint);
          if(k0)wood.face(last,last+1,ix+1,ix);
          last=ix;
        }
      }
    }
  }

  // Trimmed branch scars on the hazel stems, with small exposed oval cuts.
  for(const [i,y,a] of [[0,.411,2.54],[0,1.247,1.27],[1,.295,.5],[1,.889,1.92],[2,1.128,-.57],[3,.69,4.06]]){
    const p=poles[i](y), D=radial(a).addScaledVector(Y,.77).normalize();
    const end=.058-.009*y;
    const knot=t=>p.clone().addScaledVector(D,end*t);
    sweep(wood,knot,3,8,t=>{
      const r=.0155*(1-.43*t);return [r,r*1.17];
    },(t,a)=>C(0x6c371c).lerp(C(0xb16a36),.49+.38*cos(a)),null,true);
    tube(wood,t=>knot(.997+.041*t),.0087,0xf1b661,1,8,.93,true);
  }
  // Two independent running cords go round the outside of the poles.
  for(const y of [.51,1.043]){
    for(let j=0;j<4;j++){
      const anchor=i=>{
        const p=poles[i](y),v=p.clone().setY(0).normalize();
        return p.addScaledVector(v,.026);
      };
      const a=anchor(j),b=anchor((j+1)%4);
      tube(cord,t=>a.clone().lerp(b,t).addScaledVector(Y,-.026*sin(t*PI)),.0064,0xbd8a4f,7,5);
      tube(cord,t=>poles[j](y-.011+t*.022).addScaledVector(radial(t*2.3*tau),.032-y*.004),.0067,0xe4b770,21,5);
    }
  }
  // The lash crosses the bundle twice, with a looped knot and two trimmed ends.
  tube(cord,t=>radial(t*5.65*tau).multiplyScalar(.055+.010*Math.pow(2*t-1,2))
    .addScaledVector(Y,knots-.051+.10*t),.0115,0xe9bc75,82,7,1,true);
  for(const sign of [-1,1]){
    tube(cord,t=>V(.064*cos(tau*t),knots+.056*sign*cos(tau*t),.07*sin(tau*t)),.009,0xc18743,21,6);
  }
  tube(cord,t=>V(.019+.024*cos(tau*1.6*t),knots+.019*sin(tau*1.6*t),.071+.015*t),.009,0xf4c878,19,6);
  for(let k=0;k<2;k++){
    const end=V(k?.091:-.024,knots-(k?.119:.179),k?.13:.123);
    tube(cord,curve(V(.02,knots,.08),V(k?.076:-.044,knots-.012,.1),V(k?.063:.006,knots-.098,.11),end),.008,0xd9a159,8,6,.74,true);
    for(let f=0;f<3;f++)tube(cord,t=>end.clone().addScaledVector(radial(2*f),.007*t).addScaledVector(Y,-.018*t),.0023,0xf1c485,2,3,.4);
  }

  const palette=[[0x0d6030,0x70a938],[0x12562a,0x559536],[0x447622,0x9fc13a],[0x126838,0x5cab37],[0x125032,0x6da034]];
  function leaflet(origin,D,L,variant,bend) {
    const W=Y.clone().cross(D);
    const width=.425+.061*random(), twist=.46*random()-.23, shade=.77+.28*random();
    const [low,high]=palette[variant].map(C);
    const profiles=[[0,.115],[.106,.788],[.318,1],[.561,.868],[.776,.51],[1,.012]];
    const profile=(s,w,side)=>{
      const q=origin.clone().addScaledVector(D,L*(s+(s===0?0:.124*(s-.4)*Math.abs(side))));
      const tilt=bend*(.68*s*s+.32*s)+.105*Math.sin(s*PI)+.108*w*Math.abs(side)+twist*w*side;
      return q.addScaledVector(W,L*w*width*side).addScaledVector(Y,L*tilt);
    };
    const mid=[];
    for(let i=0;i<profiles.length;i++){
      const [s,w]=profiles[i];
      mid.push(profile(s,w,0));
      for(let j=0;j<5;j++){
        const k=(j-2)*.5;
        const q=profile(s,w,k);
        const paint=low.clone().lerp(high,.092+.6*s+.25*Math.abs(k)).multiplyScalar(shade*(j===2?.77:j<2?.894:1.06));
        const v=greens.v(q,paint,j/4,s);
        if(i&&j)greens.face(v-6,v-1,v,v-5);
      }
    }
    // A pale tapering vein following the leaf fold.
    for(let i=0;i<mid.length;i++){
      const w=L*(.013-.0025*i);
      const q=mid[i].clone().addScaledVector(Y,.0012);
      const tint=low.clone().lerp(C(0xc6d95e),.47-.053*i);
      const a=greens.v(q.clone().addScaledVector(W,-w),tint);
      greens.v(q.clone().addScaledVector(W,w),tint);
      if(i)greens.face(a-2,a,a+1,a-1);
    }
  }
  function trifoliate(base,angle,size,variant){
    const D=radial(angle), center=base.clone().addScaledVector(D,.094*size).addScaledVector(Y,.069*size);
    tube(shoots,curve(base,base.clone().addScaledVector(D,.037),center.clone().addScaledVector(Y,.012),center),
         .0048*size,0x69a43c,4,4,.74);
    for(let i=-1;i<=1;i++){
      const a=angle+i*(1.07+.25*random()),dir=radial(a);
      const l=i?.166:.211;
      const hinge=center.clone().addScaledVector(dir,(i?.011:.036)*size);
      tube(shoots,t=>center.clone().lerp(hinge,t),.0039*size,0x93b538,1,4,.76);
      leaflet(hinge,dir,l*size,variant,-.28-.46*random());
    }
  }

  function bean(branch,dir,len,color){
    const bow=radial(dir);
    const p=t=>branch.clone().addScaledVector(Y,-len*t)
      .addScaledVector(bow,len*(.158*sin(t*PI)+.161*t-.032*sin(t*tau)));
    sweep(crop,p,15,8,(t,a,j)=>{
      const width=Math.sin(Math.PI*t);
      const r=len*(.018*(1-t)+.068*Math.pow(width,.53)+.002);
      const b=1+.214*sin(5*tau*t);
      return [r*(1+.086*sin(5*tau*t)),r*.69*b];
    },(t,a,j)=>C(color).lerp(C(0xe6de52),t*.42).multiplyScalar(j===0?1.37:j===4?.61:.98+.15*sin(a)),bow,true);
    tube(crop,t=>p(.075*t),.008,0x71942b,2,5,1.53,true);
  }
  function bearing(base,a) {
    const D=radial(a);
    const tip=base.clone().addScaledVector(D,.112).addScaledVector(Y,.028);
    const stalk=curve(base,base.clone().addScaledVector(Y,.061),tip.clone().addScaledVector(Y,.058),tip);
    tube(shoots,stalk,.0051,0x70a53a,7,5,.76);
    bean(tip,a+.64,.204+.043*random(),0x94bd32);
    bean(stalk(.69),a-1.29,.164+.038*random(),0x6eac2e);
  }
  function bloom(base,a,scale=1){
    const D=radial(a),joint=base.clone().addScaledVector(D,.123*scale).addScaledVector(Y,.127*scale);
    const branch=curve(base,base.clone().addScaledVector(D,.059),joint.clone().addScaledVector(Y,-.088),joint);
    tube(shoots,branch,.0038,0x699936,8,4,.41);
    for(let i=0;i<7;i++){
      const t=.35+i*.108, origin=branch(t),angle=a+2.39*i;
      const R=radial(angle),W=R.clone().cross(Y);
      const length=.04*scale*(1.22-i*.114);
      const start=origin.clone().addScaledVector(R,length*.5);
      tube(shoots,t=>origin.clone().lerp(start,t),.003,0x78a238,1,4,1.27);
      for(let j=0;j<(i>4?1:2);j++){
        const curve=t=>start.clone().addScaledVector(R,length*(j?.81:1)*t)
          .addScaledVector(Y,length*(j?-.64*t:.56*t*t-.41*t));
        sweep(flowers,curve,4,5,t=>{
          const r=length*(.061+(j?.24:.39)*Math.sin(t*PI*.88));
          return [r,r*(j?.83:.49)];
        },(t,k)=>C(j?0xb92c19:0xef331e).lerp(C(j?0xf46b14:0xff9941),t*t*.82),W,true);
      }
    }
  }
  const plants=[
    [0,8,2.58,-2.48,.209,1.04],
    [1,7,.63,2.33,.194,1],
    [2,7,.18,-2.38,.226,.89],
    [3,5,4.71,2.55,.205,.91]
  ];
  for(const [index,count,start,step,gap,scale] of plants){
    const post=poles[index],offset=.136+.01*index;
    const angle=i=>start+step*i;
    const onShoot=i=>{
      const y=offset+i*gap;
      return post(y).addScaledVector(radial(angle(i)),.0395-.0045*y);
    };
    tube(shoots,t=>onShoot((count-.6+offset/gap)*t-offset/gap),.0078,0x4b8b31,count*10,5,.58,true);
    for(let i=0;i<count;i++){
      const a=angle(i),point=onShoot(i);
      const size=scale*(i===count-1?.74:i===0?.83:.89+.19*random());
      const variant=i===count-1?2:Math.floor(random()*5);
      trifoliate(point,a,size,variant);
    }
    // New growth curls free of the stake.
    const end=onShoot(count-.6),D=radial(angle(count-.6)),W=Y.clone().cross(D);
    tube(shoots,t=>end.clone().addScaledVector(D,.118*t+.043*sin(t*PI))
      .addScaledVector(W,.024*sin(t*tau*1.3)).addScaledVector(Y,.151*t+.054*sin(t*PI*1.3)),
      .0048,0x8fbd33,18,4,.18,true);
    if(index===0){
      bearing(onShoot(2.32),.64);
      bearing(onShoot(4.75),2.62);
      bloom(onShoot(3.51),2.78);
      bloom(onShoot(6.57),.99,.84);
    }
    if(index===1) {
      bearing(onShoot(3.27),.29);
      bearing(onShoot(5.34),2.27);
      bloom(onShoot(1.18),.34);
      bloom(onShoot(4.4),.19);
    }
    if(index===2) {
      bearing(onShoot(2.61),-.45);
      bloom(onShoot(5.85),-.25);
    }
    if(index===3) {
      bearing(onShoot(2.13),3.72);
      bloom(onShoot(3.55),4.91);
    }
  }
  // One low runner follows the guide twine, another bridges the rear stakes.
  for(const [j,y,a] of [[0,.51,1],[2,1.043,-1]]){
    const anchor=i=>{
      const p=poles[i](y);
      return p.addScaledVector(p.clone().setY(0).normalize(),.026);
    };
    const A=anchor(j),B=anchor(j+1);
    const shoot=t=>A.clone().lerp(B,t).addScaledVector(Y,.023*sin(4*tau*t)-.026*sin(t*PI)).addScaledVector(Z,.022*a*cos(4*tau*t)*Math.min(1,t*10,(1-t)*10));
    tube(shoots,shoot,.006,0x619a34,35,5,.62);
    for(let k=0;k<4;k++) trifoliate(shoot((.56+k)/4),a*((k%2?.66:2.18)+.28*random()),(j?.65:.84),k===1?3:1);
    if(j===0) bloom(shoot(.57),1.28,1.19);
  }
  for(const m of [wood,cord,shoots,greens,crop,flowers])m.finish();
  return root;
}
