import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 벽걸이 촛대. The flat back of the plate lies on z = 0. Mount by the
// bottom edge of the plate at the desired height. The flame is static.
export const view = [1.30,0.40,1];

export function createProp() {
  const out = new THREE.Group();
  out.name = '벽걸이 촛대';
  const {PI,sin,cos,min,max,pow,abs,atan2} = Math;
  const tau = PI*2;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = c => c.isColor ? c : new THREE.Color(c);
  const mix = (a,b,t) => a+(b-a)*t;
  const tint = (a,b,t) => C(a).clone().lerp(C(b),min(1,max(0,t)));
  const shade = (c,k) => C(c).clone().multiplyScalar(k);
  const bins = new Map();
  function mat(name,roughness,metalness,other={}) {
    const m = new THREE.MeshStandardMaterial({
      name,roughness,metalness,vertexColors:true,...other
    });
    bins.set(m,[]);
    return m;
  }
  const iron = mat('Oxidized wrought iron',0.44,0.59);
  const brass = mat('Warm rubbed brass',0.34,0.66);
  const wax = mat('Unbleached beeswax',0.47,0.015,{emissive:0xff9e37,emissiveIntensity:0.045});
  const wick = mat('Charred cotton',0.89,0);
  const core = mat('Incandescent heart of the flame',0.55,0,
    {emissive:0xffdf68,emissiveIntensity:1.85});
  const flame = mat('Amber flame mantle',0.56,0,
    {emissive:0xff5904,emissiveIntensity:0.92,transparent:true,opacity:0.59,depthWrite:false});
  function patch(m,n,h,fn,paint,loop=true) {
    const pos=[],uv=[],col=[],index=[];
    for(let j=0;j<=h;j++) for(let i=0;i<=n;i++) {
      const s=i/n,t=j/h;
      const p=fn(s,t,i,j);
      const c=typeof paint==='function' ? paint(s,t,i,j,p) : paint;
      pos.push(p.x,p.y,p.z);
      col.push(...C(c).toArray());
      uv.push(s,t);
      if(i && j) {
        const a=j*(n+1)+i;
        index.push(a-n-2,a-n-1,a,a-n-2,a,a-1);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(index);
    geo.computeVertexNormals();
    const normal=geo.getAttribute('normal');
    if(loop) {
      for(let j=0;j<=h;j++) {
        const a=(n+1)*j,b=a+n;
        const v=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,b)).normalize();
        normal.setXYZ(a,v.x,v.y,v.z);
        normal.setXYZ(b,v.x,v.y,v.z);
      }
    }
    bins.get(m).push(geo);
  }
  const depth=0.208;
  function lathe(m,rows,n=40,center=V(0,0,depth),wall=false) {
    patch(m,n,rows.length-1,(u,t,i,j)=>{
      const [r,y]=rows[j], a=u*tau;
      return (wall?V(sin(a)*r,-cos(a)*r,y):V(sin(a)*r,y,cos(a)*r)).add(center);
    },(u,t,i,j)=>shade(rows[j][2],1+0.038*cos(7*tau*u)+0.025*sin(17*tau*u+t*4)));
  }
  // The narrow stamped border is integral to the plate. A shaped edge
  // continues around the two mounting screws above and below the arm.
  const outline=[
    [0,0],[0.008,0.001],[0.019,0.006],[0.031,0.016],[0.038,0.029],[0.040,0.039],
    [0.04,0.059],[0.042,0.067],[0.047,0.073],[0.055,0.076],[0.061,0.081],
    [0.064,0.088],[0.064,0.208],[0.061,0.216],[0.055,0.221],[0.047,0.224],
    [0.042,0.23],[0.04,0.24],[0.04,0.265],[0.038,0.276],[0.033,0.286],
    [0.023,0.296],[0.01,0.303],[0,0.305]
  ];
  outline.push(...outline.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  function plate(m,rings) {
    patch(m,outline.length,rings.length-1,(u,t,i,j)=>{
      const [x,y]=outline[i%outline.length], [rx,ry,z]=rings[j];
      return V(x*rx,0.1525+(y-0.1525)*ry,z);
    },(u,t,i,j)=>shade(rings[j][3],1+0.059*sin(7*u*tau)));
  }
  plate(iron,[
    [0.0001,0.0001,0,0x323136],[0.948,0.979,0,0x3e424b],[0.99,0.994,0.002,0x51575a],
    [1,1,0.005,0x55616a],[1,1,0.011,0x43515c],[0.987,0.996,0.014,0x76838a],
    [0.955,0.982,0.016,0x515e69],[0.855,0.94,0.016,0x3c4046],
    [0.816,0.929,0.016,0x35414b],[0.756,0.901,0.017,0x4e5e65],[0.719,0.884,0.017,0x4a5a64],
    [0.0001,0.0001,0.017,0x45515c]
  ]);
  plate(brass,[
    [0.914,0.969,0.0158,0x5f361c],[0.905,0.966,0.018,0xb5783c],
    [0.888,0.959,0.0186,0xf4bf67],[0.859,0.947,0.0183,0xd38c41],
    [0.85,0.943,0.0158,0x955222]
  ]);
  function screw(y,angle) {
    const base=V(0,y,0.0168);
    lathe(iron,[[0.013,0,0x1f2227],[0.014,0.002,0x343138],
      [0.012,0.004,0x6b7376],[0.001,0.004,0x212732]],18,base,true);
    lathe(brass,[[0.009,-0.001,0x583422],[0.0096,0.006,0xb67b41],
      [0.0083,0.0082,0xf5c772],[0.006,0.0088,0xdb9847],[0.0001,0.0088,0xbd7f36]],12,base,true);
    patch(iron,4,1,(s,t)=>{
      const u=(s-0.5)*0.014, v=(t-0.5)*0.0019;
      return V(u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),0.02571-0.00024*abs(2*s-1));
    },0x47382f,false);
  }
  screw(0.038,-0.46);
  screw(0.266,0.73);
  const boss=V(0,0.118,0);
  lathe(iron,[
    [0.037,0.016,0x202830],[0.038,0.022,0x444a53],[0.036,0.025,0x72818b],
    [0.033,0.028,0x414b56],[0.024,0.032,0x394650],[0.021,0.040,0x55595c],
    [0.019,0.041,0x20252e],[0.0001,0.041,0x323439]
  ],32,boss,true);
  lathe(brass,[
    [0.025,0.030,0x7e461d],[0.0255,0.033,0xd49741],[0.023,0.036,0xe4a452],
    [0.018,0.036,0x98572e]
  ],32,boss,true);
  function arm(points,sections,width) {
    const curve=new THREE.CatmullRomCurve3(points.map(([z,y])=>V(0,y,z)),false,'centripetal');
    const samples=Array.from({length:sections+1},(_,i)=>{
      const t=i/sections,d=curve.getTangent(t);
      return [curve.getPoint(t),V(0,d.z,-d.y),width(t)];
    });
    // The bar is forged from flat stock with eased corners.
    const section=[[0.7,1,0.9],[0.94,0.92,1.26],[1,0.66,1.1],[1,-0.66,1],
      [0.94,-0.92,1.12],[0.7,-1,0.89],[-0.7,-1,0.89],[-0.94,-0.92,1.12],
      [-1,-0.66,1],[-1,0.66,1.1],[-0.94,0.92,1.26],[-0.7,1,0.9]].reverse();
    patch(iron,12,sections,(s,t,i,j)=>{
      const [p,dir,size]=samples[j], [x,y]=section[i%12];
      return p.clone().addScaledVector(dir,y*size*0.72).add(V(x*size,0,0));
    },(s,t,i)=>shade(0x56636e,section[i%12][2]*(0.88+0.15*cos(t*7))));
  }
  arm([[0.038,0.118],[0.059,0.115],[0.076,0.093],[0.104,0.067],
    [0.134,0.057],[0.166,0.063],[0.194,0.084],[0.207,0.113],[0.208,0.153]],
    32,t=>0.0126+0.002*cos(t*tau)-0.004*max(0,(t-0.88)/0.12));
  arm([[0.19,0.081],[0.183,0.112],[0.158,0.143],[0.123,0.156],
    [0.098,0.156],[0.088,0.137],[0.096,0.12],[0.112,0.116],[0.122,0.128]],
    36,t=>mix(0.009,0.0058,t));
  function finial(m,p,r,col) {
    patch(m,16,10,(s,t)=>{
      const a=tau*s, b=(t-0.5)*PI;
      const f=r*max(0.001,cos(b));
      return p.clone().add(V(f*sin(a),r*sin(b),f*cos(a)));
    },col);
  }
  finial(brass,V(0,0.128,0.122),0.0096,0xd58b3a);
  for(const s of [-1,1]) finial(brass,V(s*0.0128,0.085,0.193),0.0052,0xc78c48);
  // The raised rim of the drip pan curls around a dark steel underside.
  lathe(brass,[
    [0.014,0.131,0x6b391f],[0.0185,0.132,0xc8863d],[0.02,0.136,0xffc667],
    [0.019,0.139,0xe29840],[0.016,0.143,0x8f4a21],[0.017,0.152,0xac5e27],
    [0.021,0.157,0xe39a44],[0.026,0.159,0xb96927],[0.025,0.164,0x774426]
  ],40);
  lathe(iron,[
    [0.018,0.161,0x272934],[0.026,0.161,0x59616a],[0.03,0.164,0x707b85],
    [0.032,0.169,0x42505c],[0.044,0.176,0x33424e],[0.065,0.182,0x46525e],
    [0.078,0.19,0x69757c],[0.084,0.197,0x414751],[0.081,0.201,0x2b333b],
    [0.078,0.201,0x4f5763],[0.067,0.19,0x495861],[0.056,0.188,0x37444c],
    [0.001,0.188,0x202831]
  ],56);
  lathe(brass,[
    [0.078,0.191,0x705126],[0.084,0.194,0xb5702c],[0.087,0.197,0xeba947],
    [0.0874,0.201,0xfcc36b],[0.0856,0.204,0xf6b84c],[0.082,0.205,0xdb9237],
    [0.079,0.204,0xe3a456],[0.077,0.198,0x99552c]
  ],56);
  lathe(brass,[
    [0.041,0.188,0x523023],[0.046,0.191,0xb17036],[0.047,0.193,0xe0a750],
    [0.042,0.197,0xc68938],[0.039,0.201,0x834822],[0.039,0.218,0xb97737],
    [0.042,0.222,0xf2b552],[0.043,0.226,0xf7ba68],[0.042,0.229,0xe6993c],
    [0.039,0.231,0xffc867],[0.034,0.231,0xd89640],[0.033,0.223,0x572d16]
  ],48);

  const radius = (a,y)=>0.0351+0.00053*cos(4*a+1)+0.00046*sin(7*a+y*28)
    +0.00068*sin(2*a+y*32);
  const rim = a=>0.363+0.0041*cos(3*a+0.87)+0.0032*sin(5*a)-0.0061*cos(a-0.26);
  const body = [
    [0.218,0xd39857],[0.231,0xe9b368],[0.24,0xf3cd82],
    [0.279,0xf1d598],[0.319,0xf8dca1],[0.34,0xffdc92],[0.355,0xffd587]
  ];
  patch(wax,72,body.length-1,(s,t,i,j)=>{
    const a=s*tau,y=j===body.length-1?rim(a)-0.004:body[j][0],r=radius(a,y);
    return V(sin(a)*r,y,depth+cos(a)*r);
  },(s,t,i,j)=>shade(body[j][1],0.973+0.035*cos(11*s*tau+2*t)));
  function run(a) {
    let length=0.008+0.0025*sin(4*a);
    for (const [center,w,h] of [
      [0.17,0.32,0.026],[0.73,0.21,0.078],[1.096,0.156,0.034],
      [2.26,0.224,0.051],[2.82,0.29,0.021],[4.082,0.21,0.059],[5.33,0.205,0.03]
    ]) {
      const q=abs(atan2(sin(a-center),cos(a-center)))/w;
      length += h*pow(max(0,1-pow(q,3.6)),0.92);
    }
    return length;
  }
  // One continuous melted rim and runnels, folded over into a shallow pool.
  const crust=[
    [1.0,-0.001,0xe5b577],[0.965,0.0022,0xffda88],[0.884,0.0041,0xffefc3],
    [0.70,0.0035,0xffefbc],[0.472,0.00248,0xffebb0],[0.29,0.0025,0xffe59f],
    [0.12,0.0028,0xffdf94],[0.04,0.0023,0xffe69e],[0,0.0001,0xfff1bc]
  ];
  patch(wax,168,crust.length-1,(s,t,i,j)=>{
    const a=tau*s,y=rim(a)-run(a)*crust[j][0];
    const b=a+0.016*sin(y*184)*(1-t);
    const r=radius(b,y)+crust[j][1];
    return V(sin(b)*r,y,depth+cos(b)*r);
  },(s,t,i,j)=>crust[j][2]);
  const top=[
    [1,1,0.0001,0xfff1bc],[0.946,0.98,0.0007,0xffeba7],
    [0.821,0.86,0,0xffd882],[0.7,0.43,0,0xf9ab3e],
    [0.58,0.01,0,0xf79227],[0.37,0.01,0.0004,0xffad3d],
    [0.16,0,0.0009,0xe28a22],[0.0001,0,0.001,0x965017]
  ];
  patch(wax,84,top.length-1,(s,t,i,j)=>{
    const a=s*tau,[k,f,e]=top[j],y=mix(0.347,rim(a),f);
    const r=radius(a,y)*k+(j===0?e:0);
    return V(sin(a)*r,y+(j===0?0:e),depth+cos(a)*r);
  },(s,t,i,j)=>top[j][3]);
  patch(wax,56,4,(s,t,i,j)=>{
    const a=tau*s, edge=0.058+0.007*cos(3*a+1)+0.006*sin(4*a)+0.003*cos(7*a);
    const r=mix(0.038,edge,[1,0.985,0.83,0.45,0][j]);
    return V(sin(a)*r,[0.187,0.191,0.193,0.192,0.193][j],depth+cos(a)*r);
  },(s,t)=>tint(0xdfa951,0xffdc8f,t));
  patch(wick,10,6,(s,t)=>{
    const a=tau*s;
    return V(0.002*sin(a)-0.003*t*t,0.347+0.022*t,depth+0.0018*cos(a)+0.0035*t);
  },(s,t)=>tint(0x211921,0xd1380a,pow(t,6)));
  finial(wick,V(-0.003,0.369,depth+0.0035),0.0019,0xaa2710);
  for(const [m,h,w] of [[core,0.045,0.0088],[flame,0.066,0.0133]]) {
    patch(m,28,24,(s,t)=>{
      const a=s*tau;
      const r=w*pow(max(0.0002,sin(PI*t)),0.6)*(1.47-1.285*t);
      const global=t*h/0.066;
      const bend=0.0036*sin(5*global)-0.010*global*global;
      return V(sin(a)*r-0.002+bend*0.51,0.36+h*t,depth+0.003+cos(a)*r*0.9-bend*0.61);
    },(s,t)=>m===core?tint(0xffb41b,0xfff6a6,t):tint(0xf54c03,0xffde4b,t));
  }

  for (const [m,geometries] of bins) {
    const mesh=new THREE.Mesh(mergeGeometries(geometries),m);
    mesh.name=m.name;
    out.add(mesh);
  }
  return out;
}
