import * as THREE from 'three';

// 베어 낸 그루터기. Origin is the root collar at ground level. +Z is front.
export const view = [.48, .65, 1];
const {sin, cos, exp, PI, pow, floor, abs} = Math;
const V = (x,y,z) => new THREE.Vector3(x,y,z);
const C = (c,k=1) => (c.isColor ? c.clone() : new THREE.Color(c)).multiplyScalar(k);
const blend = (a,b,k) => C(a).lerp(C(b),k);
const lerp = (a,b,k) => a+(b-a)*k;
const mix = (a,b,t) => a.clone().lerp(b,t);
const TAU = PI*2;

// Smooth within a single carved plate. Separate grids leave crisp cut edges.
function build(root,name,roughness) {
  const pts=[], colors=[], uv=[], faces=[];
  function vertex(p,c,u,v) {
    pts.push(...p.toArray());
    colors.push(...C(c).toArray());
    uv.push(u,v);
    return pts.length/3-1;
  }
  function grid(nx,ny,sample,flip=false) {
    const start=pts.length/3;
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
      const [p,c] = sample(i/nx,j/ny,i,j);
      const a=vertex(p,c,i/nx,j/ny);
      if(i&&j){
        const b=a-1,d=b-nx-1,e=d+1;
        if(flip) faces.push(d,a,e,d,b,a);
        else faces.push(d,e,a,d,a,b);
      }
    }
    return start;
  }
  function cap(perimeter,p,c,ccw) {
    const n=perimeter.length;
    const m=vertex(p,c,.5,.5);
    const rim=perimeter.map(([q,col],i)=>vertex(q,col,.5+.5*sin(TAU*i/n),.5+.5*cos(TAU*i/n)));
    rim.forEach((a,i)=>{
      const b=rim[(i+1)%n];
      if(ccw) faces.push(m,a,b);
      else faces.push(m,b,a);
    });
  }
  function finish() {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(faces);
    g.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({name,roughness,vertexColors:true});
    const mesh=new THREE.Mesh(g,material);
    mesh.name=name;
    root.add(mesh);
  }
  return {grid,cap,finish};
}

const n=16;
const profile = [[0,-.017,.20],[.078,-.012,.29],[.18,.008,.87],[.29,.014,1.33],
  [.56,.017,.91],[.79,.011,.73],[.919,-.003,.45],[1,-.017,.20]];
const levels = [0,.028,.072,.138,.207,.31,.43,.54,.665,.787,.89,.96,.988,1];
const roots = [[.19,.264,.23],[1.29,.286,.24],[2.12,.174,.20],[3.19,.233,.31],
  [4.13,.284,.202],[5.07,.21,.22],[5.67,.151,.176]];
const cutY=(x,z)=>.551-.162*z+.046*x;
function ringAt(s,t) {
  const b=s*TAU/n;
  const a=b+.035*sin(5*b+4*t)+.018*cos(9*b+3*t)+.051*cos(2*b-3*t)+.085*t+.018*sin(7*b+11*t);
  let r=.293+.013*sin(3*a+t)+.015*cos(5*a+t)+.006*cos(9*a-3*t)+.06*(1-t)**2;
  for(const [phi,h,w] of roots){
    const bend=.088*sin(3*phi+t*6);
    const d=2*sin((a-phi-bend)*.5)/(w+.105*t);
    r+=h*exp(-d*d-8.7*pow(t,1.46));
  }
  return {a,r,dx:.026*t,dz:-.029*t};
}
function barkPoint(s,t,relief) {
  const {a,r,dx,dz}=ringAt(s,t);
  const radius=r+relief*(1+.39*sin(11*t+s*5.89))-(t===1?.008:t===0?.007:0);
  const x=dx+sin(a)*radius,z=dz+cos(a)*radius;
  return V(x,t*cutY(x,z),z);
}

