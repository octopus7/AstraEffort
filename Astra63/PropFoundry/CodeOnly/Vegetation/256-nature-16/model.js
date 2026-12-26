import * as THREE from 'three';

export const view = [.32,.30,1];

const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const up = V(0,1,0);
const {sin,cos,PI} = Math, tau = 2*PI;
const polar = (a,r=1,h=0) => V(r*cos(a),h,r*sin(a));
const color = hex => new THREE.Color(hex);
const tint = (c,k) => c.clone().multiplyScalar(k);
const mix = (a,b,t) => a.clone().lerp(b,t);
function frame(n) {
  const u = V().crossVectors(Math.abs(n.y)>.9 ? V(0,0,1) : up,n).normalize();
  const v = V().crossVectors(n,u);
  return a => u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
}

// Index each surface independently, so hard edges and the folds in the foliage stay crisp.
class Surface {
  constructor(name,roughness=.8,metalness=0) {
    this.name=name;
    this.p=[]; this.c=[]; this.f=[];
    this.roughness=roughness; this.metalness=metalness;
  }
  point(p,c) {
    this.p.push(p.x*.001,p.y*.001,p.z*.001); this.c.push(c.r,c.g,c.b);
    return this.p.length/3-1;
  }
  quad(a,b,c,d) { this.f.push(a,b,d, b,c,d); }
  join(A,B,wrap=true) {
    for(let j=0;j<A.length-(wrap?0:1);j++) {
      const k=(j+1)%A.length;
      this.quad(A[j],A[k],B[k],B[j]);
    }
  }
  cap(row,p,c,flip=false) {
    const tip=this.point(p,c);
    for(let j=0;j<row.length;j++) {
      const a=row[j], b=row[(j+1)%row.length];
      this.f.push(tip,flip?b:a,flip?a:b);
    }
    return tip;
  }
  solid(p,x,y,z,c,segments=7,rings=3) {
    let row;
    for(let i=1;i<rings;i++) {
      const a=PI*i/rings, r=sin(a);
      const next=Array.from({length:segments},(_,j)=>{
        const b=j*tau/segments;
        return this.point(p.clone().add(V(r*x*cos(b),y*cos(a),r*z*sin(b))),tint(c,1+.18*cos(a)));
      });
      if(row) this.join(row,next);
      else this.cap(next,p.clone().addScaledVector(up,y),tint(c,1.18),true);
      row=next;
    }
    this.cap(row,p.clone().addScaledVector(up,-y),tint(c,.65));
  }
  stem(path,radii,c,steps=5) {
    const axis=path.at(-1).clone().sub(path[0]).normalize(), ring=frame(axis);
    let row;
    for(let i=0;i<path.length;i++) {
      const next=Array.from({length:steps},(_,j)=>this.point(path[i].clone().addScaledVector(ring(tau*j/steps),radii[i]),tint(c,.68+.32*i/(path.length-1))));
      if(row) this.join(row,next);
      row=next;
    }
  }
  finish(root) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setIndex(this.f); g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:this.name,roughness:this.roughness,
      metalness:this.metalness,vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,m); mesh.name=this.name;
    root.add(mesh);
  }
}


