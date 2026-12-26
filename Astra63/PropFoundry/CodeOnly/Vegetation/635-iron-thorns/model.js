import * as THREE from 'three';

// 족쇄처럼 얽힌 철가시
// Two opposite runners pass over and under one another, then harden into
// barbed iron cuffs. The basal crown is centred at the soil line (y = 0).
export const view = [0.22,0.265,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='족쇄처럼 얽힌 철가시';
  const {PI,sin,cos,pow,max,min,abs}=Math;
  const TAU=2*PI;
  const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const c=(hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
  const mix=(a,b,t)=>THREE.MathUtils.lerp(a,b,t);
  const smooth=(a,b,t)=>THREE.MathUtils.smoothstep(t,a,b);
  const add=(p,u,s,w=v(),d=0)=>p.clone().addScaledVector(u,s).addScaledVector(w,d);
  const unit=(dir,axis)=>dir.clone().projectOnPlane(axis).normalize();
  const cross=(a,b)=>v().crossVectors(a,b).normalize();
  function batch(name,roughness,metalness,emissive=0) {
    const p=[],rgb=[],idx=[],uv=[],wind=[];
    function point(a,col,amount,x,y) {
      const i=wind.length;
      p.push(a.x,a.y,a.z);rgb.push(col.r,col.g,col.b);
      wind.push(Math.min(1,Math.max(0,amount)));uv.push(x,y);
      return i;
    }
    const tri=(a,b,c)=>idx.push(a,b,c);
    function bridge(a,b,closed=true) {
      for(let i=0;i<a.length-(closed?0:1);i++) {
        const j=(i+1)%a.length;
        tri(a[i],a[j],b[j]);tri(a[i],b[j],b[i]);
      }
    }
    function finish() {
      const g=new THREE.BufferGeometry();
      for(const [key,list,size] of [['position',p,3],['color',rgb,3],['uv',uv,2],['windWeight',wind,1]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(list,size));
      g.setIndex(idx);
      g.computeVertexNormals();
      const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,
        side:THREE.DoubleSide,emissive,emissiveIntensity:0.73});
      material.name=name;
      const mesh=new THREE.Mesh(g,material);
      mesh.name=name;root.add(mesh);
    }
    return {point,tri,bridge,finish};
  }
  const bark=batch('Twisted blue iron bark',0.51,0.51);
  const blade=batch('Hardened steel thorn edges',0.37,0.64);
  const leaf=batch('Vermilion new growth and copper veins',0.69,0.13);
  const sap=batch('Incandescent sap inside the bark fissures',0.39,0.18,0xff4308);

  // Each station carries its local radius. The narrow return of the coil
  // sharpens into a living hook instead of meeting the parent stem.
  const left=[
    [0.047,-0.02,0.032,0.115],[-0.077,0.221,-0.044,0.106],[-0.341,0.34,-0.064,0.096],
    [-0.612,0.533,-0.031,0.088],[-0.772,0.883,0.028,0.082],
    [-0.762,1.195,0.062,0.079],[-0.541,1.396,0.033,0.078],
    [-0.251,1.351,-0.043,0.076],[-0.017,1.132,-0.125,0.074],
    [0.108,0.851,-0.161,0.069],[0.062,0.605,-0.04,0.068],
    [-0.135,0.462,0.126,0.065],[-0.337,0.432,0.173,0.056],
    [-0.482,0.517,0.153,0.047],[-0.519,0.657,0.128,0.028],
    [-0.449,0.779,0.145,0.001]
  ];
  const right=[
    [-0.055,-0.018,-0.025,0.112],[0.122,0.228,0.077,0.1],[0.467,0.258,0.144,0.088],
    [0.768,0.436,0.157,0.083],[0.879,0.701,0.119,0.081],
    [0.814,0.941,0.061,0.076],[0.606,1.059,0.036,0.073],
    [0.33,0.997,0.063,0.074],[0.085,0.848,0.161,0.073],
    [-0.065,0.622,-0.017,0.064],[-0.121,0.442,-0.213,0.064],
    [-0.004,0.292,-0.223,0.061],[0.208,0.278,-0.096,0.056],
    [0.382,0.366,0.049,0.047],[0.452,0.516,0.096,0.03],
    [0.396,0.645,0.136,0.001]
  ];

  function runner(nodes,seed,basal=false) {
    const n=nodes.length-1;
    const path=new THREE.CatmullRomCurve3(nodes.map(a=>v(a[0],a[1],a[2])));
    const sides=basal?9:14, sections=n*(basal?3:5);
    const frames=[];
    let last;
    for(let i=0;i<=sections;i++) {
      const t=i/sections,q=t*n,k=Math.min(n-1,Math.floor(q));
      const r=mix(nodes[k][3],nodes[k+1][3],q-k);
      const mid=path.getPoint(t),T=path.getTangent(t);
      const N=unit(last||v(0,0,1),T),B=cross(T,N);
      last=N;
      const twist=sin(9*t+seed)*0.39+3.6*t+seed*0.54;
      const flex=basal?0:pow(t,1.52)*(0.32+0.68*smooth(0.74,1,t));
      frames.push({mid,T,N,B,r,twist,flex,t});
    }
    function section(i,j,offset=0) {
      const {mid,T,N,B,r,twist,t}=frames[i];
      const angle=j*TAU/sides+twist;
      const ridge=cos(j*TAU*3/sides+0.45*sin(14*t));
      const width=r*(0.98+0.105*ridge+0.056*sin(57*t+seed)+0.042*cos(5*angle-16*t))+offset;
      const p=add(mid,N,cos(angle)*width,B,sin(angle)*width);
      const col=c(0x193046).lerp(c(0x678e9e),0.5+0.49*ridge);
      col.lerp(c(0x416862),smooth(0.4,1.38,sin(24*t+seed)+0.41*cos(angle*3))*0.58);
      col.lerp(c(0x6a3a30),0.46*(1-smooth(-0.05,0.25,mid.y)));
      if(!basal) col.lerp(c(0xd3e4d4),smooth(0.855,1,t));
      col.multiplyScalar((0.89+0.13*cos(angle)+0.15*sin(21*t+angle+seed))*
        (0.62+0.38*smooth(-0.04,0.35,mid.y)));
      return {p,col};
    }
    let prev;
    for(let i=0;i<=sections;i++) {
      const row=[];
      for(let j=0;j<sides;j++) {
        const {p,col}=section(i,j);
        row.push(bark.point(p,col,frames[i].flex,j/sides,i/sections));
      }
      if(prev) bark.bridge(prev,row);
      if(i===0||i===sections) {
        const center=bark.point(frames[i].mid,c(0x475467),frames[i].flex,0.5,0.5);
        for(let j=0;j<sides;j++) {
          const b=row[(j+1)%sides];
          if(i===0) bark.tri(row[j],center,b); else bark.tri(row[j],b,center);
        }
      }
      prev=row;
    }
    // A crack follows a single facet at a time, opening and closing along
    // the grain. The two copper lips enclose a much narrower hot core.
    function fissure(begin,end,j) {
      let rims=null,hot=null;
      for(let i=begin;i<=end;i++) {
        const a=section(i,j,0.0014),b=section(i,j+1,0.0014);
        const f=(i-begin)/(end-begin),w=pow(max(0,sin(PI*f)),0.61);
        const {mid,flex}=frames[i];
        const t=0.49+0.16*sin(i*1.27+seed);
        const row=(m,d,lift,colors)=>colors.map((hex,k)=>{
          const h=(k-1)*d*(w+0.03),p=a.p.clone().lerp(b.p,t+h);
          p.addScaledVector(p.clone().sub(mid).normalize(),lift*(k===1?1.32:1));
          return m.point(p,c(hex),flex,k/2,f);
        });
        const lip=row(bark,0.31,0.0002,[0x642f26,0xa95027,0xf18c46]);
        const core=row(sap,0.098,0.0018,[0xe25b11,0xffc854,0xe6521b]);
        if(rims) {bark.bridge(rims,lip,false);sap.bridge(hot,core,false);}
        rims=lip;hot=core;
      }
    }
    if(!basal) for(const [start,end] of [[3,11],[13,23],[26,34],[38,44],[49,58],[61,71]]) {
      const mid=frames[Math.floor((start+end)/2)];
      const face=Math.atan2(mid.B.z,mid.N.z);
      const j=Math.round((face-mid.twist)*sides/TAU)-1;
      fissure(start,end,j);fissure(start+1,end,j+7);
    }
    return a=>frames[Math.min(sections,Math.round(a*sections/n))];
  }
  const A=runner(left,0.7),B=runner(right,2.1);
  const roots=[
    [[0,0.216,-0.041,0.092],[-0.117,0.171,0.063,0.086],[-0.244,0.074,0.178,0.059],
      [-0.407,0.029,0.217,0.037],[-0.494,-0.024,0.19,0.009]],
    [[0.04,0.178,0.031,0.084],[0.065,0.108,0.163,0.075],[0.14,0.058,0.271,0.048],
      [0.268,0.006,0.357,0.025],[0.317,-0.036,0.364,0.006]],
    [[-0.015,0.189,0.018,0.085],[0.149,0.119,-0.058,0.073],[0.301,0.062,-0.152,0.046],
      [0.429,0.03,-0.142,0.031],[0.53,-0.025,-0.187,0.01]],
    [[-0.024,0.193,-0.025,0.081],[-0.17,0.113,-0.161,0.071],[-0.221,0.04,-0.271,0.05],
      [-0.34,0.012,-0.348,0.027],[-0.412,-0.02,-0.432,0.009]],
    [[0.01,0.126,0.032,0.062],[-0.068,0.067,0.182,0.056],[-0.067,0.04,0.321,0.033],
      [-0.135,-0.02,0.394,0.008]]
  ].map((nodes,i)=>runner(nodes,i*2.2,true));

  // A thorn has a recurved, flattened blade, a distinct long cutting edge
  // on one side and a thicker oxidised heel that grows into the bark.
  function thorn(frame,dir,length,bend) {
    const {mid,T,r,flex}=frame,D=unit(v(...dir),T),Z=cross(D,T);
    const foot=min(0.087,0.41*length+0.01),depth=min(0.056,r*0.78);
    const profile=[
      [0,1,0.86,0x2b4555],[0.13,0.94,1,0x52707a],
      [0.24,0.74,0.81,0x638794],[0.47,0.47,0.56,0x87afbb],
      [0.72,0.245,0.32,0xafc9c4],[0.88,0.112,0.15,0xe2d9aa]
    ];
    // Oldest growth retains a flared, rust-coloured calyx at the joint.
    if(length>0.15) profile.splice(2,0,[0.17,0.945,1.03,0x8b482b],[0.206,0.838,0.97,0xd18951]);
    const center=t=>add(mid,D,r*0.42+(length+r*0.49)*(1-pow(1-t,1.4)),
      T,length*bend*(1.35*t*t-0.35*t));
    const shape=[[-1,0],[-0.7,-0.46],[-0.21,-1],[0.6,-0.47],[1,0],
      [0.6,0.47],[-0.21,1],[-0.7,0.46]];
    let prev;
    for(const [t,w,h,hex] of profile) {
      const row=shape.map(([x,z],j)=>{
        const p=add(center(t),T,foot*x*w,Z,depth*z*h);
        const steel=c(hex,0.83+0.25*abs(z)+0.16*x);
        if(j===0||j===4) steel.lerp(c(0xffdea2),0.12+0.34*t);
        if((j===3||j===5)&&t<0.25) steel.lerp(c(0x954b2e),0.75);
        return blade.point(p,steel,flex+0.085*t,j/8,t);
      });
      if(prev) blade.bridge(prev,row);
      prev=row;
    }
    const tip=blade.point(center(1),c(0xffedbb),flex+0.085,0.5,1);
    for(let j=0;j<8;j++) blade.tri(prev[j],prev[(j+1)%8],tip);
  }
  function thorns(stem,list) {
    for(const [a,x,y,z,l,b] of list) thorn(stem(a),[x,y,z],l,b);
  }
  thorns(A,[
    [2.6,-0.62,-1,0.25,0.173,-0.68],[3.6,-1,-0.1,-0.13,0.223,-0.61],
    [4.8,-0.98,0.32,0.13,0.219,-0.64],[5.8,-0.46,1,0.02,0.242,-0.81],
    [6.8,0.51,1,-0.35,0.176,-0.72],[7.8,0.93,0.57,0.03,0.206,-0.68],
    [9.6,1,-0.15,-0.09,0.14,-0.67],[10.8,0.31,-0.91,0.78,0.127,-0.71],
    [3.8,1,0.25,0.05,0.135,-0.53],[5.4,0.57,-1,0.19,0.151,-0.58],
    [7.2,-0.74,-0.93,0.08,0.134,-0.73],[9.2,-1,0.2,0.05,0.117,-0.56],
    [12.2,-0.13,1,0.04,0.105,-0.73],[6,0,0,-1,0.119,-0.61],
    [3.15,-0.44,0.19,1,0.107,-0.65],[8.2,0.18,0.1,-1,0.106,-0.66]
  ]);
  thorns(B,[
    [2.4,0.47,-1,0.15,0.149,-0.62],[3.2,1,-0.43,-0.2,0.182,-0.7],
    [4.4,1,0.28,0.29,0.191,-0.7],[5.4,0.55,1,-0.12,0.226,-0.74],
    [6.4,-0.18,1,0.11,0.191,-0.73],[7.6,-0.67,1,0.42,0.144,-0.59],
    [3.6,-1,0.33,0.04,0.117,-0.64],[5.2,-0.51,-1,0,0.134,-0.62],
    [7,0.36,-1,0.1,0.133,-0.73],[8.6,-1,0.47,0.3,0.103,-0.55],
    [12.8,0.35,-1,-0.06,0.098,-0.53],[4,0,0,-1,0.124,-0.49],
    [2.75,0,0,1,0.103,-0.63],[6.8,0.22,0.4,-1,0.093,-0.56]
  ]);
  thorn(roots[0](2.6),[-0.17,1,0.2],0.11,0.7);
  thorn(roots[2](2.3),[0.24,1,-0.5],0.101,0.83);

  // Ruby young leaves are folded like the mature spines. Each blade carries
  // two backward-facing marginal teeth and a bright raised central vein.
  function sprig(frame,options) {
    const {mid,r,flex}=frame;
    for(const [index,option] of options.entries()) {
      const [dx,dy,dz,len,width,roll=0]=option;
      const D=v(dx,dy,dz).normalize();
      const N=unit(v(0.1,0.53,0.94),D).applyAxisAngle(D,roll);
      const W=cross(D,N),anchor=add(mid,D,r*0.32);
      const curve=t=>add(anchor,D,len*t,N,len*(0.18*sin(PI*t)-0.15*t*t*t));
      const tint=index%3;
      const rows=[[0,0.052],[0.16,0.33],[0.32,0.74],[0.39,0.61],
        [0.53,1],[0.605,0.69],[0.76,0.75],[0.84,0.47],[0.99,0.018]];
      let prev,vein;
      for(const [k,[t,w]] of rows.entries()) {
        const row=[];
        const weight=flex+(1-flex)*pow(t,1.4);
        const col=c(0x391932).lerp(c([0xd53725,0x9b2235,0xdb532e][tint]),smooth(0.04,0.78,t));
        col.lerp(c(0xf9a851),0.85*smooth(0.71,1,t));
        const rib=curve(t);
        for(const s of [-1,-0.42,0,0.42,1]) {
          const notch=(k===2||k===4||k===6)?0.11:0.024;
          const p=add(rib,W,s*w*width*(1+0.081*s),N,width*w*(0.48*abs(s)+0.13*s*sin(t*7)));
          p.addScaledVector(D,-len*notch*pow(abs(s),1.45));
          const color=col.clone().multiplyScalar((1+0.26*s)*(s===0?0.62:1));
          if(abs(s)===1) color.lerp(c(0xe77739),0.4*t);
          row.push(leaf.point(p,color,weight,(s+1)*0.5,t));
        }
        const line=[-1,1].map(d=>{
          const p=add(rib,N,0.0016,W,d*0.0029*(1.1-t));
          return leaf.point(p,c(0xf28436).lerp(c(0xffdf8b),t),weight,(d+1)/2,t);
        });
        if(prev) {leaf.bridge(prev,row,false);leaf.bridge(vein,line,false);}
        prev=row;vein=line;
      }
    }
  }
  sprig(A(4.2),[[-1,0.23,0.64,0.276,0.064,-0.26],[-0.63,-0.83,0.54,0.307,0.072,0.45],
    [-0.18,-0.21,1,0.211,0.043,-0.6]]);
  sprig(A(6.2),[[-0.39,1,0.49,0.281,0.066,0.04],[0.41,0.86,0.75,0.209,0.05,0.32]]);
  sprig(A(11.8),[[-0.82,-0.34,0.83,0.236,0.057,0.28],[-0.12,-0.89,1,0.235,0.055,-0.58]]);
  sprig(B(4.8),[[0.83,0.66,0.35,0.275,0.061,0.2],[0.88,0.01,0.64,0.239,0.061,-0.41],
    [-0.6,0.52,1,0.206,0.047,0.31]]);
  sprig(B(1.6),[[0.52,-0.49,0.8,0.321,0.081,0.42],[1,0.15,0.68,0.298,0.062,-0.45],
    [-0.14,-0.24,1,0.264,0.061,0.15]]);
  sprig(roots[0](1.9),[[-1,0.43,0.21,0.28,0.062,-0.62],[-0.63,0.26,0.91,0.272,0.056,0.44]]);
  sprig(roots[3](1.65),[[-0.37,0.79,-1,0.28,0.052,0.38],[0.54,0.51,-1,0.254,0.05,-0.6]]);
  bark.finish();blade.finish();leaf.finish();sap.finish();
  return root;
}
