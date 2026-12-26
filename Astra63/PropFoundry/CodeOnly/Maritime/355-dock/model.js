import * as THREE from 'three';

// 물고기 통발 — 0.95 m long horizontal creel. The wide entrance faces +X.
// The little door and its locking bar are at the narrow end of the basket.
export const view = [1.12,.445,1];
export function createProp(){
  const root=new THREE.Group();
  root.name='물고기 통발';
  let seed=10355;
  const rnd=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const range=(a,b)=>a+rnd()*(b-a);
  const V=(...p)=>new THREE.Vector3(...p), C=n=>new THREE.Color(n);
  const tau=Math.PI*2, sin=Math.sin,cos=Math.cos;
  const H=.235;
  const radial=a=>V(0,cos(a),sin(a));
  const tangent=a=>V(0,-sin(a),cos(a));
  const radialPoint=(x,r,a)=>V(x,H+r*cos(a),r*sin(a));
  const wood={name:'Sun-bleached bamboo, split willow and oak',roughness:.73},
        rope={name:'Waxed sea-green line and hemp cord',roughness:.91},
        cork={name:'Painted cork float',roughness:.65};
  for(const material of [wood,rope,cork]){
    material.p=[];material.n=[];material.c=[];material.uv=[];material.tri=[];
  }
  function vertex(out,p,n,col,u,v){
    out.p.push(p.x,p.y,p.z);out.n.push(n.x,n.y,n.z);
    out.c.push(col.r,col.g,col.b);out.uv.push(u,v);
    return out.p.length/3-1;
  }
  const flat=[
    [-.82,-1,-.32,-1,.71],[.82,-1,.32,-1,.69],
    [1,.32,1,0,.8],[.73,.95,.32,1,1.1],[-.49,1,-.08,1,1.03],[-1,.43,-1,.12,.87]
  ];
  const reed=[[-1,-.65,-.9,-.65,.63],[.92,-.72,.9,-.72,.7],[1,.57,1,.59,.84],[0,1,0,1,1.07],[-1,.6,-1,.55,.88]];
  function round(n){
    return Array.from({length:n},(_,i)=>{
      const a=tau*i/n;return [cos(a),sin(a),cos(a),sin(a),.96+.05*cos(a*2+.4)];
    });
  }
  const cordSection=round(6);
  const oct=round(8);

  // Sections, from the back to the mouth or counter-clockwise round a hoop.
  // Each rib has a separate width axis and depth axis, so the bamboo stays
  // flat and the rounded binding thread can pass over and under it.
  function sweep(out,section,frames,closed=false,ends=false){
    const count=section.length, base=out.p.length/3, len=frames.length;
    let dist=0;
    for(let i=0;i<len;i++){
      const {p,u,v,w,h,c,slope=0}=frames[i];
      if(i) dist+=p.distanceTo(frames[i-1].p);
      for(let j=0;j<count;j++){
        const [x,y,nx,ny,tone]=section[j];
        const point=p.clone().addScaledVector(u,x*w).addScaledVector(v,y*h);
        const n=u.clone().multiplyScalar(nx).addScaledVector(v,ny);
        if(slope)n.addScaledVector(u.clone().cross(v),-slope);
        n.normalize();
        vertex(out,point,n,c.clone().multiplyScalar(tone),j/count,dist);
        if(i||closed){
          const k=(j+1)%count,f=base+((i+len-1)%len)*count,g=base+i*count;
          out.tri.push(f+j,f+k,g+k,f+j,g+k,g+j);
        }
      }
    }
    if(!closed&&ends)for(const i of [0,len-1]){
      const offset=base+i*count;
      for(let j=1;j<count-1;j++){
        if(i===0)out.tri.push(offset,offset+j+1,offset+j);
        else out.tri.push(offset,offset+j,offset+j+1);
      }
    }
  }
  function ropeCurve(out,points,r,color,shape=cordSection,loop=false){
    const frames=[];
    let axis=V(0,0,1);
    for(let i=0;i<points.length;i++){
      const p=points[i];
      const before=points[i===0?(loop?points.length-1:0):i-1],after=points[i===points.length-1?(loop?0:i):i+1];
      const dir=after.clone().sub(before).normalize();
      if(Math.abs(axis.dot(dir))>.97)axis=V(1,0,0);
      if(Math.abs(axis.dot(dir))>.97)axis=V(0,1,0);
      const v=dir.clone().cross(axis).normalize();
      axis=v.clone().cross(dir).normalize();
      const c=C(color).multiplyScalar(.975+.055*sin(i*.92));
      frames.push({p,u:axis,v,w:r,h:r,c});
    }
    sweep(out,shape,frames,loop,!loop);
  }
  const radiusProfile=[
    [-.44,.118],[-.39,.13],[-.32,.16],[-.255,.189],[-.191,.209],
    [-.128,.219],[-.064,.224],[.003,.226],[.067,.226],[.13,.223],
    [.193,.217],[.257,.207],[.319,.196],[.38,.183],[.429,.179]
  ];
  function radius(x){
    for(let i=1;i<radiusProfile.length;i++){
      const [x0,r0]=radiusProfile[i-1],[x1,r1]=radiusProfile[i];
      if(x<=x1) return r0+(r1-r0)*(x-x0)/(x1-x0);
    }
    return .179;
  }
  const count=32;
  const reedColors=[0xd1994c,0xe4b465,0xd6a35a,0xc88843,0xe2ac5c,0xe8b264,0xd3924e];
  const weft=[1,2,3,5,6,7,8,9,11,12,13];
  for(let j=0;j<count;j++){
    const offset=range(-.005,.005);
    const color=C(reedColors[Math.floor(rnd()*reedColors.length)]);
    const frames=[];
    const size=range(.046,.057);
    for(let i=0;i<radiusProfile.length;i++){
      const [x,r]=radiusProfile[i], a=tau*j/count+.018*sin(8*x+.7)+offset;
      const lace=weft.indexOf(i),lift=lace===-1?0:cos((j+lace)*Math.PI)*.0035;
      const slope=(radius(x+.007)-radius(x-.007))/.014;
      const c=color.clone().multiplyScalar((.85+.15*cos(a))*(lace===-1?.74:lift>0?1.08:.88)*range(.947,1.07));
      const normal=radial(a);normal.x=-slope;normal.normalize();
      frames.push({p:radialPoint(x,r+lift,a),u:tangent(a).negate(),v:normal,w:r*size,h:.0048,c});
    }
    sweep(wood,flat,frames,false,true);
  }
  // Alternating split reeds across the staves. At full size the openings
  // between them are about 16 by 43 mm. The shadowed interior is open.
  for(let n=0;n<weft.length;n++){
    const [x,r]=radiusProfile[weft[n]];
    const frames=[];
    const c=C(n%3===0?0xb77438:0xc38544);
    for(let j=0;j<count*2;j++){
      const a=tau*j/(count*2)+.018*sin(8*x+.7);
      const lift=-cos((j*.5+n)*Math.PI)*.006;
      const xr=x+.0028*sin(a*3+x*10);
      const col=c.clone().multiplyScalar((.87+.12*cos(a))*(lift<0?.83:1.08));
      frames.push({p:radialPoint(xr,r+lift,a),u:V(1,0,0),v:radial(a),w:.0072,h:.0033,c:col});
    }
    sweep(wood,reed,frames,true);
  }
  const twine=round(5);
  const tie=round(4);
  function hoop(x,r,w,h,color,out=wood,section=oct,n=32){
    const frames=[];
    for(let j=0;j<n;j++){
      const a=tau*j/n;
      const c=C(color).multiplyScalar((.91+.12*cos(a))*range(.97,1.035));
      frames.push({p:radialPoint(x,r,a),u:V(1,0,0),v:radial(a),w,h,c});
    }
    sweep(out,section,frames,true);
  }
  // The inner one-way funnel, made of separate tapered cane fingers.
  for(let j=0;j<28;j++){
    const frames=[];
    const col=C(reedColors[j%7]);
    const d=range(-.007,.008);
    for(const [x,r,tilt,tone] of [[.174+d,.048,.09,.36],[.233,.057,.24,.49],[.31,.09,.56,.68],[.384,.137,.77,.8],[.43,.17,.74,.89]]){
      const a=tau*j/28+.13*(x-.43), v=radial(a);
      v.x=-tilt;v.normalize();
      frames.push({p:radialPoint(x,r,a),u:tangent(a).negate(),v,w:r*.088,h:.0032,c:col.clone().multiplyScalar(tone)});
    }
    sweep(wood,reed,frames,false,true);
  }
  hoop(.224,.054,.005,.0045,0x744923,wood,cordSection,28);
  hoop(.307,.088,.0055,.0045,0x9b5e34,wood,cordSection,28);
  hoop(.375,.13,.0065,.005,0xa76b38,wood,cordSection,28);
  hoop(.428,.173,.014,.015,0xe3b064,wood,round(10),48);
  const teal=0x215451,lightTeal=0x387d75,straw=0xe8bd77;
  const bands=[-.428,-.191,.193,.413];
  for(const x of bands){
    const r=radius(x);
    hoop(x,r+.004,.019,.008,0x945027,wood,reed);
    for(let j=-1;j<=1;j++){
      hoop(x+j*.0095,r+.011,.0057,.0057,j===0?lightTeal:teal,rope,twine);
    }
    for(const j of [-1,1])hoop(x+j*.017,r+.0085,.0035,.0038,straw,rope,tie);
    // Turned seizings around the hoop and the nearest stave.
    for(let k=0;k<8;k++){
      const a=k*tau/8+.016*sin(8*x+.7);
      const pts=[];
      for(let m=0;m<8;m++){
        const t=tau*m/8;
        pts.push(radialPoint(x+.022*cos(t),r+.005+.016*sin(t),a+.039*cos(t)));
      }
      ropeCurve(rope,pts,.0042,k%2===0?straw:0xc99151,twine,true);
    }
  }
  // Rounded plug seated in the small end, with a crosswise retaining bar.
  const drum=[
    [-.462,.002],[-.462,.086],[-.459,.104],[-.449,.116],[-.415,.115],[-.413,.002]
  ];
  for(let i=0;i<drum.length-1;i++){
    const [x0,r0]=drum[i], [x1,r1]=drum[i+1];
    const section=[];
    for(let j=0;j<28;j++){
      const a=tau*j/28, p=radialPoint(x0,r0,a), q=radialPoint(x1,r1,a);
      const n=radial(a).multiplyScalar(x1-x0);n.x=-(r1-r0);n.normalize();
      const col=C(i===0?0xad6934:i===1?0xe1a659:0x8f542e).multiplyScalar(.9+.12*cos(a));
      for(const point of [p,q]){
        vertex(wood,point,n,col,point.z/.24+.5,(point.y-H)/.24+.5);
      }
    }
    const start=wood.p.length/3-56;
    for(let j=0;j<28;j++){
      const a=start+j*2,b=start+((j+1)%28)*2;
      wood.tri.push(a,b,b+1,a,b+1,a+1);
    }
  }
  for(const y of [-.044,.041])ropeCurve(wood,[V(-.461,H+y,-.08),V(-.461,H+y,.08)],.0023,0x694225);
  const latch=[];
  for(const z of [-.11,-.105,.105,.11]){
    latch.push({p:V(-.473,H,z),u:V(0,-1,0),v:V(1,0,0),w:Math.abs(z)>.108?.014:.021,h:.012,c:C(0xe3a658)});
  }
  sweep(wood,flat,latch,false,true);
  for(const z of [-.074,.074])ropeCurve(rope,[V(-.491,H,z),V(-.46,H,z)],.009,teal,oct);

  // A short twisted carrying line with a whipping at both ends.
  const bow=new THREE.CatmullRomCurve3([
    V(-.191,H+.198,0),V(-.187,H+.295,-.008),V(-.109,H+.35,-.012),
    V(.014,H+.368,.002),V(.127,H+.34,.011),V(.185,H+.29,.004),V(.193,H+.2,0)
  ]);
  for(let j=0;j<3;j++){
    const pts=[];
    for(let i=0;i<=63;i++){
      const t=i/63, a=t*tau*7+tau*j/3;
      const v=bow.getTangent(t), offset=V(v.y,-v.x,0).normalize();
      pts.push(bow.getPoint(t).addScaledVector(offset,.007*cos(a)).add(V(0,0,.007*sin(a))));
    }
    ropeCurve(rope,pts,.0072,[0xd8aa64,0xf1ce8a,0xb78449][j]);
  }
  for(const x of [-.191,.193]){
    for(let j=0;j<4;j++){
      const pts=[];
      for(let i=0;i<9;i++){
        const a=tau*i/9;
        pts.push(V(x+.015*cos(a),H+radius(x)+.025+j*.007,.015*sin(a)));
      }
      ropeCurve(rope,pts,.0046,j===3?0xe6ab60:teal,twine,true);
    }
  }

  // Painted signal float threaded to the near lashing on its own short line.
  const floatLine=new THREE.CatmullRomCurve3([
    V(-.189,H+.242,.007),V(-.16,H+.23,.081),V(-.133,H+.187,.167),
    V(-.098,H+.12,.227),V(-.077,H+.094,.24),V(-.059,H+.068,.246)
  ]);
  ropeCurve(rope,floatLine.getPoints(17),.0056,0x407568);
  const axis=V(.32,-.939,.13).normalize(), p=V(-.058,H+.063,.246);
  const u=V(0,0,1).cross(axis).normalize(), v=axis.clone().cross(u);
  const floatFrames=[];
  const lacquer=0xcb4630, cream=0xf2d79d;
  for(const [d,r,c] of [[-.024,.008,teal],[-.015,.014,teal],[-.006,.011,teal],[0,.013,lacquer],
    [.012,.029,lacquer],[.028,.036,lacquer],[.032,.037,cream],[.048,.037,cream],[.052,.036,lacquer],
    [.072,.029,lacquer],[.083,.015,0x9d3723],[.086,.006,0x693423]]){
    const slope=d<0?0:(.04-d)/Math.max(.012,r);
    floatFrames.push({p:p.clone().addScaledVector(axis,d),u,v,w:r,h:r,c:C(c),slope});
  }
  sweep(cork,round(14),floatFrames,false,true);

  for(const out of [wood,rope,cork]){
    const g=new THREE.BufferGeometry();
    for(const [key,attr,n] of [['position',out.p,3],['normal',out.n,3],['color',out.c,3],['uv',out.uv,2]])g.setAttribute(key,new THREE.Float32BufferAttribute(attr,n));
    g.setIndex(out.tri);
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:out.roughness});
    mat.name=out.name;
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=out.name;root.add(mesh);
  }
  const bounds=new THREE.Box3().setFromObject(root,true);
  const center=bounds.getCenter(V());
  for(const o of root.children)o.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return root;
}
