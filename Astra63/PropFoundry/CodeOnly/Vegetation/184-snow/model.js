import * as THREE from 'three';

const {sin, cos, PI, abs, pow} = Math;
const TAU = PI * 2;
const V = (x=0, y=0, z=0) => new THREE.Vector3(x, y, z);
const X = V(1), Y = V(0,1), Z = V(0,0,1);
const plus = (p,d,t=1) => p.clone().addScaledVector(d,t);
const clamp = t => Math.max(0, Math.min(1, t));
const lerp = (a,b,t) => a+(b-a)*t;
const dir = (a,b) => b.clone().sub(a).normalize();
const tan = (p,t) => dir(p(clamp(t-.001)), p(clamp(t+.001)));

export const view = [.39,.36,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '서리 낀 풀';
  let state = 184731;
  const rand = (a=0,b=1) => lerp(a,b,(state = Math.imul(1664525,state)+1013904223 >>> 0)/4294967296);
  const memo = new Map(), batches = [];
  function C(c) {
    if (typeof c !== 'number') return c;
    if (!memo.has(c)) memo.set(c, new THREE.Color(c));
    return memo.get(c);
  }
  const tint = (c,a) => C(c).clone().multiplyScalar(a);
  const blend = (a,b,t) => C(a).clone().lerp(C(b),clamp(t));
  function ramp(colors,t) {
    const u = clamp(t)*(colors.length-1), k = Math.min(Math.floor(u), colors.length-2);
    return blend(colors[k],colors[k+1],u-k);
  }
  function batch(name,roughness,metalness=0,twoSided=false) {
    const mat = new THREE.MeshStandardMaterial({
      roughness,metalness,vertexColors:true,side:twoSided?THREE.DoubleSide:THREE.FrontSide
    });
    mat.name=name;
    const b={mat,p:[],color:[],uv:[],tri:[],seams:[]};
    batches.push(b);
    return b;
  }
  function vertex(b,p,c,u,v) {
    const col=C(c);
    b.p.push(p.x,p.y,p.z);
    b.color.push(col.r,col.g,col.b);
    b.uv.push(u,v);
    return b.p.length/3-1;
  }
  function grid(b,n,m,fn,flip=false,seam=false) {
    const base=b.p.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const [point,color]=fn(i/n,j/m,i,j);
      const k=vertex(b,point,color,i/n,j/m);
      if(seam && i===n)b.seams.push([k-n,k]);
      if(!i||!j)continue;
      if(!flip)b.tri.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k);
      else b.tri.push(k-n-2,k-1,k-n-1,k-1,k,k-n-1);
    }
    return base;
  }
  function sweep(b,path,radius,paint,n,m,ref=X) {
    let p,A=ref.clone(),B;
    return grid(b,n,m,(u,t,i,j)=>{
      if(i===0) {
        const axis=tan(path,t);
        A.addScaledVector(axis,-A.dot(axis));
        if(A.lengthSq()<.000001) A.copy(Y).cross(axis);
        A.normalize();
        B=axis.clone().cross(A);
        p=path(t);
      }
      const a=TAU*u, r=radius(t,a,j);
      const q=plus(p,A,(r[0]??r)*cos(a)).addScaledVector(B,(r[1]??r)*sin(a));
      return [q,paint(t,a,j)];
    },false,true);
  }

  // Compact clump of overwintering meadow grass. Plant with the root plane at Y=0.
  const grass=batch('Meadow grass | folded evergreen leaves',.71,0,true);
  const stalk=batch('Meadow grass | winter oat stalks',.62,0,true);
  const frost=batch('Hoarfrost | blue white rime',.32,.055,true);
  const iceColors=[0x428497,0x7bbbd4,0xd2f5ff];
  const radial=a=>V(cos(a),0,sin(a));
  const greens=[
    [0x343522,0x455f32,0x799749,0x9fbb70,0xc9d997],
    [0x1d3026,0x145444,0x287b60,0x49aa83,0x82d1a8],
    [0x222e24,0x124249,0x17747b,0x3f9d9e,0x84cdbf],
    [0x382d1a,0x71632f,0xb68c45,0xd7bb77,0xecd49c]
  ];
  // Rime crystals are asymmetric, with a broad base growing off the leaf edge.
  function crystal(p,axis,side,r,h) {
    const a=plus(p,axis,h*.45);
    const b=side.clone().cross(axis).normalize();
    const q=plus(p,axis,h);
    const start=vertex(frost,p,0x7bbecf,.5,0);
    for(let i=0;i<4;i++) {
      const d=i*PI*.5;
      vertex(frost,plus(a,side,r*cos(d)).addScaledVector(b,r*sin(d)),
        [0xe4fcff,0xa4e4f1,0xd0f7ff,0x85bbce][i],i/3,.45);
    }
    const top=vertex(frost,q,0xffffff,.5,1);
    for(let i=0;i<4;i++) {
      const x=start+1+i,y=start+1+(i+1)%4;
      frost.tri.push(start,x,y,top,y,x);
    }
  }

  function leaf(base,a,w,l,h,drop,kind) {
    const D=radial(a), S=radial(a+PI/2);
    const curl=rand(-.085,.085);
    const bend=rand(-1.35,1.35), start=rand(-.68,.68);
    const snowline=rand(.30,.81);
    const density=rand(.74,1.18);
    const sun=rand(.76,1.17);
    const sections=9;
    const section=(s,t)=>{
      const T=plus(base,D,l*(.31*t+.69*pow(t,2.18)))
        .addScaledVector(S,curl*sin(PI*t*.83))
        .addScaledVector(Y,h*(1.46*t-.46*t*t-drop*pow(t,3.4)));
      const b=start+t*bend;
      const width=w*(.014+(.60+.87*sin(PI*t))*(1-pow(t,1.7)));
      const axis=V(.72*D.x*(.31+1.50*t),1.46-.92*t-3.4*drop*t*t,.72*D.z*(.31+1.50*t)).normalize();
      const across=S.clone().applyAxisAngle(axis,b);
      const front=axis.clone().cross(across).normalize();
      const point=T.addScaledVector(across,width*s).addScaledVector(front,width*(.42*(1-abs(s))+.11*s));
      if(!t)point.y=0;
      return point;
    };
    grid(grass,4,sections,(u,t,i,j)=>{
      const f=2*u-1;
      const green=tint(ramp(greens[kind],t),sun*[1.13,.77,1.29,1.04,1.15][i]);
      const crust=density*clamp((t-snowline+.19*abs(f)+.037*sin(4*i+2*j))*3.1);
      return [section(f,t),blend(green,ramp(iceColors,.12+.81*t),crust)];
    });
    // The scalloped frost ridge meets existing blade vertices exactly.
    for(const side of [-1,1]) {
      if(rand()<.22)continue;
      const first=Math.floor(Math.max(.21,snowline-.1)*sections);
      const count=sections-first;
      const r=rand(.0023,.0047);
      grid(frost,1,count,(u,v,i,j)=>{
        const t=(first+j)/sections,rough=.53+.30*sin(71*t+5*a)+.21*cos(j);
        const p=section(side,t);
        if(i) {
          const n=dir(section(0,t),p);
          p.addScaledVector(n,r*rough*(j>0?1:.1)).y+=r*.57;
        }
        return [p,i?0xf2ffff:0x8bcfdc];
      });
      for(let j=first+1;j<sections;j++) {
        if(rand()<.31)continue;
        const t=j/sections;
        const p=section(side,t), along=dir(section(side,t-.021),section(side,t+.021));
        const normal=dir(section(0,t),p);
        const d=normal.clone().addScaledVector(along,rand(.19,.9)).addScaledVector(Y,.44).normalize();
        crystal(p,d,along,rand(.0018,.0033),rand(.005,.013));
        if(j===7) crystal(plus(p,d,.002),plus(d,along,-1.2).normalize(),along,.0018,.0071);
      }
    }
  }

  const clumps=[
    [V(-.039,0,.005),1,16],[V(.076,0,-.025),.84,12],
    [V(.019,0,.071),.64,9],[V(-.104,0,-.036),.73,8]
  ];
  clumps.forEach(([o,size,n],k)=>{
    for(let i=0;i<n;i++) {
      const f=i/n, a=k*2.13+i*2.39996+rand(-.24,.24);
      const base=plus(o,radial(a),.053*f*size);
      const w=rand(.011,.019)*(.57+.43*size);
      const length=(.051+.217*f)*rand(.83,1.20)*size;
      const h=(.443-.129*f)*size*rand(.89,1.11);
      const drop=.066+.67*f*f+rand(-.058,.18);
      const kind=i%11===8?3:i%4===2?0:(i%2?1:2);
      leaf(base,a,w,length,h,drop,kind);
    }
  });

  // Slim panicles rise above the main tuft, with paired ice-lipped oat glumes.
  function panicle(o,drift,height,size,phase) {
    const P=t=>plus(o,drift,.22*t+.78*t*t).addScaledVector(Y,height*(1.16*t-.16*t*t));
    const twig=[0x384621,0x6f7739,0xb19b4d,0xe1c482,0xc8e5df];
    sweep(stalk,P,t=>size*(.0035-.0021*t),t=>ramp(twig,t),5,10);
    const span=.125*size/height;
    for(let row=0;row<7;row++) {
      for(const k of [0,1]) {
        const t=1-span*(1-(row+k*.4)/7.3);
        const axis=tan(P,t);
        const n=radial(phase+row*.57+PI*k);
        const d=axis.clone().cross(n).normalize().cross(axis);
        const top=plus(P(t),axis,size*rand(.031,.038))
          .addScaledVector(d,size*(.017-.0016*row));
        const w=size*(.007-.00032*row);
        const husk=v=>P(t).lerp(top,v).addScaledVector(d,w*.29*sin(v*PI));
        const hues=[0x684321,0xb38338,0xdabe77,0xeaecce];
        const gain=rand(.83,1.08);
        sweep(stalk,husk,(v,a,j)=>w*[.05,1,.87,.028][j],
          (v,a,j)=>tint(blend(hues[j],0xc3edf7,.46*v+.22*cos(a)),gain),4,3,d);
        const awn=plus(top,axis,size*rand(.010,.023)).addScaledVector(d,.005*size);
        grid(frost,1,1,(u,v)=>[plus(husk(.75).lerp(awn,v),d,(u-.5)*(v?.0002:.0026)),v?0xffffff:0xbde6f2]);
        if(row%2===k) crystal(husk(.48),d.clone().add(axis).normalize(),d,w*.57,w*2.3);
      }
    }
  }
  panicle(V(-.052,0,.003),V(-.135,0,-.028),.489,.88,.87);
  panicle(V(.015,0,-.038),V(.059,0,-.044),.545,1,.35);
  panicle(V(.069,0,.002),V(.171,0,.055),.397,.83,.11);
  panicle(V(-.011,0,.068),V(.039,0,.104),.411,.72,1.4);
  for(const b of batches) {
    if(!b.tri.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.tri);
    g.computeVertexNormals();
    const normals=g.getAttribute('normal');
    const a=V(), c=V();
    for(const [i,j] of b.seams) {
      a.fromBufferAttribute(normals,i).add(c.fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,a.x,a.y,a.z);
      normals.setXYZ(j,a.x,a.y,a.z);
    }
    const obj=new THREE.Mesh(g,b.mat);
    obj.name=b.mat.name;
    root.add(obj);
  }
  return root;
}
