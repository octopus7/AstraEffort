import * as THREE from 'three';

// 기와 끝 처마 — a full eaves-to-ridge pitch. Repeat every 4 m along X.
// Eave faces +Z, cut at -Z meets the ridge. The horizontal run is 4 m,
// rising 4 / sqrt(3) m at 30 degrees. Set the lowest rafter tips at y=0.
export const view = [0.53, 0.186, 1];

export function createProp() {
  const roof = new THREE.Group();
  roof.name='기와 끝 처마';
  const {PI,cos,sin,sqrt}=Math;
  const tau=2*PI;
  const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const C=c=>new THREE.Color(c);
  const light=(c,k)=>c.clone().multiplyScalar(k);
  let seed=2678;
  function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const batches=[];
  function surface(name,roughness,metalness=0) {
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,name,roughness,metalness});
    const p=[],uv=[],rgb=[];
    const m={mat,p,uv,rgb};
    batches.push(m);
    return m;
  }
  const tiles=surface('Kiln-fired blue grey barrel and pan tiles',0.47,0.08);
  const ends=surface('Smoke glazed tile end reliefs',0.44,0.1);
  const timber=surface('Dark oiled oak rafters and fascia',0.68);
  const cuts=surface('Fresh oak end grain',0.74);
  const fill=surface('Warm limewashed soffit boards',0.86);
  const shadow=surface('Dark bedding and kiln seams',0.82);
  const pin=surface('Old forged fasteners',0.49,0.65);
  // Soft mineral streaks run down the pitch. A second wash follows the
  // fibres in the timber. Both are neutral overlays on the vertex paint.
  function wash(wood) {
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=c.height=512;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#f8f6f5';
    ctx.fillRect(0,0,512,512);
    for(let i=0;i<1450;i++) {
      const x=noise()*512,y=noise()*512;
      const length=noise()*(wood?132:72)+6;
      const radius=wood?0.4+1.4*noise():i<110?13+8*noise():0.4+noise()*2.9;
      const drift=noise()*(wood?4:7)-2;
      ctx.fillStyle=wood?'#753b25':noise()<0.28?'#74532c':'#162c45';
      ctx.globalAlpha=(0.03+0.095*noise())*(radius>10?0.58:1);
      for(const dy of [0,-512]) for(const dx of [0,x<24?512:-512]) {
        const u=x+dx,v=y+dy;
        if(u<-40||u>550||v<-150) continue;
        ctx.beginPath();ctx.moveTo(u,v);
        ctx.lineTo(u+radius,v+length*0.25);
        ctx.lineTo(u+drift+radius*0.4,v+length*0.81);
        ctx.lineTo(u+drift,v+length);
        ctx.lineTo(u+drift-radius,v+length*0.75);
        ctx.lineTo(u-radius*0.61,v+length*0.32);
        ctx.closePath();ctx.fill();
      }
    }
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.name=wood?'Oak grain':'Kiln mineral wash';
    map.anisotropy=4;
    return map;
  }
  tiles.mat.map=wash(false);
  timber.mat.map=wash(true);
  function tri(m,a,b,c,A,B=A,D=A) {
    const u=b[1]-a[1],v=b[2]-a[2],w=c[1]-a[1],r=c[2]-a[2];
    const ix=b[0]-a[0],jx=c[0]-a[0];
    const x=Math.abs(u*r-v*w),y=Math.abs(v*jx-r*ix),z=Math.abs(ix*w-u*jx);
    if(Math.max(x,y,z)<1e-10) return;
    const s=x>y&&x>z?2:0,t=y>z&&y>=x?2:1;
    for(const point of [a,b,c]) {
      m.p.push(...point);
      if(m===tiles) m.uv.push(point[0]*0.63,point[2]*0.53);
      else if(m===timber) m.uv.push(point[s]*1.27,point[t]*0.83);
      else m.uv.push(point[s],point[t]);
    }
    m.rgb.push(A.r,A.g,A.b,B.r,B.g,B.b,D.r,D.g,D.b);
  }
  function quad(m,a,b,c,d,A,B=A,D=A,E=A) {
    tri(m,a,b,c,A,B,D);
    tri(m,a,c,d,A,D,E);
  }
  function band(m,a,b,ca,cb=ca) {
    for(let j=0;j<a.length;j++) {
      const k=(j+1)%a.length;
      quad(m,a[j],a[k],b[k],b[j],ca,ca,cb,cb);
    }
  }
  const h=s=>0.34+s/sqrt(3);
  const at=(x,s,height)=>[x,h(s)+height,2-s];
  const palette=[0x465974,0x485d75,0x4b6074,0x586a81,0x45576c,0x4d6079,0x4a606d];
  const slate=()=>C(palette[Math.floor(noise()*palette.length)]);
  const charcoal=C(0x303948);

  // Barrel tiles and shallow pans share the height of their boundary
  // vertices. Half pans at the two side cuts make a whole pan when joined.
  const pitch=0.4,radius=0.103;
  const first=0.093, rows=11;
  function courses(section,barrel) {
    const w=section.length;
    for(let course=0;course<rows;course++) {
      const s=first+(4-first)*course/rows, next=first+(4-first)*(course+1)/rows;
      const hue=slate().multiplyScalar((0.94+0.1*noise())*(barrel?1.16:0.79));
      const rings=[[s,0,0.31],[s,0.023,0.61],[s+0.013,0.036,1.38],
        [s+0.031,0.033,1.075],[next-0.038,0.004,0.85],[next,0,0.42]];
      let prev,olds;
      for(let i=0;i<rings.length;i++){
        const [t,lift,value]=rings[i];
        const edge=section.map(([x,y])=>at(x,t,y+lift));
        const colors=section.map(([x,y])=>{
          const tint=barrel?0.53+4.2*y:1.02-8.4*y;
          const glaze=0.97+0.035*sin(x*46+t*2.2)+0.04*noise();
          return light(hue,value*tint*glaze);
        });
        if(prev) for(let j=0;j<w-1;j++){
          quad(tiles,prev[j],prev[j+1],edge[j+1],edge[j],
            olds[j],olds[j+1],colors[j+1],colors[j]);
        }
        prev=edge; olds=colors;
      }
    }
    for(const t of [first,4]) {
      for(let j=0;j<w-1;j++){
        const [x,y]=section[j],[X,Y]=section[j+1];
        const face=[at(x,t,-0.044),at(X,t,-0.044),at(X,t,Y),at(x,t,y)];
        if(t===4) face.reverse();
        quad(shadow,...face,charcoal);
      }
    }
  }
  for(let i=0;i<10;i++) {
    const center=-1.8+i*pitch;
    courses(arr(9,k=>[center-radius*cos(k*PI/8),0.034+0.115*sin(k*PI/8)]),true);
  }
  for(let i=0;i<=10;i++) {
    const center=-2+i*pitch;
    const sec=arr(7,k=>[center+(k-3)*(pitch/2-radius)/3,0.005*(k-3)**2-0.011]);
    courses(i===0?sec.slice(3):i===10?sec.slice(0,4):sec,false);
  }
  for(const x of [-2,2]) for(let i=0;i<rows;i++) {
    const s=first+(4-first)*i/rows, next=first+(4-first)*(i+1)/rows;
    const profile=[[s,0.012],[s+0.013,0.025],[s+0.031,0.022],[next-0.038,-0.007],[next,-0.011]];
    for(let j=0;j<4;j++){
      const [a,l]=profile[j],[b,m]=profile[j+1];
      const pts=[at(x,a,-0.044),at(x,b,-0.044),at(x,b,m),at(x,a,l)];
      quad(tiles,...(x>0?pts:pts.reverse()),C(0x435369));
    }
  }

  // The beam cross section is a chamfered rectangle in the slope plane.
  // Both ends are cut flush with the module's X boundaries.
  function beam(m,s0,s1,lo,hi,bevel,color) {
    const r=bevel;
    const path=[[s0,lo+r],[s0+r,lo],[s1-r,lo],[s1,lo+r],
      [s1,hi-r],[s1-r,hi],[s0+r,hi],[s0,hi-r]];
    const left=path.map(([s,t])=>at(-2,s,t));
    const right=path.map(([s,t])=>at(2,s,t));
    const mid=s0+(s1-s0)/2;
    const A=at(-2,mid,(lo+hi)/2),B=at(2,mid,(lo+hi)/2);
    for(let i=0;i<8;i++) {
      const j=(i+1)%8;
      const a=light(color,[0.86,0.78,0.8,0.79,0.94,1,1.12,1][i]);
      quad(m,left[i],left[j],right[j],right[i],a);
      tri(m,A,left[j],left[i],light(color,0.88));
      tri(m,B,right[i],right[j],light(color,0.91));
    }
  }
  beam(shadow,first,4,-0.076,-0.043,0.004,C(0x302f36));
  for(let i=0;i<12;i++){
    const s0=0.22+3.78*i/12,s1=0.22+3.78*(i+1)/12;
    beam(fill,s0,s1,-0.175,-0.073,0.009,light(C(0xd9be94),0.96+noise()*0.08));
  }
  beam(timber,0.112,0.242,-0.188,-0.061,0.011,C(0x8a4b31));
  beam(timber,0.119,0.278,-0.212,-0.164,0.009,C(0x613326));
  beam(timber,0.097,0.216,-0.125,-0.093,0.006,C(0xb27242));
  for(const s of [1.15,3.36]) beam(timber,s,s+0.22,-0.664,-0.441,0.019,C(0x844531));

  function circle(x,y,s,r,n,sy=1,phase=0) {
    return arr(n,k=>[x+r*cos(k*tau/n+phase),y+r*sy*sin(k*tau/n+phase),2-s]);
  }
  function disk(m,x,y,s,r,n,c) {
    const pts=circle(x,y,s,r,n);
    for(let k=0;k<n;k++) tri(m,[x,y,2-s],pts[k],pts[(k+1)%n],c);
  }
  // A turned tile stopper with the traditional, low-relief petals stamped
  // in the clay. The circular face stands plumb at the end of each barrel.
  function stopper(x) {
    const y=h(first)+0.026;
    const base=slate(),n=18;
    const section=[[0.133,0.104,0.58],[0.061,0.12,0.84],[0.014,0.123,0.96],
      [0,0.111,1.27],[0,0.095,1.13],[0.012,0.086,0.83],[0.017,0.078,0.64]];
    let prior,old;
    for(const [s,r,v] of section) {
      const path=circle(x,y,s,r,n);
      const col=light(base,v);
      if(prior) band(ends,prior,path,old,col);
      prior=path; old=col;
    }
    disk(ends,x,y,0.017,0.078,n,old);
    for(let i=0;i<6;i++){
      const a=i*tau/6+PI/6;
      function petal(u,v,z) {return [x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,2-z];}
      const path=[[0.019,0],[0.045,-0.017],[0.059,-0.013],[0.071,0],[0.059,0.013],[0.045,0.017]];
      const ridge=petal(0.047,0,0.003);
      const points=path.map(p=>petal(...p,0.017));
      for(let j=0;j<6;j++){
        const k=(j+1)%6;
        tri(ends,points[j],points[k],ridge,light(base,0.91),light(base,1.06),light(base,1.49));
      }
    }
    band(ends,circle(x,y,0.017,0.022,9),circle(x,y,0.004,0.015,9),old,light(base,1.34));
    disk(ends,x,y,0.004,0.015,9,light(base,1.4));
  }
  for(let i=0;i<10;i++) stopper(-1.8+i*pitch);
  // Scalloped drip edge suspended below the shallow tile channels.
  for(let i=0;i<=10;i++) {
    const x=-2+i*pitch;
    const q0=i===0?3:0, q1=i===10?3:6;
    const hue=slate().multiplyScalar(0.89);
    let prev,prevColor;
    const path=[[0.115,-0.074,0.49],[0.078,-0.074,0.7],[0.063,-0.067,1.12],
      [0.063,-0.056,1.03],[0.07,-0.049,0.69],[0.071,-0.015,0.88],[0.077,0,1.12],[0.107,0,1]];
    for(const [s,d,v] of path) {
      const row=arr(q1-q0+1,j=>{
        const l=(j+q0-3)/3;
        return [x+l*0.122,h(first)-0.006+0.041*l*l+d,2-s];
      });
      const col=light(hue,v);
      if(prev) for(let j=0;j<row.length-1;j++)
        quad(tiles,prev[j],prev[j+1],row[j+1],row[j],prevColor,prevColor,col,col);
      prev=row;prevColor=col;
    }
  }

  function rafter(x,i) {
    const brown=light(C(0x905232),0.85+0.27*noise());
    const phase=i*0.53;
    const n=14;
    const atEnd=(s,r)=>circle(x,h(s)-0.311,s,r,n,1.07,phase);
    let prev,old;
    for(const [s,r,v] of [[4,0.13,0.82],[0.38,0.13,0.89],[0.212,0.132,1.04],
                         [0.183,0.129,1.14],[0.171,0.115,1.24]]) {
      const path=atEnd(s,r);
      if(prev) for(let j=0;j<n;j++) {
        const k=(j+1)%n;
        const g=1+0.085*sin(7.3*j+i)+0.045*noise();
        const a=light(brown,old*g),b=light(brown,v*g);
        quad(timber,prev[j],prev[k],path[k],path[j],a,a,b,b);
      }
      prev=path; old=v;
    }
    const back=atEnd(4,0.13);
    for(let j=0;j<n;j++) tri(cuts,at(x,4,-0.311),back[(j+1)%n],back[j],brown);
    const y=h(0.171)-0.311;
    const heart=x+0.025*(noise()-0.45);
    const color=light(C(0xa3603a),0.85+noise()*0.21);
    const p=[heart,y+0.009,2-0.171];
    // Eccentric annual rings on the open end, varying with each pole.
    for(const [radius,value] of [[0.102,0.96],[0.081,0.76],[0.076,0.99],[0.053,1.07],
        [0.049,0.77],[0.045,1.04],[0.025,0.76]]){
      const path=arr(n,j=>{
        const a=j*tau/n+phase;
        const r=radius*(1+0.04*sin(3*a+i));
        return [heart+r*cos(a),y+0.009+r*sin(a)*1.03,2-0.171];
      });
      band(cuts,prev,path,light(color,value));
      prev=path;
    }
    for(let j=0;j<n;j++) tri(cuts,p,prev[j],prev[(j+1)%n],light(color,0.64));
    const split=4.1+noise()*2;
    function mark(r,a=split) {return [x+r*cos(a),y+r*sin(a)*1.07,2-0.1703];}
    tri(cuts,mark(0.111,split-0.048),mark(0.111,split+0.046),mark(0.043,split+0.12),C(0x643622));
  }
  for(let i=0;i<10;i++) rafter(-1.8+i*pitch,i);
  for(let i=1;i<10;i++) {
    const x=-2+i*pitch,y=h(0.112)-0.147;
    band(pin,circle(x,y,0.115,0.015,7),circle(x,y,0.102,0.012,7),C(0x312728),C(0x6c5446));
    disk(pin,x,y,0.102,0.012,7,C(0x7e6350));
  }
  for(const {mat,p,rgb,uv} of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const o=new THREE.Mesh(g,mat);
    o.name=mat.name;
    roof.add(o);
  }
  const floor=new THREE.Box3().setFromObject(roof).min.y;
  roof.children.forEach(o=>o.geometry.translate(0,-floor,0));
  return roof;
}