// Dimensions below in millimetres, converted to metres by Surface.point.
export function createProp() {
  const root = new THREE.Group();
  root.name='Windowsill pelargonium in a slip-glazed flowerpot';
  let seed=83041;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const between=(a,b)=>a+(b-a)*rand();
  const leaf=new Surface('Scalloped zonal leaves',.63);
  const stalk=new Surface('Fleshy green stalks',.73);
  const bloom=new Surface('Scarlet pelargonium petals',.74);
  const throat=new Surface('Saffron anthers and blush filaments',.8);
  const bisque=new Surface('Unglazed terracotta and potting soil',.97);
  const jar=new Surface('Bottle green slip with ochre and ivory banding',.3);
  const cream=0xffdf99, mustard=0xcf812b, teal=0x226257, blue=0x154945;

  // Lathed saucer, fluted body and rolled rim. Colour changes follow the throwing rings.
  function throwClay(mesh,profile,n=64) {
    let prev;
    for(const [radius,y,hex,flute=0] of profile) {
      const row=Array.from({length:n},(_,j)=>{
        const a=tau*j/n;
        const r=radius+flute*cos(a*16);
        return mesh.point(polar(a,r,y),tint(color(hex),.984+.042*sin(3*a+.02*y)+.042*rand()));
      });
      if(prev) mesh.join(row,prev);
      else mesh.cap(row,V(0,y,0),color(hex));
      prev=row;
    }
    const [,y,hex]=profile.at(-1);
    mesh.cap(prev,V(0,y,0),color(hex),true);
  }
  throwClay(bisque,[[77,0,0xa54727],[80,1,0xc27247],[81,4,0x96543a]]);
  throwClay(jar,[
    [80,3,blue],[85,4,teal],[91,7,teal],[98,16,0x387c6b],[100,18,mustard],
    [100,20,cream],[99,22,cream],[96,23,cream],[94,22,teal],[92,18,teal],[86,11,blue],[74,9,blue]
  ]);
  throwClay(jar,[
    [63,8,blue],[66,10,blue],[67,15,teal],[67,17,mustard],[65,19,mustard],[65,22,blue],
    [68,28,0x2f695e,1],[69,36,0x337467,1.8],[87,114,0x317869,2.4],[90,123,teal,1.5],
    [91,127,blue],[93,129,0x164843],[96,131,mustard],[96.5,133,cream],
    [95,136,cream],[94,137,blue],[96,140,teal],[99,141,teal],[101,144,0x2b7769],
    [101,147,cream],[101,148.5,cream],[101,149.5,0x1d534e],[101,163,0x286254],
    [102,164,cream],[103,166,cream],[103,169,0xe9b960],[102,171,mustard],
    [99,172,cream],[93,172,cream],[91,170,mustard],[90,165,blue],[89,146,blue]
  ],80);
  // The lozenges of cream slip are slightly proud of the body.
  for(let j=0;j<30;j++) {
    const a=tau*j/30+.05;
    const rim=[[0,161.2],[.079,156],[0,150.5],[-.079,156]].map(([s,y])=>jar.point(polar(a+s,101.25,y),color(j%3?cream:mustard)));
    jar.cap(rim,polar(a,101.9,156),color(cream));
  }
  throwClay(bisque,[[89,148,0x4c2c20],[89,155,0x462d1f],[82,159,0x5c3526],[58,161,0x724931],[29,164,0x5c3526]],42);
  for(let i=0;i<60;i++) {
    const r=between(25,88),d=between(1.5,5);
    bisque.solid(polar(rand()*tau,r,166-.1*r),d,d*.6,d*.74,color(rand()<.77?0x462a21:0xac7851),5,2);
  }

  // Veins radiate from a shallow funnel. The russet zone undulates with each lobe.
  function zonalLeaf(base,a,reach,rise,size,tilt,hue) {
    const p=base.clone().add(polar(a,reach,rise));
    const bend=mix(base,p,.52).addScaledVector(up,between(5,18));
    stalk.stem([base,bend,p],[2.2,1.85,1.4],color(0x67983c),5);
    const across=polar(a+PI/2), forward=polar(a,cos(tilt),-sin(tilt));
    const n=polar(a,sin(tilt),cos(tilt));
    const twist=between(-.25,.25);
    const green=mix(color(0x216340),color(0x78af3b),hue);
    const band=mix(green,color(0x53261f),between(.38,.59));
    let prev;
    for(const [t,c] of [[.37,tint(green,.88)],[.57,band],[.69,band],[.79,green],[1,tint(green,1.2)]]) {
      const next=[];
      for(let i=0;i<=42;i++) {
        const f=i/42, ang=(f-.5)*5.66;
        const scallop=Math.abs(sin(f*7*PI))**.64;
        const r=size*t*(.41+.59*cos(ang*.5))*(.86+.18*scallop+.035*cos(ang*3.15));
        const x=r*cos(ang), z=r*sin(ang)*1.24;
        const height=r*(.47-.59*t+.105*scallop+.09*cos(4*ang))+twist*z;
        const v=p.clone().addScaledVector(forward,x).addScaledVector(across,z).addScaledVector(n,height);
        next.push(leaf.point(v,tint(c,i%6===3?1.31:i%6===0?.78:1)));
      }
      if(prev) leaf.join(prev,next,false);
      else {
        const center=leaf.point(p,tint(green,.73));
        for(let j=0;j<next.length-1;j++) leaf.f.push(center,next[j+1],next[j]);
      }
      prev=next;
    }
  }

  // A mature crown with four flowering breaks and a younger bud truss.
  const bark=color(0x846338), green=color(0x67963c);
  const heel=V(2,192,-1), knuckle=V(-12,244,-4), tip=V(1,312,-21);
  stalk.stem([V(-8,154,4),heel,knuckle,tip],[11,10,7.5,5],bark,8);
  const heads=[
    [knuckle,V(-67,270,7),V(-112,342,18),V(-.61,.83,.37),1.07],
    [heel,V(51,241,-1),V(110,363,-24),V(.43,.85,.23),1.02],
    [tip,V(-28,361,-36),V(-20,435,-49),V(-.19,1,.29),1.16],
    [knuckle,V(16,276,59),V(34,322,109),V(.21,.62,.92),.92],
    [tip,V(-6,336,11),V(27,392,57),V(.29,.86,.47),.65]
  ];
  for(let i=0;i<10;i++) {
    const a=i*tau/10+.14;
    zonalLeaf(heel,a,between(82,123),between(17,55),between(54,74),between(.38,.79),between(.07,.42));
  }
  for(let i=0;i<8;i++) {
    const a=i*tau/8+.38;
    zonalLeaf(knuckle,a,between(76,103),between(16,36),between(54,68),between(.23,.78),between(.24,.65));
  }
  for(let i=0;i<5;i++) {
    const a=i*tau/5;
    zonalLeaf(tip,a,between(37,71),between(-6,21),between(43,52),between(.13,.68),between(.26,.91));
  }

  function floret(p,n,r,red,pink) {
    const plane=frame(n), spin=rand()*tau;
    for(let j=0;j<5;j++) {
      const a=spin+j*tau/5;
      const ray=plane(a), side=plane(a+PI/2);
      const length=r*between(.92,1.06)*(j<2?1.06:.98);
      const heart=j<2?color(0x7e1034):color(0xf38462);
      const slope=between(.12,.35);
      let row;
      for(const [t,w] of [[.02,.045],[.4,.36],[.77,.54],[1,.375]]) {
        const next=[-1,-.34,.34,1].map(u=>{
          const s=t-.116*Math.abs(u)**2*w*2;
          const v=p.clone().addScaledVector(ray,length*s)
            .addScaledVector(side,r*u*w).addScaledVector(n,r*(s*s*s*s*.17+slope*t+.12*w*u*u+.15*u*t));
          const c=t<.15?heart:t===1?pink:mix(red,pink,t*.28);
          return bloom.point(v,tint(c,.97+.08*u+.05*cos(a)));
        });
        if(row) bloom.join(row,next,false);
        row=next;
      }
    }
    stalk.solid(p.clone().addScaledVector(n,-2),3.5,3.4,3.5,green,5,2);
    throat.solid(p.clone().addScaledVector(n,2.2),2.8,2.45,2.8,color(0xffcea3),6,2);
    throat.solid(p.clone().addScaledVector(n,4.3),1.75,1.65,1.75,color(0xf9a525),5,2);
  }

  for(let i=0;i<heads.length;i++) {
    const [base,fork,center,axis,size]=heads[i];
    const n=axis.normalize(), ring=frame(n);
    stalk.stem([base,fork,center],[5,3.7,2.6],green,7);
    stalk.solid(fork,5.3,6,5.3,tint(green,.87),7,3);
    stalk.solid(center,6,5,6,tint(green,.78),7,3);
    const baseAngle=Math.atan2(center.z,center.x);
    zonalLeaf(fork,baseAngle-(i===2?.03:.69),between(33,64),between(9,27),between(38,52),.39,between(.36,.79));
    const rose=color([0xdb142c,0xea261e,0xe91c26,0xde1131,0xc21729][i]);
    const hue=mix(rose,color(0xff9378),.41);
    for(let j=0;j<15;j++) {
      const phase=i+j*2.39996;
      const cone=Math.sqrt((j+.1)/15)*1.72;
      const axis=n.clone().multiplyScalar(cos(cone)).addScaledVector(ring(phase),sin(cone));
      const p=center.clone().addScaledVector(axis,between(33,41)*size).addScaledVector(n,12*size);
      const bend=mix(center,p,.43).addScaledVector(n,4);
      stalk.stem([center,bend,p],[1.5,1.15,.95],mix(green,rose,.2),4);
      if((i!==4 && j<13) || (i===4 && j===1)) {
        floret(p,axis,between(19.3,23.5)*size,tint(rose,between(.8,1.04)),hue);
      } else {
        const r=between(4.5,7);
        const q=p.clone().addScaledVector(axis,6);
        stalk.solid(p,r,r,r,green,6,3);
        bloom.solid(q,r,r*1.33,r,tint(rose,between(.7,1)),7,4);
      }
    }
  }
  for(const s of [bisque,jar,stalk,leaf,bloom,throat]) s.finish(root);
  return root;
}
