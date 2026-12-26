import * as THREE from 'three';

// 자작나무. Early autumn silver birch, with the root collar at (0,0,0).
export const view = [.34,.16,1];

export function createProp() {
  const tree=new THREE.Group();
  tree.name='자작나무';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const {sin,cos,PI,pow,max,min}=Math, tau=2*PI;
  let state=83485934;
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*rnd();
  const mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),max(0,min(t,1)));
  const scale=(c,f)=>new THREE.Color(c).multiplyScalar(f);
  const bin=(name,roughness,leaves=false)=>({
    mat:new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,
      side:leaves?THREE.DoubleSide:THREE.FrontSide,flatShading:leaves}),
    p:[], colors:[],uv:[],indices:[]
  });
  const bark=bin('Silver birch • chalk and charcoal bark',.88);
  const scars=bin('Paper bark • curled lips and lenticels',.89,true);
  const twigs=bin('Birch • coppery young branches',.8);
  const mass=bin('Turning canopy • lime and old gold',.86);
  const leaves=bin('Birch • folded saffron leaves',.77,true);
  function point(b,p,c,u=0,v=0) {
    c=new THREE.Color(c);
    b.p.push(p.x,p.y,p.z);
    b.colors.push(c.r,c.g,c.b);
    b.uv.push(u,v);
    return b.p.length/3-1;
  }
  function quad(b,a,b1,c,d) { b.indices.push(a,b1,c,a,c,d); }
  const axis=V(0,1,0), forward=V(0,0,1);

  function limb(knots,steps,n,paper=true,base=false) {
    const curve=new THREE.CatmullRomCurve3(knots.map(k=>V(...k)));
    const b=paper?bark:twigs, stations=[];
    let T=forward.clone();
    for(let i=0;i<=steps;i++) {
      const t=i/steps, P=curve.getPoint(t), D=curve.getTangent(t);
      const k=t*(knots.length-1), l=min(knots.length-2,Math.floor(k));
      const r=THREE.MathUtils.lerp(knots[l][3],knots[l+1][3],k-l);
      T=T.clone().addScaledVector(D,-T.dot(D)).normalize();
      const B=T.clone().cross(D).normalize();
      const ring=[];
      for(let j=0;j<n;j++) {
        const a=tau*j/n;
        const ridge=(.047+.128*(base?Math.exp(-P.y*4):0))*sin(5*a+t*4)+.025*sin(3*a-t*9);
        const out=T.clone().multiplyScalar(cos(a)).addScaledVector(B,sin(a));
        const p=P.clone().addScaledVector(out,r*(1+ridge));
        p.y=max(0,p.y);
        const chalk=mix(0x898681,0xf1f1e7,.68+.19*cos(a+.4)+.17*sin(3*a-4*t)+.064*sin(t*28));
        const ash=mix(0x40332c,0x736357,.45+.3*sin(3*a+5*t));
        const bleach=min(1,max(0,(P.y-.07+.32*sin(a*5+1.9))/.87))*min(1,r/.046);
        const tint=paper?ash.clone().lerp(chalk,bleach):mix(0x4f443b,0x302b23,1-t);
        const idx=point(b,p,tint,t,j/n);
        ring.push({p,out,idx});
      }
      if(i) {
        const prev=stations[i-1];
        for(let j=0;j<n;j++) {
          const q=(j+1)%n;
          quad(b,prev[j].idx,ring[j].idx,ring[q].idx,prev[q].idx);
        }
      }
      stations.push(ring);
    }
    for(const z of [0,steps]) {
      const index=point(b,curve.getPoint(z/steps),0x574334);
      for(let j=0;j<n;j++) {
        const a=stations[z][j].idx,c=stations[z][(j+1)%n].idx;
        if(z) b.indices.push(index,c,a);
        else b.indices.push(index,a,c);
      }
    }
    // A mark is draped over the actual tapered polygonal trunk. Small
    // creamy edges underneath a dark slash suggest peeling bark.
    function surface(t,a) {
      const k=max(0,min(.99999,t))*steps, i=Math.floor(k);
      const h=((a/tau%1)+1)%1*n, j=Math.floor(h),q=(j+1)%n;
      const onRing=row=>{
        const A=stations[row][j],B=stations[row][q];
        return A.p.clone().lerp(B.p,h-j).addScaledVector(A.out,.0024);
      };
      return onRing(i).lerp(onRing(i+1),k-i);
    }
    function patch(t,a,w,h,shade,ragged) {
      const count=ragged?7:4, shear=between(-.4,.4)*h;
      let pu,pd;
      for(let i=0;i<=count;i++) {
        const u=i/count,x=a+w*(u-.5);
        const f=pow(max(.025,sin(PI*u)),ragged?.54:.36);
        const d=t+shear*(u-.5);
        const hi=point(scars,surface(d+h*f*(ragged?between(.12,1.35):.45),x),shade,u,1);
        const lo=point(scars,surface(d-h*f*(ragged?between(.17,.63):.42),x),scale(shade,.76),u,0);
        if(i) quad(scars,pu,hi,lo,pd);
        pu=hi;pd=lo;
      }
    }
    if(paper) {
      const count=base?112:12;
      for(let i=0;i<count;i++) {
        const t=between(.06,.87),a=between(0,tau);
        const ragged=(i%6===0), width=ragged?between(1,2.08):between(.28,1.52);
        const h=(ragged?between(.008,.019):between(.0013,.004))*(base?1:1.39);
        const tint=mix(0x2a2729,0x775c49,ragged?.21:rnd());
        patch(t,a,width,h,tint,ragged);
        if(ragged) patch(t-h*.59,a+.1,width*.71,h*.15,0xffefd7,false);
      }
    }
    return t=>curve.getPoint(t);
  }
  const trunk=limb([[0,0,0,.276],[-.021,.247,.025,.202],[-.051,.83,.04,.172],
    [.005,1.56,.016,.15],[.115,2.35,-.04,.133],[.131,2.93,-.08,.119],
    [.034,3.62,-.067,.102],[-.113,4.41,.04,.081],[-.134,5.21,.056,.059],
    [.01,5.88,.027,.045],[.208,6.48,-.084,.028],[.18,7.05,-.16,.006]],35,12,true,true);
  for(let i=0;i<7;i++) {
    const a=tau*i/7+between(-.2,.2), len=between(.37,.7);
    const root=(r,y,w,s=0)=>[cos(a+s)*r,y,sin(a+s)*r,w];
    limb([root(.09,.18,.107),root(.189,.115,.111),root(len*.72,.043,.061,.11),
      root(len,.012,.009,.17)],4,6,false);
  }

  // Branching leaders tipped with drooping sprays. Positive Z faces the viewer.
  const crowns=[];
  function plume(p,r,h,d,hue) { crowns.push({p,r:r*.93,h:h*.66,d:d*.9,hue}); }
  const leaders=[
    [.342,-1.91,3.65,.41,.69],[.395,1.97,4.21,-.29,.67],
    [.451,.29,4.48,1.6,.52],[.49,-.97,4.64,-1.52,.68],
    [.534,1.62,5.12,.87,.72],[.561,-1.56,5.37,.53,.69],
    [.602,.85,5.77,-1.32,.72],[.648,-.39,6.09,1.16,.68],
    [.7,-1.1,6.34,-.56,.59],[.744,1.1,6.4,.24,.58],
    [.803,-.46,6.91,.53,.49]
  ];
  for(let k=0;k<leaders.length;k++) {
    const [t,x,y,z,r]=leaders[k], start=trunk(t), goal=V(x,y,z);
    const out=V(x,0,z).normalize(),L=out.clone().cross(axis);
    const bend=between(-.3,.3);
    const radii=.081-.0038*k;
    const curve=limb([0,.24,.6,.82,1].map((u,i)=>{
      const p=start.clone().lerp(goal,u);
      p.addScaledVector(L,bend*sin(u*PI)).addScaledVector(out,-.154*sin(PI*u));
      p.y+=.19*sin(PI*u)+.06*sin(2*PI*u);
      return [p.x,p.y,p.z,radii*[1,.83,.53,.31,.08][i]];
    }),9,7,true);
    const hue=between(.13,.86);
    plume(goal,r,r*between(.8,1),r*.9,hue);
    for(let j=0;j<2;j++) {
      const p=curve(.42+j*.29), dir=j?1:-1;
      const q=p.clone().addScaledVector(out,.31).addScaledVector(L,dir*r*between(.8,1.39));
      q.y+=j===0?between(.47,.84):between(.04,.32);
      const m=p.clone().lerp(q,.49).addScaledVector(axis,.126);
      limb([[...p.toArray(),radii*.49],[...m.toArray(),radii*.23],[...q.toArray(),.003]],5,5,false);
      plume(q,r*(j?.69:.83),r*(j?.66:.93),r*.81,hue*.63+rnd()*.32);
    }
  }
  plume(trunk(.965),.59,.745,.55,.92);
  plume(trunk(.841),.83,.84,.76,.89);
  plume(trunk(.71),.8,.73,.91,.44);

  function leaf(p,dir,w,length,c,normal) {
    const side=dir.clone().cross(normal).normalize();
    const mid=p.clone().addScaledVector(dir,.44*length);
    const tip=p.clone().addScaledVector(dir,length).addScaledVector(normal,w*.35);
    const a=point(leaves,p,scale(c,.73),.5,0);
    const b=point(leaves,mid.clone().addScaledVector(side,w),scale(c,.96),0,.43);
    const d=point(leaves,mid.clone().addScaledVector(side,-w),c,1,.43);
    const e=point(leaves,tip,scale(c,1.22),.5,1);
    const f=point(leaves,mid.clone().addScaledVector(normal,w*.27),scale(c,1.11),.5,.43);
    leaves.indices.push(a,b,f,b,e,f,e,d,f,d,a,f);
  }
  for(const {p,r,h,d,hue} of crowns) {
    const phase=rnd()*tau;
    const warm=min(1,hue*.86+(p.y-5)*.22);
    const dark=mix(0x2c5325,0x883f0d,warm);
    const middle=mix(0x779626,0xdc8417,warm);
    const bright=mix(0xb0c740,0xffbe29,warm);
    function tone(y) {
      const c=y<.13?mix(dark,middle,(y+1)/1.13):mix(middle,bright,(y-.13)/.87);
      return scale(c,min(.93,.71+(p.y-3)*.064));
    }
    const pos=(a,y,f=1)=>{
      const l=Math.sqrt(max(0,1-y*y))*(1+.196*sin(4*a+phase+y*1.8)+.16*sin(7*a-2*y)+.175*cos(3*a-phase));
      return p.clone().add(V(r*l*cos(a),h*(y-.31*l+.132*cos(5*a+phase)*l+.34*sin(phase)*cos(a)*l),d*l*sin(a)).multiplyScalar(f));
    };
    const n=9, rings=[];
    for(const y of [-.996,-.63,-.18,.34,.75,.996]) {
      const row=[];
      for(let j=0;j<n;j++) {
        const a=tau*j/n+phase+y*.26, yy=y+between(-.103,.103)*(1-y*y);
        const index=point(mass,pos(a,yy,between(.84,1.06)),scale(tone(yy),between(.67,1.14)),j/n,(yy+1)*.5);
        row.push(index);
      }
      if(rings.length) {
        const last=rings[rings.length-1];
        for(let j=0;j<n;j++) {
          const k=(j+1)%n;
          quad(mass,last[j],row[j],row[k],last[k]);
        }
      }
      rings.push(row);
    }
    for(let j=1;j<n-1;j++) mass.indices.push(rings[0][0],rings[0][j],rings[0][j+1],
      rings[5][0],rings[5][j+1],rings[5][j]);
    // Short grouped sprays carry the irregular silhouette to the very tip.
    for(let i=0;i<16;i++) {
      const a=i*2.4+phase,y=between(-.69,.96);
      const N=V(cos(a),y*.51,sin(a)).normalize(), T=N.clone().cross(axis).normalize();
      const anchor=pos(a,y,.72);
      const size=r*between(.47,.72);
      for(let k=-1;k<=1;k++) {
        const dir=N.clone().addScaledVector(T,k*.76).addScaledVector(axis,y*.72-.39+between(-.18,.22)).normalize();
        leaf(anchor,dir,size*between(.25,.41),size*between(.82,1.31),
          scale(tone(y+.19),between(.87,1.18)),N);
      }
    }
    for(let j=0;j<2;j++) {
      const a=j*2.2+phase, start=pos(a,-.37,.64),N=V(cos(a),0,sin(a));
      const mid=start.clone().addScaledVector(N,r*.4).addScaledVector(axis,-.24*r);
      const end=mid.clone().addScaledVector(N,.072).addScaledVector(axis,-between(.47,1.22)*r);
      const tip=limb([[...start.toArray(),.009],[...mid.toArray(),.006],[...end.toArray(),.001]],3,3,false);
      for(let k=0;k<7;k++) {
        const angle=a+(k%2?1.19:-1.19);
        const dir=V(cos(angle),between(-1.7,-.44),sin(angle)).normalize();
        leaf(tip(.29+.115*k),dir,between(.049,.089),between(.125,.248),scale(tone(.02),between(.84,1.17)),N);
      }
    }
  }
  for(const b of [bark,twigs,scars,mass,leaves]) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.indices);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.mat);
    mesh.name=b.mat.name;
    tree.add(mesh);
  }
  return tree;
}
