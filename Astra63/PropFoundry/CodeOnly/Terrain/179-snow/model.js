import * as THREE from 'three';

// 눈덮인 바위. Weathered slate outcrop, approximately 2.4 by 1.8 m.
// XZ pivot under its centre. The underside of every lobe meets the ground at 0.
export const view = [.58,.407,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '눈덮인 바위';
  const v=(x,y,z)=>new THREE.Vector3(x,y,z), up=v(0,1,0);
  const {cos,sin,PI} = Math, tau=2*PI;
  const add=(a,b,t=1)=>a.clone().addScaledVector(b,t);
  const sub=(a,b)=>a.clone().sub(b), mix=(a,b,t)=>a.clone().lerp(b,t);
  const col=(a,s=1)=>new THREE.Color(a).multiplyScalar(s);
  const blend=(a,b,f)=>col(a).lerp(col(b),f);
  let seed=389471;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const batches=[];
  function material(name,roughness,metalness=0){
    const m={p:[],n:[],c:[],uv:[],material:new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness})};
    batches.push(m);
    return m;
  }
  const slate = material('Fractured blue slate and pale mineral seams',.84);
  const snow = material('Wind-packed snow with cool blue hollows',.87);
  const ice = material('Glacial meltwater icicles',.18,.1);

  const vertex=(p,c,n)=>({p,c:col(c),n});
  function tri(dst,a,b,c,out,smooth=0) {
    const normal=sub(b.p,a.p).cross(sub(c.p,a.p));
    if(normal.lengthSq()<1e-16) return;
    if(normal.dot(out)<0) { normal.negate(); [b,c]=[c,b]; }
    normal.normalize();
    for(const k of [a,b,c]) {
      const p=k.p,n=k.n ? mix(normal,k.n,smooth).normalize() : normal;
      dst.p.push(p.x,p.y,p.z);
      dst.c.push(k.c.r,k.c.g,k.c.b);
      dst.n.push(n.x,n.y,n.z);
      dst.uv.push(p.x+.64*p.z,p.y+.43*p.z);
    }
  }
  function strip(dst,a,b,smoothing=0){
    for(let j=0;j<a.length;j++){
      const k=(j+1)%a.length;
      const out=add(a[j].n,b[k].n);
      tri(dst,a[j],a[k],b[k],out,smoothing);
      tri(dst,a[j],b[k],b[j],out,smoothing);
    }
  }
  function lid(dst,r,p,c,d,smoothing=.4){
    const axis=v(0,d,0);
    const point=vertex(p,c,axis);
    for(let i=0;i<r.length;i++) tri(dst,r[i],r[(i+1)%r.length],point,axis,smoothing);
  }
  const radial=p=>v(p.x,0,p.z).normalize();

  // Each irregular stone has a broken shoulder, lip and a separate soft drift.
  function block(x,z,rx,rz,h,leanX,leanZ,slope,phase,points,thickness,base){
    const center=v(x,0,z), top=v(x+leanX,h,z+leanZ);
    const shape=[],knuckles=[];
    for(let i=0;i<points;i++) {
      const a=(i+.19*(rand()-.5))*tau/points+phase;
      const mag=.94+.135*rand();
      shape.push(v(Math.sign(sin(a))*Math.abs(sin(a))**.74*rx*mag,0,Math.sign(cos(a))*Math.abs(cos(a))**.74*rz*mag));
      knuckles.push({cut:rand(),up:rand()-.5,delta:rand()-.5,tilt:rand()-.5});
    }
    const plane=p=>slope*p.x+.085*p.z;
    const rings=[],boundary=[];
    // [height, horizontal scale, brightness, bias to upward normal]
    const zones=[[0,.94,.46,-.22],[.1,1.016,.68,-.05],[.39,1,.89,.04],[.449,.979,.76,.18],[.49,.99,1.03,.02],[.825,.846,1.01,.17],[.961,.794,.72,.43],[1,.684,.69,.77]];
    for(let row=0;row<zones.length;row++){
      const [e,size,light,bias]=zones[row];
      const ring=shape.map((dir,j)=>{
        const k=knuckles[j];
        const off=(row>1&&row<5 ? k.up*.208 : row===5?k.delta*.096:k.up*.045);
        const radius=size+(row===5?k.tilt*.069:row<4?k.delta*.08:0);
        const pos=add(mix(center,top,e),dir,radius);
        pos.y+=e?e*plane(dir)+h*off:0;
        const n=radial(dir);
        n.y=bias;
        if(row===6) boundary.push(sub(pos,top));
        const dark=blend(0x455274,base,.43+.54*e);
        const tint=blend(dark,0xb1aba0,Math.max(0,k.delta*.53+.07));
        return vertex(pos,col(tint,light*(1+k.tilt*.136)),n.normalize());
      });
      if(row) strip(slate,rings[row-1],ring,.18);
      rings.push(ring);
    }
    lid(slate,rings[0],center,0x343d53,-1);
    lid(slate,rings.at(-1),top,base,1);

    // Polygonal veins follow their actual host face rather than a flat decal.
    for(let j=0;j<points;j++){
      const k=(j+1)%points;
      for(let i=0;i<2;i++) {
        const row=i===0?4:1;
        const A=rings[row][j],B=rings[row][k],C=rings[row+1][k],D=rings[row+1][j];
        const normal=add(A.n,B.n).normalize();
        const vein=(a,b,c,t,u,s,color)=>{
          const point=(x,y)=>vertex(add(add(mix(a.p,b.p,x),sub(c.p,a.p),y),normal,.00085),color);
          tri(slate,point(.04,t),point(Math.min(u,1-t-.045),t*.85),point(.065,t+s),normal);
        };
        if(rand()>.52) vein(A,B,C,.19+.33*rand(),.76,.064,blend(base,0xb7c4d0,.21));
        if(rand()>.56) vein(C,D,A,.16+.21*rand(),.83,.055,blend(base,0x2e3951,.45));
      }
      // Deep V-shaped joint cutting up from the shoulder.
      if((j+1)%4===0) {
        const a=rings[4][j],b=rings[4][k],d=rings[5][k],c=rings[5][j];
        const n=add(a.n,b.n).normalize();
        const pt=(p,l)=>vertex(add(p,n,.001),l);
        const mid=mix(a.p,d.p,.53);
        tri(slate,pt(mix(a.p,b.p,.41),0x39435b),pt(mix(a.p,b.p,.55),0x323c56),pt(mid,0x4d5c74),n);
        tri(slate,pt(mix(c.p,d.p,.75),0x4c5b6b),pt(mix(a.p,d.p,.49),0x435168),pt(mix(a.p,d.p,.54),0x303850),n);
      }
    }

    // Round the snow independently from the hard planes below it.
    const loop=new THREE.CatmullRomCurve3(boundary,true,'catmullrom',.43);
    const count=points*5;
    const snowy=[];
    const depth=t=>.66+.24*cos(t*4+phase)+.13*sin(t*7+phase)+.41*Math.max(0,sin(9*t+phase))**4;
    const cloud=[
      [.75,-.34,-.13,0x6888a3],[.987,-.57,-.42,0x7ba5c1],
      [1.091,-.60,-.88,0x94bad5],[1.146,-.37,-.92,0xb0d0e3],
      [1.162,.016,-.63,0xbdd9e8],[1.145,.35,-.32,0xcde5ee],
      [1.078,.64,-.15,0xd7ecf3],[.953,.845,-.055,0xe4f1f4],
      [.718,.988,0,0xe6f2f5],[.445,1.075,0,0xe9f3f5],[.183,1.135,0,0xeaf4f7]
    ];
    for(const [r,y,drip,color] of cloud) {
      const ring=[];
      for(let j=0;j<count;j++){
        const t=tau*j/count;
        const offset=loop.getPoint(j/count);
        const d=depth(t);
        const p=add(top,offset,r*(1+.019*sin(5*t+phase)+.011*cos(t*11)));
        p.y+=thickness*(y+drip*(d-.47)+r*(.083*sin(3*t)+.06*cos(5*t+phase)));
        const roll=.5+.5*sin(t*3+4*r+phase);
        p.y+=thickness*.12*roll*Math.sin(Math.PI*Math.min(1,r));
        const c=col(blend(color,0x7fbce7,.045+.18*roll*r),.60+.087*roll);
        ring.push(vertex(p,c,radial(offset)));
      }
      snowy.push(ring);
    }
    for(let i=0;i<snowy.length;i++)for(let j=0;j<count;j++) {
      const a=sub(snowy[i][(j+1)%count].p,snowy[i][(j+count-1)%count].p);
      const b=sub(snowy[Math.min(i+1,snowy.length-1)][j].p,snowy[Math.max(i-1,0)][j].p);
      snowy[i][j].n=a.cross(b).normalize();
    }
    for(let i=1;i<snowy.length;i++) strip(snow,snowy[i-1],snowy[i],.952);
    lid(snow,snowy[0],add(top,up,-.35*thickness),0x7498b5,-1,.46);
    lid(snow,snowy.at(-1),add(top,up,thickness*1.13),0xb7c9d7,1,.91);
    return snowy[2];
  }

  const rim=block(-.155,-.132,.986,.791,1.275,-.1,-.025,-.203,.22,12,.205,0x718196);
  block(.695,-.08,.564,.662,.768,.018,-.041,-.195,-.05,10,.143,0x77879b);
  block(-.56,.449,.614,.388,.496,-.076,.012,.081,.09,10,.13,0x687990);
  block(.443,.498,.511,.339,.257,.019,.012,-.071,-.1,9,.089,0x68788a);
  block(.23,-.651,.636,.342,.536,-.058,-.026,-.21,.14,9,.128,0x68768b);

  function icicle(p,w,h){
    let past;
    for(const [t,r,c] of [[-.18,1.3,0x87b1cc],[.14,1,0x95cedf],[.57,.58,0x9cd3ec],[.98,.12,0xd0f4f7]]){
      const ring=[];
      for(let i=0;i<6;i++){
        const a=tau*i/6;
        const n=v(sin(a),-.17,cos(a)).normalize();
        const q=add(p,v(sin(a)*w*r+.006*t,-h*t,cos(a)*w*r+.014*t));
        ring.push(vertex(q,col(c,i===1?1.17:i===3?.71:.96),n));
      }
      if(past) strip(ice,past,ring,.05);
      else lid(ice,ring,add(p,up,.215*h),c,1);
      past=ring;
    }
    lid(ice,past,add(p,v(.006,-h,.014)),0xe7ffff,-1);
  }
  for(const [idx,w,h] of [[55,.036,.18],[56,.021,.116],[57,.028,.229],[1,.023,.113],[2,.031,.17]]) {
    icicle(add(rim[idx].p,up,.013),w,h);
  }
  for(const {p,c,n,uv,material} of batches) {
    const geo=new THREE.BufferGeometry();
    for(const [key,arr,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]]) geo.setAttribute(key,new THREE.Float32BufferAttribute(arr,size));
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=material.name;
    root.add(mesh);
  }
  return root;
}
