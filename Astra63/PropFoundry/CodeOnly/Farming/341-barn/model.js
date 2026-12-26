import * as THREE from 'three';

// 건초 갈퀴 • 1.02 m comb, teeth touch y=0. The teeth face forward (+Z).
export const view=[.49,.42,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='건초 갈퀴';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const X=V(1),Y=V(0,1),Z=V(0,0,1);
  const col=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  let seed=3156561;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const ash=col(0xc88546), end=col(0xf5c47b), dark=col(0x71391e);
  const paint=col(0x277673), tide=col(0x4a9c90), patina=col(0x224649);
  const metal=col(0x484b49), ironEdge=col(0x818381),bronze=col(0xc3894e);
  const flax=col(0xe4b876),hide=col(0x853f28);
  function batch(name,roughness,metalness=0){
    const p=[],n=[],c=[],uv=[];
    function tri(a,b,d,ca,cb=ca,cd=ca,na,nb,nd){
      const f=V().crossVectors(b.clone().sub(a),d.clone().sub(a));
      if(f.lengthSq()<1e-21)return;
      f.normalize();
      for(const [q,t,h] of [[a,ca,na],[b,cb,nb],[d,cd,nd]]){
        p.push(...q.toArray());c.push(...t.toArray());n.push(...(h??f).toArray());uv.push(q.x+q.z*.7,q.y+q.z*.38);
      }
    }
    function quad(a,b,d,e,ca,cb=ca,cd=ca,ce=ca,na,nb,nd,ne){
      tri(a,b,d,ca,cb,cd,na,nb,nd);tri(a,d,e,ca,cd,ce,na,nd,ne);
    }
    function finish(){
      const geometry=new THREE.BufferGeometry();
      for(const [name,data,size] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])
        geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
      const mat=new THREE.MeshStandardMaterial({roughness,metalness,vertexColors:true});
      mat.name=name;
      const mesh=new THREE.Mesh(geometry,mat);mesh.name=name;root.add(mesh);
    }
    return {tri,quad,finish};
  }
  const wood=batch('Oiled ash and worn hornbeam',.78);
  const enamel=batch('Scraped teal milk paint',.81);
  const ferrule=batch('Blackened steel and peened copper',.51,.63);
  const binding=batch('Plaited flax lashings',.94);
  const leather=batch('Oxblood bridle leather',.75);

  // Parallel timber sections. The shape may be round, elliptical or a
  // chamfered rectangle, with a separate bevel or collar at any station.
  const rect=[[-.81,-1],[.81,-1],[1,-.78],[1,.78],[.81,1],[-.81,1],[-1,.78],[-1,-.78]];
  function sweep(batch,path,segments=12,ref=X,smooth=true,grain=0){
    const shape=Array.isArray(segments)?segments:Array.from({length:segments},(_,j)=>{
      const t=(Math.PI*2*j)/segments;return [Math.cos(t),Math.sin(t)];
    });
    const n=shape.length;
    const bands=shape.map((_,i)=>1+grain*(rand()-.5));
    const rings=path.map(([p,r,s,t],i)=>{
      const before=path[Math.max(i-1,0)],after=path[Math.min(i+1,path.length-1)];
      const w=after[0].clone().sub(before[0]).normalize();
      const u=ref.clone().addScaledVector(w,-w.dot(ref)).normalize(),v=w.clone().cross(u).normalize();
      const dl=after[0].distanceTo(before[0]);
      return shape.map(([x,y],j)=>{
        const pos=p.clone().addScaledVector(u,x*r).addScaledVector(v,y*s);
        const dr=(x*x*(after[1]-before[1])+y*y*(after[2]-before[2]))/dl;
        const normal=smooth?u.clone().multiplyScalar(x/r).addScaledVector(v,y/s).normalize().addScaledVector(w,-dr).normalize():undefined;
        return {pos,c:col(t,bands[j]),normal};
      });
    });
    for(let i=0;i<rings.length;i++)for(let j=0;j<n;j++){
      const a=rings[i][j],b=rings[i][(j+1)%n];
      if(i>0){
        const u=rings[i-1][j],v=rings[i-1][(j+1)%n];
        batch.quad(u.pos,v.pos,b.pos,a.pos,u.c,v.c,b.c,a.c,u.normal,v.normal,b.normal,a.normal);
      }else batch.tri(path[i][0],b.pos,a.pos,path[i][3]);
      if(i===rings.length-1)batch.tri(path[i][0],a.pos,b.pos,path[i][3]);
    }
  }
  const turned=(b,origin,axis,profile,div=14,ref=X,smooth=true)=>sweep(b,
    profile.map(([h,r,c])=>[origin.clone().addScaledVector(axis,h),r,r,c]),div,ref,smooth);
  const dowel=(b,p,q,r,t,n=12,ref=X)=>sweep(b,[[p,r,r,t],[q,r,r,t]],n,ref);
  const curve=(b,pts,r,t,ref,steps=20,n=7)=>{
    const spline=new THREE.CatmullRomCurve3(pts);
    sweep(b,spline.getPoints(steps).map((p,i)=>[p,r,r,col(t,.92+.1*Math.sin(i*.5))]),n,ref);
  };
  const stud=(x,y,z,r,side=1)=>turned(ferrule,V(x,y,z),V(0,0,side),
    [[0,r,metal],[r*.28,r,metal],[r*.41,r*.91,bronze],[r*.77,r*.68,bronze],[r*.89,r*.37,col(bronze,1.32)]],10);

  // Thick, adze-cut crosspiece. Gold-brown paint loss runs along its arrises.
  const barY=.218;
  const bar=(x,h,d,c)=>[V(x,barY,0),h,d,c];
  sweep(enamel,[
    bar(-.51,.043,.038,ash),bar(-.499,.055,.047,tide),bar(-.468,.055,.047,paint),
    bar(-.31,.054,.047,col(paint,.92)),bar(-.13,.057,.049,tide),bar(0,.059,.05,paint),
    bar(.22,.055,.048,paint),bar(.354,.054,.047,col(paint,.92)),bar(.489,.055,.047,tide),
    bar(.51,.043,.038,ash)
  ],rect,Y,false);
  for(const s of [-1,1]){
    const P=(x,y)=>V(x,barY+y,s*(.0478+.0028*Math.max(0,1-Math.abs(x)/.32)));
    for(let i=0;i<42;i++){
      const x=rand()*.94-.47,y=(rand()-.5)*.078,d=.009+rand()**2*.091;
      const xx=Math.min(.489,x+d),w=.0008+rand()**2*.003;
      const a=P(x,y),b=P(x+(xx-x)*.29,y-w),c=P(xx,y+.0007),e=P(x+(xx-x)*.45,y+w*.72);
      const color=i%5===0?col(end,.81):i%2===1?patina:tide;
      if(s===1)enamel.quad(a,b,c,e,color);else enamel.quad(e,c,b,a,color);
    }
    for(const x of [-.46,-.31,.145,.33]){
      const a=P(x,.042),b=P(x+.018,.036),c=P(x+.08,.043);
      if(s===1)enamel.tri(a,b,c,ash);else enamel.tri(c,b,a,ash);
    }
  }
  for(let i=-6;i<=6;i++){
    const x=i*.075, wobble=(rand()-.5)*.005, base=col(ash,.86+rand()*.27);
    const tooth=(t,y,z,w,d,c)=>[V(x+t*(i*.002+wobble),y,z),w,d,c];
    sweep(wood,[
      tooth(0,.274,-.012,.012,.011,dark),tooth(0,.253,-.011,.016,.015,ash),
      tooth(0,.166,.004,.0185,.018,dark),tooth(.1,.146,.012,.017,.017,base),
      tooth(.38,.093,.039,.0148,.015,base),tooth(.7,.05,.075,.013,.014,col(base,1.2)),
      tooth(.89,.018,.113,.0105,.011,end),tooth(1,.006,.135,.006,.0065,col(end,.86)),
      tooth(1,.004,.139,.004,.004,end)
    ],10,X,true,.26);
    // The mortises and exposed end grain on top of the bar.
    turned(wood,V(x,.268,-.012),Y,[[0,.019,dark],[.007,.018,ash],[.01,.014,end]],10);
  }
  for(const s of [-1,1]){
    // Shrunk-on iron end bands and two diagonal ash braces.
    sweep(ferrule,[
      bar(s*.416,.056,.048,ironEdge),bar(s*.42,.06,.052,metal),
      bar(s*.442,.06,.052,metal),bar(s*.446,.056,.048,ironEdge)
    ],rect,Y,false);
    for(const z of [-1,1])stud(s*.431,.218,z*.051,.0105,z);
    const path=[
      [V(s*.309,.224,.047),.023,.014,dark],
      [V(s*.294,.251,.053),.022,.014,ash],
      [V(s*.239,.299,.046),.019,.014,col(ash,1.19)],
      [V(s*.133,.389,.026),.016,.014,col(ash,1.17)],
      [V(s*.057,.456,.01),.016,.014,ash],
      [V(s*.016,.508,.001),.017,.014,dark]
    ];
    sweep(wood,path,rect,Z,false,.13);
    stud(s*.298,.233,.074,.014);
    stud(s*.298,.233,-.047,.013,-1);
  }
  // The shaft has a slight sweep from the natural crook in the blank.
  const blank=(y,r,c,x=0,z=0)=>[V(x,y,z),r,r,c];
  const shaft=[
    blank(.187,.031,dark),blank(.298,.035,dark),blank(.326,.032,col(ash,.87)),
    blank(.443,.028,ash),blank(.557,.026,col(ash,.81)),blank(.632,.025,col(ash,1.17)),
    blank(.86,.0235,ash,.003,-.003),blank(1.13,.0228,col(ash,1.17),.009,-.004),
    blank(1.36,.024,ash,.003),blank(1.475,.025,ash),blank(1.644,.026,dark),
    blank(1.667,.029,ash),blank(1.696,.028,col(ash,1.18)),
    blank(1.706,.024,end),blank(1.712,.015,end)
  ];
  sweep(wood,shaft,16,X,true,.35);
  // Follow the gentle crook of the shaft with long, tapered grain marks.
  function grainPoint(y,angle,lift=.00032){
    let i=1;
    while(shaft[i][0].y<y)i++;
    const [p,r]=shaft[i-1],[q,s]=shaft[i];
    const t=(y-p.y)/(q.y-p.y),rad=r*(1-t)+s*t+lift;
    return p.clone().lerp(q,t).add(V(rad*Math.cos(angle),0,-rad*Math.sin(angle)));
  }
  for(let k=0;k<41;k++){
    const y=.595+rand()*.673,h=.034+rand()*.131,a=rand()*Math.PI*2;
    const w=.016+rand()*.035;
    const c=k%2?col(ash,.70):col(ash,1.36);
    const A=grainPoint(y,a),B=grainPoint(y+h*.44,a-w),C=grainPoint(y+h,a+.04),D=grainPoint(y+h*.41,a+w);
    wood.quad(A,D,C,B,c);
  }
  for(const [a,y] of [[-1.2,.765],[1.88,1.23]]){
    for(let j=0;j<3;j++){
      const pt=t=>grainPoint(y+(.025-j*.008)*Math.sin(t),a+(.23-j*.077)*Math.cos(t),.00043+j*.00019);
      const c=col(ash,[.72,1.18,.55][j]);
      for(let k=0;k<12;k++)wood.tri(grainPoint(y,a,.00043+j*.00019),pt(k*Math.PI/6),pt((k+1)*Math.PI/6),c);
    }
  }
  turned(ferrule,V(),Y,[
    [.265,.039,metal],[.271,.047,ironEdge],[.286,.047,metal],[.294,.041,ironEdge],
    [.321,.039,metal],[.325,.043,bronze],[.335,.043,bronze],[.338,.035,metal]
  ],16);
  sweep(ferrule,[
    [V(0,.171,0),.061,.052,ironEdge],[V(0,.184,0),.067,.056,metal],
    [V(0,.259,0),.058,.056,metal],[V(0,.273,0),.047,.051,ironEdge]
  ],rect,X,false);
  for(const sign of [-1,1])for(const s of [-1,1])stud(sign*.032,.217,.056*s,.012,s);
  function cord(x,y,z,radius,height,turns,girth,tint){
    const points=[];
    for(let i=0;i<=turns*18;i++){
      const a=i*2*Math.PI/18;
      const p=V(x+radius*Math.sin(a),y+height*(i/(turns*18)),z+radius*Math.cos(a));
      points.push([p,girth,girth,col(tint,.86+.12*Math.cos(3*a))]);
    }
    sweep(binding,points,7,Y);
  }
  cord(0,.473,0,.043,.048,5,.0054,flax);
  cord(0,.519,0,.032,.036,4,.005,flax);
  curve(binding,[V(-.024,.478,.037),V(.002,.504,.049),V(.022,.521,.033),V(.031,.552,.009)],.0054,col(flax,.82),Z,10);
  for(const y of [.565,1.409,1.645]){
    turned(ferrule,V(0,y,0),Y,[[0,.026,metal],[.003,.03,bronze],[.013,.03,bronze],[.016,.026,metal]],16);
  }
  // Overlapped leather grip, with an open suspension thong through the knob.
  for(let i=0;i<9;i++){
    const y=1.426+i*.024;
    const r=.029+.002*Math.cos(i*Math.PI/4);
    turned(leather,V(0,y,0),Y,
      [[0,r-.003,col(hide,.62)],[.004,r,col(hide,.9)],[.019,r,col(hide,1.12)],[.025,r-.002,col(hide,.8)]],16);
  }
  for(const side of [1,-1]){
    stud(0,1.683,.025*side,.01,side);
    for(let i=0;i<8;i++){
      const x=i%2?.008:-.008,z=(.028+.002*Math.cos(i*Math.PI/4))*side;
      const v=(.028+.002*Math.cos((i+1)*Math.PI/4))*side;
      curve(binding,[V(x,1.439+i*.024,z),V(0,1.45+i*.024,(z+v)*.5+.0019*side),V(-x,1.462+i*.024,v)],.0019,col(flax,.74),X,4,6);
    }
  }
  curve(leather,[V(0,1.68,.027),V(-.034,1.717,.021),V(-.046,1.771,.011),
    V(-.027,1.813,.002),V(.013,1.824,-.01),V(.043,1.785,-.016),
    V(.032,1.733,-.021),V(0,1.68,-.027)],.0059,hide,Z,32,8);
  wood.finish();enamel.finish();ferrule.finish();binding.finish();leather.finish();
  const bounds=new THREE.Box3().setFromObject(root);
  const center=bounds.getCenter(V());
  root.children.forEach(m=>m.geometry.translate(-center.x,-bounds.min.y,-center.z));
  return root;
}
