import * as THREE from 'three';

// 가시나무 울타리. A 2 m run of wild hedging along X. The three long
// canes have matching end sections at ±1 m. Roots sit on Y=0.
export const view = [.34, .29, 1];

export function createProp() {
  const root=new THREE.Group();
  root.name='가시나무 울타리';
  const pi=Math.PI, tau=2*pi, {sin,cos,pow,abs,min,max}=Math;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const vec=p=>V(...p);
  const plus=(p,d,f=1)=>p.clone().addScaledVector(d,f);
  const cross=(a,b)=>a.clone().cross(b).normalize();
  const color=n=>new THREE.Color(n);
  let state=34163;
  function rand(a=0,b=1) {
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return a+(b-a)*(state/4294967296);
  }
  const batches=[];
  function material(name,roughness,double=false) {
    const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,
      side:double?THREE.DoubleSide:THREE.FrontSide});
    const p=[],c=[],uv=[],ix=[];
    const b={
      vert(v,l,u,t) {
        p.push(v.x*.01,v.y*.01,v.z*.01); c.push(l.r,l.g,l.b); uv.push(u,t); return p.length/3-1;
      },
      tri(a,b,d){ix.push(a,b,d)},
      quad(a,b,c,d){ix.push(a,b,c,a,c,d)},
      finish() {
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.setIndex(ix);
        g.computeVertexNormals();
        const o=new THREE.Mesh(g,m);
        o.name=name;
        root.add(o);
      }
    };
    batches.push(b);return b;
  }
  const bark=material('Russet bark • old canes and year shoots',.86);
  const spine=material('Honey-colored recurved thorns',.72);
  const green=material('Bramble • pleated leaves',.79,true);
  const fruit=material('Autumn hips • scarlet skin',.42);
  const up=V(0,1,0);
  function connect(batch,row,prev,n) {
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      batch.quad(prev+i,prev+j,row+j,row+i);
    }
  }

  // Leaf blades are folded about the midrib, with a tooth on each side.
  function leaf(base,dir,face,size,hue) {
    const side=cross(dir,face), n=cross(side,dir);
    const spread=size*rand(.31,.425), curl=rand(.04,.19)*size;
    const skew=rand(-.11,.11);
    const lean=rand(-.15,.15);
    const tipColor=hue.clone().lerp(color(0xeaca53),.16);
    const foot=green.vert(base,hue.clone().multiplyScalar(.47),.5,0);
    let prev;
    const shape=[[.24,.77],[.51,1],[.57,.83],[.79,.6]];
    for(let j=0;j<shape.length;j++) {
      const [t,w]=shape[j];
      const p=plus(plus(base,dir,t*size),n,sin(t*pi)*curl);
      p.addScaledVector(side,skew*size*t*t);
      const line=[];
      for(const a of [-1,0,1]) {
        const q=plus(p,side,spread*w*a);
        q.addScaledVector(n,(lean*a-abs(a)*.22)*spread*w);
        if(a) q.addScaledVector(dir,((j===1?.04:-.04)+a*.03)*size);
        const col=hue.clone().lerp(tipColor,t*t).multiplyScalar((.62+.49*t)*(a===0?1.16:a===1?.96:.83));
        line.push(green.vert(q,col,.5+a*.5,t));
      }
      for(let i=0;i<2;i++) {
        if(!j)green.tri(foot,line[i+1],line[i]);
        else green.quad(prev[i],prev[i+1],line[i+1],line[i]);
      }
      prev=line;
    }
    const tip=plus(plus(plus(base,dir,size),side,skew*size),n,-curl*.62);
    const end=green.vert(tip,tipColor.multiplyScalar(1.32),.5,1);
    for(let i=0;i<2;i++)green.tri(prev[i],prev[i+1],end);
  }
  function leaves(p,direction,num=5,scale=1) {
    const out=direction.clone().normalize();
    const a=cross(out,abs(out.y)>.91?V(1,0,0):up),b=cross(out,a);
    const phase=rand(0,tau);
    const high=min(1,max(0,p.y/105));
    const hue=color(0x164d46).lerp(color(0x4e802c),high*.83+rand(-.05,.15));
    if(rand()<.17)hue.lerp(color(0xaa812a),.43);
    for(let j=0;j<num;j++) {
      const r=j===0?.2:rand(.83,1.45);
      const angle=phase+j*2.4;
      const d=plus(plus(out,a,r*cos(angle)),b,r*sin(angle)).normalize();
      d.y+=rand(-.52,.25);
      d.normalize();
      if(p.y<15) d.y=abs(d.y);
      if(abs(p.x)>87) d.x=-Math.sign(p.x)*abs(d.x)*.83;
      d.normalize();
      const face=V(rand(-.32,.32),rand(.69,1.32),p.z>0?rand(.3,1.12):-rand(.3,1.12));
      const c=hue.clone().multiplyScalar(rand(.76,1.32));
      leaf(plus(p,out,j*.32),d,face,scale*rand(9.1,14.82),c);
    }
  }

  function hips(p,sign) {
    const q=plus(p,V(0,-1,sign*.67),1.9);
    const radius=rand(1.6,2.14);
    const stalk=plus(q,V(0,-.4,sign*.45));
    const a=bark.vert(plus(p,V(.42,0,0)),color(0x6c5328),0,0);
    const b=bark.vert(plus(p,V(-.42,0,0)),color(0x886731),1,0);
    const c=bark.vert(plus(stalk,V(0,0,.52)),color(0x8b6225),1,1);
    const d=bark.vert(plus(stalk,V(0,0,-.52)),color(0x764a20),0,1);
    bark.tri(a,b,c);bark.tri(c,b,d);bark.tri(d,b,a);bark.tri(a,c,d);
    for(const [x,y,z] of [[-1.56,-.6,.46],[1.14,-1.1,1.6],[.08,-3.55,.44]]) {
      const center=plus(q,V(x,y,z*sign));
      const n=6,r=radius*rand(.91,1.07);
      const shade=color(0xba3421).lerp(color(0xf66725),rand(0,.55));
      let prev;
      for(const [t,w,l] of [[-1,.14,.39],[-.57,.85,.71],[.18,1,1.09],[.72,.68,1.31],[.94,.08,.92]]) {
        let row;
        for(let j=0;j<n;j++) {
          const a=tau*j/n;
          const v=plus(center,V(sin(a)*w,t,cos(a)*w),r);
          const c=t===-1?color(0x461e26):shade.clone().multiplyScalar(l);
          const id=fruit.vert(v,c,j/n,.5+t*.5);
          if(j===0)row=id;
        }
        if(prev!==undefined)connect(fruit,row,prev,n);
        prev=row;
      }
    }
  }
  function thorn(p,t,d,r,len,back) {
    const across=cross(d,t);
    const sectors=5;
    let prev;
    for(const [f,k,w,l] of [[.32,0,1,0x84432b],[.68,.03,.7,0xb86a3b],[.88,.21,.31,0xe19e59]]) {
      const center=plus(plus(p,d,(f-.32)*1.37*len+.49*r),t,back*k*len);
      let row;
      for(let j=0;j<sectors;j++) {
        const a=tau*j/sectors;
        const q=plus(plus(center,t,len*.275*w*cos(a)),across,len*.164*w*sin(a));
        const id=spine.vert(q,color(l).multiplyScalar(.86+.2*sin(a)),j/sectors,f);
        if(!j)row=id;
      }
      if(prev!==undefined)connect(spine,row,prev,sectors);
      prev=row;
    }
    const apex=plus(plus(p,d,len+.42*r),t,back*.61*len);
    const tip=spine.vert(apex,color(0xffe098),.5,1);
    for(let i=0;i<sectors;i++)spine.tri(prev+i,prev+(i+1)%sectors,tip);
  }

  function cane(pts,r0,r1,steps,sides,age,join=false) {
    const curve=new THREE.CatmullRomCurve3(pts.map(vec));
    const centers=curve.getSpacedPoints(steps);
    const frames=curve.computeFrenetFrames(steps,false);
    const phase=rand(0,tau);
    const base=color(0x75382b).lerp(color(0x4c3a2f),age);
    const tip=color(0xbb6637).lerp(color(0x976646),age);
    let prev,start;
    for(let j=0;j<=steps;j++) {
      const u=j/steps,p=centers[j];
      const sw=1+.083*cos(u*29+phase)+.058*sin(u*18);
      const f=frames.tangents[j];
      const normal=join?V(0,0,1).addScaledVector(f,-f.z).normalize():frames.normals[j];
      const bin=join?cross(f,normal):frames.binormals[j];
      let row;
      for(let i=0;i<sides;i++) {
        const a=i*tau/sides;
        const rad=join&&(j===0||j===steps)?r0:(r0+(r1-r0)*u)*sw*(1+.063*sin(a*3+j*.39));
        const v=normal.clone().multiplyScalar(cos(a)).addScaledVector(bin,sin(a));
        const q=plus(p,v,rad);
        if(p.y<.1) q.y=0;
        const w=join?.5-.45*cos(tau*u):u;
        const col=base.clone().lerp(tip,.29+.35*w+.18*v.y+.079*cos(13*w+phase));
        col.multiplyScalar((.82+.22*v.y+.24*sin(3*a+phase+1.7*w))*(.5+.51*min(1,p.y/38)));
        const idx=bark.vert(q,col,i/sides,u);
        if(!i)row=idx;
      }
      if(prev!==undefined)connect(bark,row,prev,sides);
      else start=row;
      prev=row;
    }
    const end=bark.vert(centers[steps],color(0xd4a176),.5,1);
    for(let i=0;i<sides;i++)bark.tri(prev+i,prev+(i+1)%sides,end);
    if(join||centers[0].y<.1) {
      const foot=bark.vert(centers[0],color(join?0xd4a176:0x4e3120),.5,0);
      for(let i=0;i<sides;i++)bark.tri(start+(i+1)%sides,start+i,foot);
    }
    return {
      p:t=>curve.getPointAt(t),
      t:t=>curve.getTangentAt(t),
      r:t=>r0*(1-t)+r1*t
    };
  }
  function prickles(branch,count,sz) {
    const orientation=rand()>.5?1:-1;
    for(let j=0;j<count;j++) {
      const u=(j+rand(.29,.83))/count, p=branch.p(u);
      const t=branch.t(u);
      const axis=cross(t,V(0,0,1)), side=cross(t,axis);
      const a=j*2.29+orientation*.64;
      const d=axis.multiplyScalar(cos(a)).addScaledVector(side,sin(a));
      if(p.y<12)d.y=abs(d.y);
      d.addScaledVector(t,-t.dot(d)).normalize();
      const len=sz*rand(.76,1.25);
      if(abs(p.x)+len*1.3<=99.7 && p.y>6)thorn(p,t,d,branch.r(u),len,orientation);
    }
  }
  const vines=[];
  // Curves weaving in front of and behind the upstanding stems.
  for(const pts of [
    [[-100,39,11],[-90,39,11],[-65,51,16],[-37,43,13],[0,32,15],[37,48,4],[68,33,6],[90,39,11],[100,39,11]],
    [[-100,61,-9],[-90,61,-9],[-62,47,-13],[-37,63,-15],[-2,72,-1],[32,57,-11],[66,69,-8],[90,61,-9],[100,61,-9]],
    [[-100,83,3],[-90,83,3],[-64,94,6],[-22,78,12],[20,83,12],[52,97,3],[81,84,0],[90,83,3],[100,83,3]]
  ]) {
    const stem=cane(pts,2.38,2.38,26,7,.49,true);
    vines.push(stem);
    prickles(stem,17,10.01);
  }
  const roots=[
    [[-81,0,9],[-82,14,8],[-74,33,8],[-78,54,3],[-70,74,4],[-44,94,3],[-38,108,-2]],
    [[-58,0,-11],[-54,14,-9],[-57,32,-14],[-42,58,-12],[-51,74,-14],[-70,92,-8],[-76,114,-4]],
    [[-29,0,7],[-34,18,13],[-29,43,17],[-9,61,12],[-1,79,10],[16,96,6],[21,117,6]],
    [[5,0,-8],[11,22,-10],[7,38,-9],[-13,55,-16],[-30,75,-9],[-30,91,-6],[-17,105,-11]],
    [[35,0,7],[32,15,8],[38,40,5],[25,62,10],[28,81,11],[46,103,3],[43,121,-1]],
    [[77,0,-6],[70,18,-11],[74,39,-12],[60,62,-10],[67,84,-9],[83,103,-5],[82,113,-4]],
    [[59,0,9],[54,17,13],[65,38,14],[80,56,9],[82,73,5],[70,97,3]]
  ];
  for(const pts of roots) {
    const stem=cane(pts,rand(3.69,4.6),.41,16,7,.92);
    prickles(stem,10,8.83);
    vines.push(stem);
    const e=stem.p(.95);
    leaves(e,stem.t(.94),5,1.07);
    const q=stem.p(.083);
    for(const sign of [-1,1]) {
      const foot=[q.x+rand(6,11)*sign,0,q.z+rand(-6,6)];
      cane([foot,[q.x+3*sign,3,q.z],q.toArray()],1.86,2.83,4,5,1);
    }
  }

  function spray(c,u,side,zSign,berry,span) {
    const p=c.p(u);
    const q=plus(p,V(side*.56,.32,zSign*.56),span);
    const r=plus(p,V(side*.74,1.02,zSign*.62),span);
    if(abs(r.x)>90)r.x=Math.sign(r.x)*89;
    if(abs(q.x)>94)q.x=Math.sign(q.x)*93;
    const sprig=cane([p.toArray(),q.toArray(),r.toArray()],1.46,.39,5,5,.1);
    prickles(sprig,2,6.08);
    leaves(sprig.p(.74),V(side*.57,.89,zSign*.48),5,1.05);
    if(berry) {
      const b=sprig.p(.56);
      hips(b,zSign);
      leaves(b,V(side*.07,.53,zSign),3,.73);
    }
  }
  for(let j=0;j<3;j++) {
    for(let i=0;i<6;i++) {
      const u=.074+i*.17+rand(-.029,.024);
      const s=i%2?1:-1;
      spray(vines[j],u,i===0?1:i===5?-1:s,j===1?-1:1,(j*6+i)%4===1,rand(11.8,18.4));
    }
  }
  for(let j=3;j<vines.length;j++) {
    const v=vines[j], side=j%2===0?-1:1;
    spray(v,.154,-side,1,j===4||j===7,18.03);
    spray(v,.49,side,-1,j%3===0,14.7);
    spray(v,.779,-side,side,j%2===1,12.5);
    leaves(v.p(.165),V(side,-.3,.97),4,1.11);
    leaves(v.p(.38),V(-side,.57,-.68),4,.87);
  }
  for(const [idx,u,sign,L] of [[0,.397,-1,10.7],[0,.564,1,10.9],[2,.477,1,15.45],
    [2,.568,-1,11.28],[2,.764,1,13.64],[2,.293,1,11.17],[0,.852,-1,10.05]]) {
    const v=vines[idx],t=v.t(u);
    const d=V(0,sign,.34);
    thorn(v.p(u),t,d.addScaledVector(t,-t.dot(d)).normalize(),v.r(u),L,sign);
  }
  const middle=vines[0].p(.475);
  const hanging=cane([middle.toArray(),[-11,29,19],[-6,19,22],[6,17,21]],2.14,.38,6,5,.3);
  leaves(hanging.p(.8),V(.57,-.34,.91),6,.89);
  leaves(hanging.p(.12),V(-.92,.39,.37),4,.94);
  const growth=cane([vines[2].p(.393).toArray(),[-23,85,17],[-14,94,17],[-9,101,14]],1.93,.52,7,5,.45);
  leaves(growth.p(.89),V(.16,1,.26),6,1.16);
  leaves(growth.p(.42),V(-.87,.37,.43),4,.93);
  for(const b of batches)b.finish();
  return root;
}
