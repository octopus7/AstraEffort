import * as THREE from 'three';

// 오아시스 야자 묘목 • young date palm, local origin at the root collar.
export const view = [.8,.48,1];

export function createProp() {
  const palm=new THREE.Group();
  palm.name='오아시스 야자 묘목';
  const {sin,cos,PI}=Math;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=hex=>new THREE.Color(hex);
  const up=V(0,1,0);
  const radial=a=>V(sin(a),0,cos(a));
  let seed=71931;
  function rand() {seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296;}
  function batch(name,twoSides=false) {
    const pos=[],colors=[],uv=[],faces=[];
    function add(p,c,u,t) {
      pos.push(...p); colors.push(c.r,c.g,c.b); uv.push(u,t);
      return pos.length/3-1;
    }
    function quad(a,b,c,d) { faces.push(a,b,c,a,c,d); }
    function draw() {
      const g=new THREE.BufferGeometry();
      for(const [k,a,n] of [['position',pos,3],['color',colors,3],['uv',uv,2]])
        g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
      g.setIndex(faces); g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,
        side:twoSides?THREE.DoubleSide:THREE.FrontSide,roughness:twoSides?.665:.83});
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=name;
      palm.add(mesh);
    }
    return {add,quad,draw,faces};
  }
  const leaf=batch('Palm • waxy folded leaflets',true);
  const bark=batch('Palm • fibrous leaf bases');
  const stem=batch('Palm • tapering ribs');

  const axis=y=>V(.086*y*y+.013*sin(y*9),y,-.125*y*y);
  function tube(group,fn,n,sides,base,tip,radius) {
    let prev=-1;
    const start=group.add(fn(0),base,.5,0);
    let side=V(1,0,0);
    for(let j=0;j<=n;j++) {
      const t=j/n,p=fn(t);
      const tangent=fn(Math.min(1,t+.001)).sub(fn(Math.max(0,t-.001))).normalize();
      side.addScaledVector(tangent,-side.dot(tangent)).normalize();
      const normal=tangent.clone().cross(side).normalize();
      const r=radius(t);
      for(let i=0;i<sides;i++) {
        const a=i*2*PI/sides;
        const q=p.clone().addScaledVector(side,r*cos(a)).addScaledVector(normal,r*sin(a));
        const col=base.clone().lerp(tip,t).multiplyScalar(.88+.1*sin(a+2*t)+.09*rand());
        const k=group.add(q,col,i/sides,t);
        const next=(i+1)%sides;
        if(j) group.quad(prev+i,prev+next,k-i+next,k);
        else group.faces.push(start,k-i+next,k);
        if(i===sides-1) prev=k+1-sides;
      }
    }
    const end=group.add(fn(1),tip,.5,1);
    for(let j=0;j<sides;j++)group.faces.push(end,prev+j,prev+(j+1)%sides);
  }
  tube(bark,t=>axis(t*.53),7,10,C(0x673722),C(0xa66528),t=>.142-.069*t+.012*sin(t*4));
  // Overlapping old leaf sockets. The flat, newly exposed cuts catch the sun.
  for(let layer=0;layer<5;layer++) {
    const count=layer<3?8:7;
    for(let i=0;i<count;i++) {
      const a=(i+.49*layer)*2*PI/count+.095*rand();
      const f=radial(a), l=radial(a+PI/2);
      const w=.083-.006*layer, h=.117+.025*rand(), r=.157-.011*layer;
      const y=layer*.077+.019*rand();
      const base=C(layer<2?0x703b22:0x925126).multiplyScalar(.8+.28*rand());
      const edge=C(layer<2?0xc2833f:0xe8a850).multiplyScalar(.8+.24*rand());
      const point=(u,v,k)=>axis(y+v*h).addScaledVector(f,r*k).addScaledVector(l,w*u);
      const rows=[[.03,0,.79],[.81,.39,1.05],[.94,.738,1.12],[.64,1,1.17],[.56,1.02,.99],[.45,.94,.63]];
      for(let j=0;j<rows.length;j++) {
        const [span,t,d]=rows[j];
        for(let k=0;k<5;k++) {
          const u=[-.79,-1,0,1,.79][k], lit=[.47,.91,1.14,.8,.57][k];
          const color=base.clone().lerp(edge,[0,.12,.38,.66,1,.35][j]).multiplyScalar(lit);
          const v=t-(j&&k!==2?.063:0);
          const idx=bark.add(point(u*span,v,d-[.39,.091,0,.091,.39][k]),color,k*.25,j/5);
          if(j&&k)bark.quad(idx-6,idx-5,idx,idx-1);
        }
      }
    }
  }

  // Starting height, azimuth, reach, elevation at tip, bow, blade width, divisions, age.
  const fronds=[
    [.305, 2.72,.776,-.20,.275,.139,6,0],
    [.328,-.98,.715,-.212,.236,.131,6,0],
    [.375, .07,.842,-.091,.35,.192,7,1],
    [.389,1.366,.81,-.154,.369,.179,7,1],
    [.402,1.85,1.024,.032,.38,.204,7,1],
    [.425,3.53,.984,.165,.372,.207,7,1],
    [.432,-1.53,1.038,.237,.375,.219,7,2],
    [.445,1.001,.872,.402,.329,.196,7,2],
    [.455,-.55,.91,.599,.347,.205,7,2],
    [.467,2.40,.807,.706,.307,.193,7,2],
    [.472,-2.21,.628,.893,.288,.158,6,3],
    [.484, 1.03,.488,1.086,.243,.161,6,3],
    [.49,-.08,.254,1.205,.085,.082,5,4]
  ];
  const colors=[
    [0x603a23,0x9b6425,0xe9af3b],
    [0x063427,0x14624c,0x86bd33],
    [0x0b4630,0x1c863c,0xadc82d],
    [0x155632,0x59a32b,0xd8df46],
    [0x305c1c,0x8cbe22,0xf9df49]
  ];
  for(const [y,angle,len,rise,bow,width,n,age] of fronds) {
    const [dark,mid,light]=colors[age].map(C);
    const variation=.91+rand()*.143;
    mid.multiplyScalar(variation);
    const f=radial(angle),right=radial(angle+PI/2);
    const origin=axis(y), twist=(rand()-.5)*.78, sway=(rand()-.5)*len*.296;
    function rib(t) {
      return origin.clone().addScaledVector(f,len*t*(.63+.37*t))
        .addScaledVector(up,rise*t+4*bow*t*(1-t))
        .addScaledVector(right,sway*t*t);
    }
    const yellow=age===0?0xfbba4f:age<3?0xaabd35:0xe3df55;
    tube(stem,rib,12,6,C(0x9d6923),C(yellow),t=>.002+.025*(1-t)**1.62);
    // Each leaflet has an arched ridge and two sloping sides. Successive tips
    // sweep further forward as the width falls off towards the spear.
    for(const sign of [-1,1]) {
      const offset=(sign===1?.019:0);
      const step=.77/n;
      for(let i=0;i<n;i++) {
        const a=.136+offset+i*step, b=a+step*1.05;
        const w=width*(.87+.19*rand())*Math.pow(sin(PI*(a+.023)),.67);
        const k=(a+b)/2;
        const sweep=(.084+.15*k+.019*rand())*(age===4?.62:1);
        const tip=Math.min(.997,k+sweep);
        const curl=(.26+.38*rand())*w;
        const stain=.79+.216*rand();
        const dry=age<2&&rand()<.277;
        const lengths=[0,.41,.77,1], spans=[1,1.07,.57,.042];
        for(let j=0;j<4;j++){
          const t=lengths[j];
          for(let u=-1;u<=1;u++) {
            const guide=Math.min(1,k+(tip-k)*t*t+u*step*spans[j]*.51);
            const ridge=(u?0:.094)*sin(PI*t);
            const q=rib(guide).addScaledVector(right,w*sign*t)
              .addScaledVector(up,w*(.14*sin(PI*t)+twist*sign*t+ridge)-curl*t*t);
            const col=dark.clone().lerp(mid,Math.min(1,.01+guide*.86+t*.81))
              .lerp(light, .007+guide*guide*.207+t*t*.437).multiplyScalar(stain*(u===0?1.19:u===-1?.992:.784));
            if(dry&&j===3) col.lerp(C(0xefba4a),.67);
            const ix=leaf.add(q,col,t,guide);
            if(j&&u>-1) {
              if(sign===1)leaf.quad(ix-4,ix-3,ix,ix-1);
              else leaf.quad(ix-4,ix-1,ix,ix-3);
            }
          }
        }
      }
    }
    for(let i=0;i<5;i++) {
      const t=.818+i*.0455,w=width*[.026,.214,.247,.165,.008][i];
      for(let j=-1;j<=1;j++) {
        const q=rib(t).addScaledVector(right,w*j).addScaledVector(up,(j===0?.012:-w*.389));
        const ix=leaf.add(q,mid.clone().lerp(light,.24+i*.14).multiplyScalar(j===0?1.22:.902),.5+j*.5,t);
        if(i&&j>-1)leaf.quad(ix-4,ix-1,ix,ix-3);
      }
    }
  }
  bark.draw(); stem.draw(); leaf.draw();
  return palm;
}
