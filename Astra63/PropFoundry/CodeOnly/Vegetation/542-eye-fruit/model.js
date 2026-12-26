import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 눈알 열매 — three pendant berries borne on one climbing, recurved cane.
// Ripe berries hang as rigid loads. Their sepals and the free leaf tips flutter.
export const view = [0.335,0.193,1];

export function createProp() {
  const plant=new THREE.Group();
  plant.name='눈알 열매';
  const {sin,cos,PI,max,min,pow,abs,sqrt,asin}=Math, TAU=2*PI;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const up=V(0,1,0);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const clamp=t=>max(0,min(1,t));
  const colors=new Map();
  function C(c) {
    if(c.isColor) return c;
    if(!colors.has(c)) colors.set(c,new THREE.Color(c));
    return colors.get(c);
  }
  const mix=(a,b,t)=>C(a).clone().lerp(C(b),clamp(t));
  const shade=(c,s)=>C(c).clone().multiplyScalar(s);
  function ramp(p,t) {
    const n=clamp(t)*(p.length-1),i=min(p.length-2,Math.floor(n));
    return mix(p[i],p[i+1],n-i);
  }
  const bins=new Map();
  function finish(name,roughness,metalness,other={}) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...other});
    bins.set(mat,[]);
    return mat;
  }
  const foliage=finish('Blue jade leaves with chartreuse margins',0.52,0.032,{side:THREE.DoubleSide});
  const cane=finish('Ribbed purple canes and curling flower stems',0.62,0.01);
  const rind=finish('Scarlet berry husk and rolled coral lip',0.37,0.045);
  const iris=finish('Sea glass iris and warm ivory flesh',0.31,0.09);
  const pupil=finish('Polished indigo seed',0.31,0.01);
  const gleam=finish('Pearl catches on the fruit',0.26,0.04,
    {emissive:0xffefc2,emissiveIntensity:0.47});
  function patch(mat,n,m,fn,paint,wind,loop=true,reverse=false) {
    const index=[],p=[],c=[],uv=[],ww=[];
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const s=i/n,t=j/m,pt=fn(s,t,i,j);
      const color=typeof paint==='function'?paint(s,t,i,j,pt):paint;
      p.push(pt.x,pt.y,pt.z);
      c.push(...C(color).toArray());
      uv.push(s,t);
      ww.push(clamp(typeof wind==='function'?wind(s,t,i,j):wind));
      if(i&&j) {
        const d=j*(n+1)+i,a=d-n-2;
        if(reverse) index.push(a,d,a+1,a,d-1,d);
        else index.push(a,a+1,d,a,d,d-1);
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [name,values,size] of [['position',p,3],['uv',uv,2],['color',c,3],['windWeight',ww,1]]) {
      g.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
    }
    g.setIndex(index);
    g.computeVertexNormals();
    const normal=g.getAttribute('normal');
    if(loop) for(let j=0;j<=m;j++) {
      const i=j*(n+1),a=V().fromBufferAttribute(normal,i).add(V().fromBufferAttribute(normal,i+n)).normalize();
      normal.setXYZ(i,a.x,a.y,a.z);
      normal.setXYZ(i+n,a.x,a.y,a.z);
    }
    bins.get(mat).push(g);
  }

  const aged=[0x301b39,0x4a2b49,0x5e3657,0x744260,0x467067,0x6e8e47];
  const young=[0x4f3955,0x793858,0xae5563,0xd47955,0xf7ae48];
  function stem(points,radii,weights,palette=aged,steps=16,n=8) {
    const curve=new THREE.CatmullRomCurve3(points,false,'centripetal');
    const side=V(1,0,0);
    const samples=Array.from({length:steps+1},(_,j)=>{
      const t=j/steps,dir=curve.getTangent(t);
      const p=curve.getPoint(t);
      if(j===0 && points[0].y===0) dir.copy(up);
      side.addScaledVector(dir,-side.dot(dir)).normalize();
      const k=t*(radii.length-1),lo=min(radii.length-2,Math.floor(k));
      const r=lerp(radii[lo],radii[lo+1],k-lo);
      const w=lerp(weights[0],weights[1],t);
      return [p,side.clone().multiplyScalar(r),V().crossVectors(side,dir).multiplyScalar(r),w];
    });
    patch(cane,n,steps,(u,t,i,j)=>{
      const [p,a,b]=samples[j],angle=TAU*u+0.52*t;
      return p.clone().addScaledVector(a,sin(angle)).addScaledVector(b,cos(angle));
    },(u,t)=>shade(ramp(palette,t),0.94+0.19*cos(4*TAU*u)+0.13*sin(TAU*u+4*t)),
    (u,t,i,j)=>samples[j][3]);
  }
  const main=[V(0,0,0),V(-0.019,0.092,0.006),V(0.015,0.186,-0.014),
    V(-0.017,0.283,-0.045),V(-0.084,0.417,-0.06),V(-0.104,0.557,-0.051),
    V(-0.077,0.677,-0.019),V(-0.005,0.744,0.033),V(0.084,0.752,0.089),
    V(0.144,0.711,0.133),V(0.152,0.642,0.142)];
  stem(main,[0.031,0.023,0.021,0.018,0.016,0.015,0.012,0.010,0.009,0.007,0.01],[0,0.63],aged,34,10);
  const left=[main[4],V(-0.147,0.505,-0.045),V(-0.215,0.528,0.014),
    V(-0.236,0.494,0.073),V(-0.231,0.451,0.092)];
  stem(left,[0.013,0.009,0.007,0.006,0.0076],[0.252,0.58],aged,15);
  const right=[main[2],V(0.09,0.286,-0.039),V(0.193,0.324,-0.022),
    V(0.265,0.327,0.027),V(0.269,0.276,0.082)];
  stem(right,[0.014,0.011,0.008,0.006,0.007],[0.126,0.48],aged,16);
  const curls=[
    [[main[6],V(-0.138,0.733,-0.016),V(-0.218,0.759,0.013),V(-0.246,0.809,0.044),
      V(-0.214,0.845,0.056),V(-0.17,0.833,0.058),V(-0.172,0.804,0.061),V(-0.194,0.801,0.064)],0.38],
    [[right[2],V(0.292,0.376,-0.033),V(0.375,0.339,-0.041),V(0.403,0.384,-0.038),
      V(0.369,0.407,-0.014),V(0.355,0.382,0.001)],0.30],
    [[main[3],V(-0.046,0.255,0.038),V(-0.08,0.278,0.112),V(-0.077,0.313,0.155),
      V(-0.041,0.326,0.168),V(-0.025,0.297,0.17),V(-0.049,0.29,0.17)],0.189]
  ];
  for(const [points,w] of curls) stem(points,[0.0074,0.0059,0.0048,0.0032,0.0005],[w,1],young,24,6);
  for(const [p,w,k,dx,dz] of [
    [main[3],0.189,0.92,0.046,0.003],[main[4],0.252,0.84,-0.047,0.035],
    [main[5],0.315,0.82,0.045,0.017],[main[6],0.378,0.65,-0.041,0.021],
    [left[1],0.334,0.65,-0.028,0.033],[main[7],0.441,0.53,0.015,0.037]
  ]) {
    const q=p.clone().add(V(dx*0.53,0.003,dz*0.59));
    const e=p.clone().add(V(dx,-0.022*k,dz));
    stem([p,q,e],[0.015*k,0.008*k,0.00021],[w,w+0.013],
      [0x692f55,0xca4652,0xffb339],4,6);
  }

  // The blades have a raised paired central rib, waved margins and a
  // curling tip. Each pair opens at a slightly different angle.
  const leafColors=[0x304254,0x115b57,0x16916e,0x5bbe68,0xd8d950];
  const darkColors=[0x381e45,0x3d3c65,0x1d6471,0x319883,0x94c94e];
  function leaf(base,mid,tip,width,roll,weight,palette=leafColors) {
    const curve=new THREE.QuadraticBezierCurve3(base,mid,tip);
    const dir=tip.clone().sub(base).normalize();
    const view=V(0.19,0.72,0.82);
    const side=dir.clone().cross(view).normalize();
    const n=10;
    const frames=Array.from({length:n+1},(_,j)=>{
      const t=j/n,u=curve.getTangent(t);
      const x=side.clone().addScaledVector(u,-side.dot(u)).normalize();
      x.applyAxisAngle(u,roll*(t-0.08)+0.14*sin(5*t));
      const normal=x.clone().cross(u);
      const w=width*pow(max(0.00006,sin(t*PI)),0.85)*(1.12-0.41*t);
      return [curve.getPoint(t),x,normal,w,u];
    });
    const bands=[-1,-0.88,-0.29,-0.068,0,0.068,0.29,0.88,1];
    function blade(i,j) {
      const t=j/n;
      const [p,x,z,w,tangent]=frames[j],u=bands[i],q=abs(u),edge=q>0.95;
      const lip=edge?1+0.112*sin(3*t*PI+roll)+(j%2?0.067:0):1;
      const fold=0.22*(1-q)-0.091*q*q+(u===0?0.092:0);
      return p.clone().addScaledVector(x,u*w*lip).addScaledVector(z,w*(fold+0.13*q*sin(t*TAU*1.9+u*2)))
        .addScaledVector(tangent,w*(q*0.57+(edge&&j%2?0.12:0)));
    }
    patch(foliage,bands.length-1,n,(s,t,i,j)=>blade(i,j),(s,t,i,j)=>{
      const u=bands[i],q=abs(u);
      const baseColor=ramp(palette,t);
      if(u===0) return ramp([0xbf5251,0xf79442,0xf4d25a],t);
      if(q===1) return mix(baseColor,ramp([0x7a3e53,0x91b84b,0xffce46],t),0.65);
      const zone=0.91+0.17*u+0.061*sin(j*TAU/3+roll*2)+(q<0.1?-0.21:0);
      return shade(baseColor,zone);
    },(s,t)=>lerp(weight,1,t*t*0.64+0.36*t),false);
    // Branching veins follow the folds of each blade, including the roll.
    if(width>0.036) for(let j=2;j<=7;j++) {
      const sign=j%2?1:-1;
      patch(foliage,2,1,(u,v,i)=>{
        const k=4+sign*(i+1);
        return blade(k,j).lerp(blade(k,j-1),v*(0.078-0.073*u))
          .addScaledVector(frames[j][2],0.00021);
      },(u)=>mix(ramp(palette,j/10),0xe0cd58,0.47*(1-u)),
      (u,v)=>{const t=(j-v*(0.078-0.073*u))/10;return lerp(weight,1,t*t*0.64+0.36*t);},false);
    }
  }
  const base=V(0,0.028,0);
  for(const [k,angle,len,rise,drop,w,roll] of [
    [0,0.12,0.306,0.172,0.025,0.071,0.84],
    [1,0.91,0.289,0.121,0.032,0.072,-0.52],
    [2,1.56,0.375,0.134,0.049,0.07,0.48],
    [3,2.24,0.365,0.201,0.06,0.091,-0.96],
    [4,3.08,0.294,0.195,0.068,0.073,0.41],
    [5,4.11,0.367,0.236,0.045,0.085,0.79],
    [6,4.76,0.392,0.159,0.054,0.076,-0.73],
    [7,5.53,0.329,0.144,0.05,0.081,0.52]
  ]) {
    const point=(t,h,delta)=>V(len*t*sin(angle+delta),h,len*t*cos(angle+delta));
    leaf(base,point(0.58,rise,0.18),point(1,drop,0),w,roll,0.018,k%3?leafColors:darkColors);
  }
  for(const [p,mid,tip,w,twist,weight,id] of [
    [main[1],[-0.086,0.226,0.05],[-0.364,0.181,0.049],0.064,-0.47,0.063,1],
    [main[1],[0.051,0.237,0.158],[0.213,0.119,0.261],0.053,0.32,0.063,0],
    [main[1],[-0.012,0.304,-0.214],[-0.149,0.354,-0.271],0.065,0.79,0.063,0],
    [main[2],[0.092,0.39,-0.106],[0.129,0.467,-0.125],0.056,-0.55,0.126,1],
    [right[2],[0.312,0.305,-0.118],[0.381,0.175,-0.064],0.045,0.84,0.303,0],
    [main[3],[-0.177,0.264,-0.13],[-0.294,0.197,-0.205],0.067,0.16,0.189,0],
    [main[4],[-0.251,0.546,-0.146],[-0.396,0.455,-0.11],0.057,-0.54,0.252,1],
    [left[1],[-0.302,0.613,0.039],[-0.344,0.514,0.078],0.044,0.68,0.334,0],
    [main[5],[-0.176,0.695,-0.089],[-0.314,0.665,-0.12],0.049,-0.65,0.315,0],
    [main[5],[-0.046,0.626,-0.098],[0.013,0.529,-0.11],0.047,0.87,0.315,1],
    [main[6],[-0.042,0.795,-0.138],[-0.127,0.825,-0.168],0.038,-0.23,0.38,1],
    [main[7],[0.058,0.863,-0.039],[0.225,0.803,-0.078],0.043,0.28,0.44,0],
    [main[8],[0.216,0.767,0.055],[0.322,0.641,0.06],0.053,0.76,0.505,1],
    [main[8],[0.081,0.787,0.152],[0.023,0.688,0.214],0.029,-0.57,0.505,0]
  ]) leaf(p,V(...mid),V(...tip),w,twist,weight,id?darkColors:leafColors);

  // Cut angular apertures into a lobed juicy husk. The shell curls under
  // itself at the opening, then sweeps all the way round to the back.
  function berry(center,r,look,w,phase,hero=false) {
    const forward=look.normalize(), x=up.clone().cross(forward).normalize();
    const y=forward.clone().cross(x);
    const world=(u,v,z)=>center.clone().addScaledVector(x,r*u).addScaledVector(y,r*v)
      .addScaledVector(forward,r*z);
    const aperture=a=>{
      const c=cos(a),s=sin(a),n=1.63;
      return asin(pow(pow(abs(c)/0.928,n)+pow(abs(s)/(s<0?0.707:0.659),n),-1/n));
    };
    const skin=[
      [-0.014,0.923,0x431531],[0.0,0.968,0x6e1c39],[0.016,1.013,0xff8946],
      [0.05,1.036,0xff4d30],[0.104,1.035,0xe62942],[0.18,1.015,0xba1b4c],
      [0.255,1,0x942044],[0.368,0.989,0x842148],[0.516,0.982,0xa81d40],
      [0.665,0.992,0xd62e3c],[0.83,1,0xf44b32],[0.932,0.995,0xc42041],[1,0.982,0x7f1b46]
    ];
    const segments=hero?48:36;
    patch(rind,segments,skin.length-1,(s,t,i,j)=>{
      const a=TAU*s,[f,r0]=skin[j];
      const b=lerp(aperture(a),PI-0.0001,f);
      const radius=r0+0.011*cos(a*7+phase)*sin(b)*sin(PI*t);
      return world(radius*cos(a)*sin(b),radius*sin(a)*sin(b),radius*cos(b));
    },(s,t,i,j)=>{
      const a=TAU*s;
      const tone=shade(skin[j][2],0.89+0.12*cos(9*a+phase)+0.10*sin(a));
      const m=pow(0.5+0.5*cos(12*a+phase+3*t),5)*sin(t*PI);
      return mix(tone,0xff9536,m*0.24);
    },w,true,true);
    const shapeR=0.947;
    const polar=(a,rx,ry,offset)=>{
      const px=cos(a)*rx,py=sin(a)*ry;
      return world(px,py,sqrt(max(0.002,shapeR*shapeR-px*px-py*py))+offset);
    };
    const sclera=[
      [0.912,0xe58262],[0.812,0xffbc78],[0.687,0xf9d799],[0.572,0xffebbc],
      [0.514,0xffe6a5],[0.497,0x382547],[0.468,0x142550],[0.432,0x148494],
      [0.382,0x11eec1],[0.35,0x62ffb6],[0.29,0xb9fd52],[0.238,0x23cdaa]
    ];
    patch(iris,segments,sclera.length-1,(s,t,i,j)=>{
      const a=TAU*s;
      const ir=sclera[j][0];
      if(j<=7) return polar(a,ir,ir,0.007*max(0,j-6));
      const d=j-8;
      const rad=[0.393,0.314,0.231,0.15][d]*(1+0.051*cos(18*a+1));
      const taper=1-0.11*d*pow(abs(sin(a)),4);
      return polar(a,rad*taper,[0.414,0.394,0.372,0.35][d],0.007*(j-6));
    },(s,t,i,j)=>{
      const a=s*TAU;
      const striae=sin(a*15+phase)+0.51*cos(a*21-2*t);
      return shade(sclera[j][1],j<6?1-0.05*cos(9*a):0.95+0.26*striae);
    },w);
    const seed=[[0.175,0.372,0.043,0x10223d],[0.145,0.342,0.048,0x100e24],
      [0.092,0.246,0.051,0x090921],[0.036,0.106,0.053,0x130d24],[0.0001,0.0001,0.054,0x150d25]];
    patch(pupil,28,seed.length-1,(s,t,i,j)=>{
      const [a,b,z]=seed[j];
      return polar(s*TAU,a*(1-0.245*pow(abs(sin(s*TAU)),4)),b,z);
    },(s,t,i,j)=>seed[j][3],w);
    function fleck(px,py,width,height,dz) {
      patch(gleam,12,2,(s,t)=>{
        const a=s*TAU;
        const sx=px+sin(a)*width*(1.001-t),sy=py-cos(a)*height*(1.001-t);
        return world(sx,sy,sqrt(shapeR*shapeR-sx*sx-sy*sy)+dz+t*0.008);
      },0xfffce6,w);
    }
    fleck(-0.15,0.215,0.075,0.073,0.055);
    fleck(-0.255,0.096,0.028,0.028,0.034);
    fleck(0.239,-0.247,0.021,0.023,0.025);
    // A small star of folded, fleshy sepals cups the fruit at the pedicel.
    for(let k=0;k<6;k++) {
      const a=phase+TAU*k/6;
      const sweep=0.99+0.148*sin(k*7.7+phase);
      patch(foliage,4,7,(u,t)=>{
        const angle=a+0.13*t+(u-0.5)*(1.04-0.33*t)*pow(max(0.001,sin(PI*t)),0.49);
        const b=0.008+t*sweep;
        const rho=r*(1.041+0.053*pow(sin(PI*u),2)+0.23*pow(t,5));
        return center.clone().add(V(sin(angle)*rho*sin(b),
          rho*cos(b)-0.036*r*abs(u-0.5),cos(angle)*rho*sin(b)));
      },(u,t)=>shade(ramp([0x223942,0x17614c,0x2c8f61,0xa6bf49],t),
        0.73+0.19*abs(2*u-1)+0.32*(u===0.5?1:0)),
      (u,t)=>w+(1-w)*0.18*t,false,true);
    }
    stem([center.clone().add(V(0,r*0.98,0)),center.clone().add(V(0,r*1.08,0)),
      center.clone().add(V(0,r*1.14,0))],[r*0.184,r*0.155,r*0.075],[w,w],
      [0x194c40,0x498444,0x7b9238],4,9);
  }
  berry(V(0.152,0.511,0.142),0.126,V(0.235,0.156,1),0.63,0.17,true);
  berry(V(-0.231,0.35,0.092),0.097,V(-0.078,0.256,1),0.58,0.52);
  berry(V(0.269,0.203,0.082),0.071,V(0.83,0.14,1),0.48,-0.62);

  for(const [mat,parts] of bins) {
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
    mesh.name=mat.name;
    plant.add(mesh);
  }
  return plant;
}