function trunk(bark,marks) {
  const upper=[],lower=[],plates=[];
  for(let i=0;i<n;i++) {
    const base=blend(0x622f24,0xa05329,.54+.42*cos(11*i));
    const arr=levels.map(t=>profile.map(([u,h])=>barkPoint(i+u,t,h)));
    plates.push(arr);
    bark.grid(profile.length-1,levels.length-1,(u,v,k,j)=>{
      const t=levels[j];
      const p=arr[j][k];
      const light=.48+.42*t+.125*cos(9*t+i*3)+.092*sin(k*3.5+i+12*t)+.061*sin(24*t-3*i);
      let tint=blend(base,0xd6843e,.26*t+.1*sin(8*t+i)+.12);
      if(t<.28) tint=blend(tint,0x443831,.44*(1-t/.28));
      if(t>.94) tint=blend(tint,0xe9aa66,(t-.94)*5.6);
      return [p,C(tint,light*profile[k][2])];
    });
    for(let k=0;k<profile.length-1;k++){
      upper.push([arr.at(-1)[k],i+profile[k][0]]);
      lower.push([arr[0][k],0x4c2a1e]);
    }
  }
  bark.cap(lower,V(0,0,0),0x482820,false);

  // Interpolate the actual triangles on the buttresses, including their
  // angular deviations, so the checks and lichen follow the bark in relief.
  function on(s,t,offset) {
    const i=floor(s),u=s-i;
    const a=plates[(n+i%n)%n];
    const k=profile.findIndex(([f])=>f>u)-1;
    const j=levels.findIndex(f=>f>t)-1;
    const x=(u-profile[k][0])/(profile[k+1][0]-profile[k][0]);
    const y=(t-levels[j])/(levels[j+1]-levels[j]);
    const p=a[j][k].clone().multiplyScalar(1-Math.max(x,y)).addScaledVector(a[j+1][k+1],Math.min(x,y));
    p.addScaledVector(x>y?a[j][k+1]:a[j+1][k],abs(x-y));
    const {a:ang}=ringAt(s,t);
    return p.addScaledVector(V(sin(ang),.7*(1-t),cos(ang)),offset);
  }
  for(let i=0;i<n;i++) {
    for(let j=0;j<6;j++){
      const k=i*11+j*5.23;
      const center=.23+j*.112+.03*sin(k), bottom=.042+.59*(.5+.5*cos(k*1.67));
      const len=(.966-bottom)*(.44+.39*cos(k*.41));
      const wide=.014+.027*(.5+.5*cos(k));
      const ink=j%3===0?0xb96735:0x532a20;
      marks.grid(2,14,(u,v,x)=>{
        const s=i+center+.042*cos(v*5+k)+.014*sin(v*12+k);
        const t=bottom+v*len;
        const d=(u-.5)*2*wide*(.04+sin(v*PI));
        return [on(s+d,t,.0018),x===2?C(ink,1.31):C(ink,.84+.17*v)];
      });
    }
  }
  // Scars from pruned branches, with raised callus wood.
  for(const [i,h,w,l] of [[15.49,.646,.412,.157],[6.49,.466,.335,.139],[10.41,.758,.23,.078]]) {
    const relief=[[1,.0005,0x61331f],[.87,.006,0x8e482c],[.76,.012,0xd78a45],
      [.59,.013,0xa65a2f],[.46,.009,0x5c2e21],[.34,.011,0xc67a42],[.19,.007,0x4c2c21],[.001,.006,0x341e17]];
    marks.grid(19,relief.length-1,(u,v,k,j)=>{
      const a=u*TAU;
      const [r,d,c]=relief[j];
      const x=i+r*w*(sin(a)+.14*cos(a))* (.85+.14*cos(a))+.06*(1-r);
      const y=h+r*l*(cos(a)+.17*cos(2*a))-.016*(1-r);
      return [on(x,y,d+.001),C(c,.8+.24*cos(a))];
    },true);
  }
  return {upper,on};
}

