import * as THREE from 'three';

// 에델바이스 군락 · Leontopodium alpinum
// A connected mat of basal rosettes, measured here in centimetres.
export const view = [0.34,0.58,1];

export function createProp() {
  const group=new THREE.Group();
  group.name='에델바이스 군락';
  group.scale.setScalar(0.01);
  const {PI,sin,cos,abs,min,max,sqrt,pow}=Math;
  const tau=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0);
  const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const mix=THREE.MathUtils.lerp;
  let state=49825;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+rand()*(b-a);
  const direction=a=>V(sin(a),0,cos(a));
  const point=(base,...vectors)=>{
    const out=base.clone();
    for(let i=0;i<vectors.length;i+=2)out.addScaledVector(vectors[i],vectors[i+1]);
    return out;
  };
  function axes(axis) {
    const right=V(1,0,0).addScaledVector(axis,-axis.x).normalize();
    return [right,axis.clone().cross(right).normalize()];
  }
  const turn=([x,y],angle)=>x.clone().multiplyScalar(cos(angle)).addScaledVector(y,sin(angle));

  function batch(name,thin,roughness) {
    const xyz=[],tints=[],uv=[],weights=[],indices=[];
    function vertex(p,color,u,v,weight) {
      xyz.push(p.x,p.y,p.z);
      tints.push(color.r,color.g,color.b);
      uv.push(u,v);
      return weights.push(weight)-1;
    }
    function tri(a,b,c) {indices.push(a,b,c);}
    function grid(cols,rows,map,closed=false) {
      const start=weights.length;
      const stride=closed?cols:cols+1;
      for(let j=0;j<=rows;j++) {
        for(let i=0;i<stride;i++) {
          const u=i/cols,v=j/rows;
          const [p,c,w]=map(u,v,i,j);
          vertex(p,c,u,v,w);
        }
      }
      for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
        const a=start+stride*j+i,b=start+stride*j+(i+1)%stride;
        tri(a,b,a+stride);tri(a+stride,b,b+stride);
      }
    }
    function finish() {
      const g=new THREE.BufferGeometry();
      for(const [key,arr,size] of [['position',xyz,3],['color',tints,3],['uv',uv,2],['windWeight',weights,1]]) {
        g.setAttribute(key,new THREE.Float32BufferAttribute(arr,size));
      }
      g.setIndex(indices);
      g.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({
        vertexColors:true,roughness,side:thin?THREE.DoubleSide:THREE.FrontSide
      });
      mat.name=name;
      const obj=new THREE.Mesh(g,mat);
      obj.name=name;
      group.add(obj);
    }
    return {vertex,tri,grid,finish};
  }
  const foliage=batch('Silver sage leaves and ridged midribs',true,0.88);
  const stem=batch('Felted pale green shoots',false,0.94);
  const bracts=batch('Ivory woolly star bracts',true,0.99);
  const disks=batch('Ochre and citron button florets',false,0.87);

  // Blades share a narrow central fold. Changing the local profile gives
  // the low spreading leaves, ascending stem leaves and the flower stars.
  function leaf(base,out,n,L,halfWidth,rise,bow,curl,tilt,w,kind,juvenile=0) {
    const flower=kind>=2;
    const sheet=flower?bracts:foliage;
    const side=out.clone().cross(n).normalize();
    const lean=range(-0.17,0.17),phase=rand()*tau;
    const sunniness=rand();
    const exposure=range(0.81,1.04);
    const tipW=flower?mix(w,1,kind===2?1:0.77):mix(w,0.97,range(0.48,0.84));
    const colors=flower?[
      C(0x515838), C(0x778563), C(0x949d9c),C(0xadafaf), C(0xbdbcb1),C(0xc9c3ae),C(0xdad3b8)
    ]:[
      C(0x1c3929),C(0x2a4c38),C(0x396548),C(0x518060),C(0x65916a),C(0x8eaa79),C(0xb4be88)
    ];
    const tones=colors.map((c,j)=>{
      const t=j/6;
      if(flower) {
        c.lerp(C(0x899cb0),0.35*(1-sunniness)*t);
        c.lerp(C(0xd4ceb6),0.24*t+0.26*(kind-2));
        c.lerp(C(0x92a87d),juvenile*0.34);
        c.multiplyScalar(0.6+0.14*(kind-2));
      } else {
        c.lerp(C(0x328477),0.33*(1-sunniness)*t);
        c.lerp(C(0xb6bf7b),0.24*sunniness*t);
        if(kind===1)c.lerp(C(0xa2b39a),0.035+0.28*t);
        c.multiplyScalar(0.75);
      }
      return c.multiplyScalar(exposure);
    });
    const widths=flower?[0.24,0.68,0.94,1,0.76,0.33,0.009]:[0.16,0.44,0.75,1,0.94,0.57,0.025];
    const levels=[0,0.15,0.35,0.56,0.774,0.926,1];
    const proj=t=>L*((1-juvenile*0.32)*t+0.14*bow*sin(t*PI));
    function at(t,z,span) {
      const height=L*(rise*t+bow*sin(PI*t)+curl*pow(t,3.5));
      const rib=abs(z)*span*(flower?0.18:0.35);
      const twist=span*z*(0.13*sin(phase+4*t)+tilt*(0.22+t));
      const fringe=span*0.044*sin(17*t+z*1.84+phase);
      const across=z*span*(1+0.1*z*cos(phase+2.17*t));
      return point(base,out,proj(t),n,height+rib+twist+fringe,
        side,across+L*lean*t*t);
    }
    const shadows=flower?[0.93,0.91,1.09,0.95,1.07]:[0.87,0.84,1.22,1.03,1.18];
    sheet.grid(4,6,(u,v,i,j)=>{
      const t=levels[j], z=[-1,-0.18,0,0.23,1][i];
      const p=at(t,z,widths[j]*halfWidth);
      const k=shadows[i]*(1+0.054*sin(j*1.61+phase+i*0.69));
      const tone=C(tones[j],k);
      if(flower&&abs(z)===1)tone.lerp(C(0xb4b7bb),0.27+0.13*sin(t*PI));
      if(!flower&&i===2)tone.lerp(C(0xc3cc96),0.18*sin(PI*t));
      if(!flower&&i===4)tone.lerp(C(0xb4c4a3),0.13*t);
      return [p,tone,mix(w,tipW,pow(t,1.45))];
    });
    // Fine, short wisps of felt at the white margins, on the outside of
    // each tuft. They follow the blade's wind weights rather than the stem.
    if(flower) for(let j=2;j<=4;j++) for(const s of [-1,1]) {
      const t=range(0.08,0.9);
      const a=at(levels[j],s,halfWidth*widths[j]);
      const b=at(levels[j+1],s,halfWidth*widths[j+1]);
      const c=a.clone().lerp(b,t);
      const tip=point(c,side,s*range(0.033,0.078),n,range(0.029,0.068),out,0.055);
      const weight=mix(w,tipW,pow(mix(levels[j],levels[j+1],t),1.45));
      sheet.tri(
        sheet.vertex(a.clone().lerp(b,t-0.08),tones[j],0,0,weight),
        sheet.vertex(a.clone().lerp(b,t+0.08),tones[j],1,0,weight),
        sheet.vertex(tip,C(0xd2c6b1),0.5,1,weight));
    }
  }

  // A capitulum is a raised cushion of minute yellow tubular flowers with
  // a ruff of green involucre scales. Several make up each visible cluster.
  function button(base,n,r,w,age,high) {
    const frame=axes(n),spin=rand()*tau;
    const table=[
      [0.57,-0.10,0x3d5128],[0.94,0.28,0x626528],[1,0.76,0x73772a],
      [0.89,1.01,0xa1601d],[0.64,1.13,0xc9982f],[0.003,1.17,0xbb781e]
    ];
    disks.grid(8,table.length-1,(u,v,i,j)=>{
      const [width,h,c]=table[j];
      const angle=u*tau+spin;
      const p=point(base,n,(h+high+(j===2?0.089*cos(4*angle):0))*r,
        turn(frame,angle),r*width*(1+0.057*sin(3*angle)));
      const color=C(c,0.9+0.146*sin(2.6*i+j*0.76)).lerp(C(0xa8b350),age*0.39);
      return [p,color,w];
    },true);
    for(let j=0;j<6;j++) {
      const a=spin+j*tau/5;
      const origin=point(base,n,(high+1.08)*r,turn(frame,a),j<5?0.57*r:0);
      const h=r*range(0.19,0.37);
      const tone=C(j===5?0xe8b32c:0xffcd4b,range(0.65,0.91));
      const low=C(0xa66a18).lerp(C(0xb1af33),age);
      const top=disks.vertex(point(origin,n,h),tone,0.5,1,w);
      const skirt=[];
      for(let k=0;k<5;k++)skirt.push(disks.vertex(point(origin,turn(frame,a+k*tau/5),0.29*r),
        k%2===1?C(0xf09c20):low,k/5,0,w));
      for(let k=0;k<5;k++)disks.tri(skirt[k],skirt[(k+1)%5],top);
    }
  }
  function star(base,n,R,w,juvenile,buttons) {
    const frame=axes(n),phase=range(-0.48,0.49);
    const count=juvenile>0.65?7:9;
    const lengths=[0.93,0.76,1.04,0.87,0.69,1.01,0.82,0.91,0.74];
    // The woolly bracts are an irregular pair of overlapping whorls,
    // distinct from the warm ochre disks sitting in their common nest.
    for(let row=0;row<2;row++) {
      const total=row===0?count:5;
      for(let i=0;i<total;i++) {
        const angle=phase+(i+0.37*row)*tau/total+range(-0.117,0.117);
        const length=R*(row?range(0.52,0.74):lengths[i]*range(0.94,1.06));
        const rise=range(0.045,0.205)+0.17*row+juvenile*0.14;
        const curl=range(-0.29,0.018)+juvenile*0.56;
        leaf(point(base,n,R*(-0.017+row*0.059)),turn(frame,angle),n,length,
          R*range(0.135,0.185)*(1-row*0.18),rise,range(0.019,0.099),curl,range(-0.25,0.25),
          w,2+row,juvenile);
      }
    }
    // The pale felted calyx joins the shoot to the centre of the flower.
    stem.grid(10,4,(u,v,i,j)=>{
      const [width,depth,c]=[[0.051,-0.107,0x68825f],[0.177,-0.04,0x95a17b],
        [0.274,0.05,0x929c7c],[0.249,0.139,0x9a9858],[0.005,0.165,0x7c803a]][j];
      return [point(base,turn(frame,tau*u),R*width,n,R*depth),C(c),w];
    },true);
    const center=point(base,n,0.119*R);
    button(center,n,0.136*R,w,juvenile,0.16);
    for(let j=0;j<buttons;j++) {
      const a=phase+tau*j/buttons+range(-0.064,0.064), out=turn(frame,a);
      const axis=point(n,out,range(0.12,0.21)).normalize();
      const disk=point(center,out,R*range(0.198,0.218),n,range(-0.018,0.017)*R);
      button(disk,axis,R*range(0.104,0.119),w,juvenile,range(-0.085,0.08));
    }
  }
  // An old central rosette, flowering side shoots and two young star heads.
  const shoots=[
    [[0,0],[-0.22,17.21,-1.22],[0.14,0.736,0.692],3.91,0,6],
    [[-4.34,0.38],[-6.51,12.94,1.21],[-0.22,0.755,0.64],3.41,0.05,5],
    [[3.34,-1.34],[6.22,13.99,-1.83],[0.55,0.721,0.489],3.32,0.04,5],
    [[-1.48,2.25],[-0.59,11.04,4.93],[0.27,0.64,0.795],3.03,0,5],
    [[3.72,1.46],[6.67,8.93,3.61],[0.55,0.747,0.476],2.56,0.35,5],
    [[-3.98,-1.68],[-7.58,15.38,-4.46],[-0.46,0.839,0.37],2.18,0.61,4]
  ];
  for(let index=0;index<shoots.length;index++) {
    const [[x,z],flower,dir,R,young,buttons]=shoots[index];
    const base=V(x,0,z),top=V(...flower),n=V(...dir).normalize();
    const height=top.y,stemR=0.076+R*0.024;
    const endW=0.39+0.39*height/18;
    const w=t=>endW*pow(t,1.46);
    const phase=rand()*tau;
    const stalk=new THREE.CubicBezierCurve3(
      base,
      point(base,Y,height*0.3,direction(phase),1.86),
      point(top,n,-2.64,Y,-height*0.21,direction(phase+1.16),0.95),
      top);
    const frames=Array.from({length:12},(_,j)=>axes(stalk.getTangent(j/11)));
    stem.grid(7,11,(u,t,i,j)=>{
      const a=tau*u+phase;
      const r=stemR*(1.27-0.59*t+0.62*pow(t,7))*(1+0.035*cos(3*a));
      const p=point(stalk.getPoint(t),turn(frames[j],a),r);
      if(j===0)p.y=0;
      const color=C(0x325138).lerp(C(0xc3ceaf),pow(t,0.81));
      color.multiplyScalar(0.893+0.16*cos(a*3)+0.085*sin(a+7*t));
      return [p,color,w(t)];
    },true);
    const count=index===0?12:8;
    for(let j=0;j<count;j++) {
      const q=j/count;
      const out=direction(phase+j*2.4+range(-0.24,0.24));
      const L=range(4.43,7.64)*(1-0.44*q);
      const elev=0.37+0.88*q+range(-0.08,0.18);
      const curl=range(-0.39,-0.146)*(1-0.73*q);
      const start=point(base,Y,0.07+0.27*q);
      leaf(start,out,Y,L,L*range(0.089,0.159),elev,range(0.18,0.34),
        max(-elev+0.061,curl),range(-0.46,0.49),0,0);
    }
    const nodes=height>13?8:6;
    for(let j=0;j<nodes;j++) {
      const q=j/(nodes-1), t=0.15+0.694*q+range(-0.016,0.016);
      const a=phase+2.42*j+range(-0.19,0.19);
      const out=direction(a);
      const L=(4.33-2.36*q)*range(0.82,1.19);
      leaf(stalk.getPoint(t),out,Y,L,L*range(0.147,0.205),range(0.57,1.1),
        range(0.046,0.27),range(-0.24,0.14),range(-0.52,0.5),w(t),1);
    }
    star(top,n,R,endW,young,buttons);
  }
  // Short low leaves at the out-facing parts of the mat, bent by older growth.
  for(const [index,a,size] of [
    [3,-0.86,4.2],[3,0.77,4.08],[4,-0.84,4.46],[4,1.37,3.84],
    [1,-1.23,4.13],[1,0.05,4.05],[5,3.72,3.99],[2,2.62,4.35]
  ]) {
    const [x,z]=shoots[index][0];
    leaf(V(x,0.086,z),direction(a),Y,size,size*0.168,0.265,0.167,-0.212,0.17,0,0);
  }
  foliage.finish();stem.finish();bracts.finish();disks.finish();
  return group;
}