function endgrain(wood,upper) {
  const pith=V(-.016,0,-.011);
  pith.y=cutY(pith.x,pith.z);
  const samples=upper.map(([p,s])=>{
    const {a,r,dx,dz}=ringAt(s,1);
    const x=dx+(r-.036)*sin(a),z=dz+(r-.036)*cos(a);
    return {p,a,q:V(x,cutY(x,z),z)};
  });
  const rings=[[1,0x8c4824],[.993,0xeeb369],[.966,0xffcf85],[.943,0xf5ba68]];
  const radii=[.92,.865,.784,.741,.639,.565,.498,.423,.316,.243,.164,.086];
  for(const [i,r] of radii.entries()){
    const heart=i<3?0xf1b66a:i<8?0xe6a352:0xcd8546;
    rings.push([r+.011,heart],[r,0x9a4f2b],[r-.009,0xba7139],[r-.018,0xf2b76a]);
  }
  rings.push([.03,0xc98543]);
  const core=[];
  wood.grid(upper.length,rings.length+2,(u,v,k,j)=>{
    const {a,p,q}=samples[k%samples.length];
    const warmth=.97+.07*cos(4*a)+.055*sin(8*a+.2*j)+.028*sin(12*a-1.2*j);
    if(j<3) return [mix(p,q,[0,.33,.78][j]),C([0x66381c,0x995832,0x804023][j],warmth)];
    const [r,c]=rings[j-3];
    const wave=sin(r*PI)*(.017*sin(3*a+6*r)+.012*cos(6*a-8*r)+.009*sin(11*a+4*r));
    const f=mix(pith,q,r+wave);
    const variation=(.5+.5*sin(4*a+.6*j))*(j%4===0?.19:.05);
    const tint=C(blend(c,0xe6a460,variation),warmth*(.49+.11*r));
    if(j===rings.length+2&&k<upper.length) core.push([f,tint]);
    return [f,tint];
  });
  wood.cap(core,pith,0x7f4423,true);
  // Split checks exposed by the saw. The thin golden lip catches light.
  function split(start,end,w,seed) {
    const d=end.clone().sub(start).normalize(),normal=V(d.z,0,-d.x);
    wood.grid(3,8,(u,v,k,j)=>{
      const t=(1-v)**.89;
      const wav=(sin(seed+j*1.47)+.54*sin(seed+j*3.37))*sin(v*PI)*.006;
      const x=wav+w*[1,.59,-.6,-1.05][k]*(t+.03);
      const q=mix(start,end,v).addScaledVector(normal,x);
      q.y=cutY(q.x,q.z)+.0018+seed*.00006;
      return [q,[0xf6b561,0x4b2718,0x6f3821,0xffcb76][k]];
    });
  }
  for(const [f,t,w] of [[0,.21,.016],[2,.64,.009],[3,.88,.007],[5,.38,.013],
    [7,.73,.012],[8,.89,.007],[10,.43,.013],[12,.84,.008],[13,.66,.009],[15,.82,.007]]) {
    const {p}=samples[f*(profile.length-1)];
    const tip=mix(pith,p,t);
    split(p,tip,w,f);
    if(t<.6){
      const {q}=samples[(f+1)*(profile.length-1)];
      split(mix(p,tip,.44),mix(pith,q,t+.12),w*.42,f+1);
    }
  }
}

function mossBanks(moss,on) {
  for(const [a,len,h] of [[.32,2.38,.35],[4.37,2.23,.147],[8.38,3.17,.251],[12.14,2.21,.28]]) {
    const m=Math.ceil(len*24);
    function bank(s){
      return .022+h*(.61+.22*sin(11*s+a)+.096*cos(24*s)+.075*sin(47*s+a))*sin(PI*s)**.43;
    }
    const border=[[0,.003,0x293225],[.1,.011,0x384528],[.26,.015,0x415324],[.59,.016,0x516329],[.81,.014,0x667831],
      [.95,.009,0x9ca540],[1,.0005,0x414f24]];
    moss.grid(m,border.length-1,(u,v,k,j)=>{
      const [t,d,c]=border[j],s=a+len*u;
      const wiggle=.76+.19*sin(17*u+a)+.15*cos(47*u)+.12*cos(6*s+3*j);
      const point=on(s,lerp(0,bank(u),t),d*(.24+.76*sin(PI*u))*wiggle);
      if(!j) point.y=0;
      return [point,C(c,wiggle)];
    });
    for(let i=0;i<16;i++){
      const u=.1+.82*((i*.618)%1),s=a+u*len;
      const t=bank(u)+.031+.036*cos(4*i);
      const r=.023+.017*(1+cos(8*i));
      moss.grid(8,3,(z,v)=>{
        const ang=TAU*z,scale=.04+.96*(1-v);
        return [on(s+scale*r*sin(ang),t+scale*r*.21*cos(ang),.002+v*.004),
          blend(0x4f6429,0x9f9f43,v)];
      },true);
    }
  }
}

export function createProp(){
  const root=new THREE.Group();
  root.name='베어 낸 그루터기';
  const bark=build(root,'Fluted russet bark',.86);
  const marks=build(root,'Branch scars and weather checks',.8);
  const wood=build(root,'Honey-coloured sawn heartwood and sapwood',.75);
  const moss=build(root,'Olive cushion moss',.93);
  const {upper,on}=trunk(bark,marks);
  endgrain(wood,upper);
  mossBanks(moss,on);
  [bark,marks,wood,moss].forEach(b=>b.finish());
  return root;
}
