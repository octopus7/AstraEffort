import * as THREE from 'three';

// 4 x 4 m repeating warehouse floor. Flags meet the walking datum Y=0.
// Iron joists run along Z at 1 m centres. Half arches at +/-X meet the next bay.
// Both axes cut flush at +/-2 m. Maximum depth below the floor is .568 m.
export const view=[.61,.89,1];

export function createProp(){
  const deck=new THREE.Group(); deck.name='Warehouse flags on brick jack arches';
  let seed=542261;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const color=(hex,t=1)=>new THREE.Color(hex).multiplyScalar(t);
  const {sin,cos,PI}=Math;
  const steel=color(0x37585c),rolled=color(0x526e71),dark=color(0x253e42),
    mortar=color(0xab9f8c),lime=color(0x877869),brick=color(0xa7543c);

  // Batches share one material each. Planar mapping stays in metres on the
  // cut faces as well as the undersides, with a common top atlas for the flags.
  function batch(name,metalness,roughness){
    const p=[],n=[],c=[],uv=[];
    const mat=new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true});
    function tri(a,b,d,tint,normal){
      const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=new THREE.Vector3(...d);
      const v=B.sub(A).cross(D.sub(A)).normalize();
      if(v.dot(new THREE.Vector3(...normal))<0){v.negate();[b,d]=[d,b];}
      const flat=Math.abs(v.y)>.53,side=Math.abs(v.x)>.53;
      for(const pt of [a,b,d]){
        p.push(...pt);n.push(v.x,v.y,v.z);c.push(tint.r,tint.g,tint.b);
        uv.push(.5+(flat?pt[0]:side?pt[2]:pt[0])*.25,.5+(flat?-pt[2]:pt[1])*.25);
      }
    }
    function quad(a,b,d,e,tint,normal){tri(a,b,d,tint,normal);tri(a,d,e,tint,normal);}
    function box(x,y,z,w,h,l,tint){
      const a=x-w/2,b=x+w/2,g=y-h/2,j=y+h/2,r=z-l/2,s=z+l/2;
      for(const k of [-1,1]){
        const X=k<0?a:b,Y=k<0?g:j,Z=k<0?r:s;
        quad([X,g,r],[X,g,s],[X,j,s],[X,j,r],tint,[k,0,0]);
        quad([a,Y,r],[b,Y,r],[b,Y,s],[a,Y,s],tint,[0,k,0]);
        quad([a,g,Z],[b,g,Z],[b,j,Z],[a,j,Z],tint,[0,0,k]);
      }
    }
    function finish(){
      const geo=new THREE.BufferGeometry();
      for(const [key,values,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])
        geo.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
      const part=new THREE.Mesh(geo,mat);part.name=name;deck.add(part);
    }
    return {tri,quad,box,finish,mat};
  }
  const stone=batch('Hewn warm granite flagstones',.02,.81);
  const substrate=batch('Lime bedding and arch spandrels',.01,.89);
  const clay=batch('Fired red arch brick',.03,.78);
  const girder=batch('Oxidised teal rolled iron',.52,.42);
  const grip=batch('Wrought iron butterfly ties',.57,.43);
  const pins=batch('Hammered steel pin heads',.61,.32);
  const ties=[[-1,-1.48],[.5,-.83],[.5,-1.17],[-1.5,.21],[0,.81],[0,1.19],[1.5,1.49]];

  // Six half-bond courses. Nicks are local to each edge and the joints remain
  // recessed. Coping edges are cut square where another tile completes a flag.
  const cracks=[];
  function flag(x1,x2,z1,z2,cutLeft,cutRight){
    const x=(x1+x2)/2,z=(z1+z2)/2,l=x1+(cutLeft?0:.006),
      r=x2-(cutRight?0:.006),u=z1+.006,d=z2-.006;
    const hue=[0x998f80,0xa79d8b,0x93918b,0x948c7f,0xaa9984,0x979285,
      0x868683,0x9c9186][Math.floor(random()*8)];
    const tint=color(hue,.96+.09*random());
    const body=tint.clone().multiplyScalar(.81);
    const rim=[];
    for(const [A,B,N,cut] of [
      [[l,u],[r,u],[0,-1],false],[[r,u],[r,d],[1,0],cutRight],
      [[r,d],[l,d],[0,1],false],[[l,d],[l,u],[-1,0],cutLeft]
    ]){
      const len=Math.hypot(B[0]-A[0],B[1]-A[1]),start=.013+.02*random(),
        end=len-.013-.02*random(),nick=len*(.24+.48*random()),deep=random()<.37;
      for(const [s,chip] of [[start,0],[nick-.05,0],[nick,deep?.021:0],[nick+.044,0],[end,0]]){
        const a=A[0]+(B[0]-A[0])*s/len,b=A[1]+(B[1]-A[1])*s/len;
        const rough=cut?0:random()*.002+chip*.31;
        const bevel=cut?0:.008+.006*random()+chip;
        const fX=a-N[0]*rough,fZ=b-N[1]*rough;
        const edge=[fX,cut?-.012:-.008-random()*.005-chip*.72,fZ];
        const top=[fX-N[0]*bevel,0,fZ-N[1]*bevel];
        rim.push({top,edge,bottom:[fX,-.157,fZ]});
      }
    }
    for(let i=0;i<rim.length;i++){
      const a=rim[i],b=rim[(i+1)%rim.length];
      const normal=[(a.edge[0]+b.edge[0])*.5-x,0,(a.edge[2]+b.edge[2])*.5-z];
      stone.tri([x,0,z],a.top,b.top,tint,[0,1,0]);
      stone.quad(a.top,b.top,b.edge,a.edge,tint.clone().multiplyScalar(1+.14*random()),normal);
      stone.quad(a.edge,b.edge,b.bottom,a.bottom,body,normal);
      stone.tri([x,-.157,z],a.bottom,b.bottom,body,[0,-1,0]);
    }
    if(random()<.24)cracks.push([x1+.125+random()*(x2-x1-.24),z1,random()*.42-.21]);
  }
  for(let row=0;row<6;row++){
    const z=-2+row*2/3;
    for(let i=-2-(row%2)*.5;i<2;i++){
      flag(Math.max(i,-2),Math.min(2,i+1),z,z+2/3,i<-2,i+1>2);
    }
  }
  substrate.box(0,-.117,0,3.975,.19,3.975,lime);
  substrate.box(0,-.185,0,4,.057,4,mortar);

  // Slab-scale mottling, tiny pale quartz fragments, dark aggregate and a few
  // short hairline fissures. No imported images or lighting are baked in.
  if(typeof document!=='undefined'){
    const size=1536,tex=document.createElement('canvas');
    tex.width=tex.height=size;
    const ctx=tex.getContext('2d');ctx.fillStyle='#efefef';ctx.fillRect(0,0,size,size);
    const noise=document.createElement('canvas'),nc=noise.getContext('2d');
    for(const [s,f] of [[14,.105],[38,.085],[120,.095],[348,.085],[768,.085]]){
      noise.width=noise.height=s;
      const data=nc.createImageData(s,s);
      for(let i=0;i<data.data.length;i+=4){
        const value=115+random()*140;
        data.data.set([value,value,value,255],i);
      }
      nc.putImageData(data,0,0);ctx.globalAlpha=f;ctx.drawImage(noise,0,0,size,size);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<43000;i++){
      const x=random()*size,y=random()*size,w=random()**4*3+.55;
      ctx.fillStyle=i%3?'#fff9ed72':'#524b422f';ctx.fillRect(x,y,w,w*.71);
    }
    for(const [X,Z,D] of cracks){
      let x=(X+2)*size/4,y=(Z+2)*size/4;
      ctx.beginPath();ctx.moveTo(x,y);
      for(let j=0;j<14;j++){
        x+=D*26+random()*12-6;y+=3+random()*8;ctx.lineTo(x,y);
      }
      ctx.strokeStyle='#4f463e6c';ctx.lineWidth=1.25;ctx.stroke();
      ctx.translate(1.5,0);ctx.strokeStyle='#ffefd669';ctx.lineWidth=.68;ctx.stroke();
      ctx.translate(-1.5,0);
    }
    for(const [x,z] of ties){
      for(const k of [-1,1]){
        const X=(x+2+k*.084)*size/4,Z=(z+2)*size/4;
        const rust=ctx.createRadialGradient(X,Z,8,X,Z,34);
        rust.addColorStop(0,'#7e401a82');rust.addColorStop(1,'#b46d3200');
        ctx.fillStyle=rust;ctx.fillRect(X-35,Z-35,70,70);
      }
    }
    for(let i=0;i<285;i++){
      const x=random()*size,y=random()*size;
      ctx.strokeStyle=i%2?'#8177664a':'#fef4e28a';ctx.lineWidth=.4+random()*.9;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*33,y+random()*18);ctx.stroke();
    }
    const map=new THREE.CanvasTexture(tex);map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;stone.mat.map=map;stone.mat.color.setScalar(1.035);
  }

  // A few countersunk bow-tie cramps straddle worn joints.
  function cramp(x,z){
    const points=[[-.112,-.042],[-.066,-.042],[-.038,-.021],[.038,-.021],
      [.066,-.042],[.112,-.042],[.112,.042],[.066,.042],[.038,.021],
      [-.038,.021],[-.066,.042],[-.112,.042]];
    for(let i=0;i<points.length;i++){
      const [a,b]=points[i],[c,d]=points[(i+1)%points.length];
      grip.tri([x,0,z],[x+a,0,z+b],[x+c,0,z+d],steel,[0,1,0]);
      grip.quad([x+a,0,z+b],[x+c,0,z+d],[x+c,-.031,z+d],[x+a,-.031,z+b],dark,[a,0,b]);
    }
    for(const k of [-1,1]){
      const X=x+.082*k;
      for(let i=0;i<10;i++){
        const q=i*PI/5,t=q+PI/5;
        pins.tri([X,0,z],[X+.015*cos(q),0,z+.015*sin(q)],
          [X+.015*cos(t),0,z+.015*sin(t)],color(0xb2a282),[0,1,0]);
      }
    }
  }
  grip.mat.polygonOffset=true;grip.mat.polygonOffsetFactor=-1;grip.mat.polygonOffsetUnits=-2;
  pins.mat.polygonOffset=true;pins.mat.polygonOffsetFactor=-2;pins.mat.polygonOffsetUnits=-4;
  for(const [x,z] of ties)cramp(x,z);

  // Segmental brick arches on a lime backing. At each end of a course an
  // alternating half brick keeps the bond continuous between adjacent bays.
  function prism(batch,x1,x2,y1,y2,U,V,z1,z2,tint){
    for(const k of [-1,1]){
      const z=k===1?z2:z1;
      batch.quad([x1,y1,z],[x2,y2,z],[x2,V,z],[x1,U,z],tint,[0,0,k]);
      const x=k===1?x2:x1,lo=k===1?y2:y1,hi=k===1?V:U;
      batch.quad([x,lo,z1],[x,lo,z2],[x,hi,z2],[x,hi,z1],tint,[k,0,0]);
      const a=k===1?U:y1,b=k===1?V:y2;
      batch.quad([x1,a,z1],[x2,b,z1],[x2,b,z2],[x1,a,z2],tint,[0,k,0]);
    }
  }
  for(let bay=-2;bay<=2;bay++){
    const arch=x=>-.342-.66*(x-bay)**2;
    for(let j=-4;j<4;j++){
      const a=bay+j*.118,b=a+.118;
      if(a< -2||b>2)continue;
      prism(substrate,a,b,arch(a)+.007,arch(b)+.007,-.21,-.21,-1.974,1.974,mortar);
      const l=a+.0035,r=b-.0035;
      for(let k=-8-(j%2!==0?.5:0);k<8;k++){
        const z1=Math.max(-1.982,k*.25+.004),z2=Math.min(1.982,k*.25+.246);
        const tint=brick.clone().multiplyScalar(.81+.36*random());
        tint.g*=.9+.21*random();
        prism(clay,l,r,arch(l),arch(r),arch(l)+.112,arch(r)+.112,z1,z2,tint);
      }
    }
  }
  for(let x=-1.5;x<2;x++){
    girder.box(x,-.369,0,.044,.337,4,dark);
    girder.box(x,-.24,0,.201,.045,4,steel);
    girder.box(x,-.531,0,.231,.058,4,steel);
    girder.box(x,-.557,0,.209,.022,4,rolled);
    for(const k of [-1,1]){
      girder.box(x,-.38,1.969*k,.174,.255,.036,steel);
      for(const t of [-1,1])for(const y of [-.299,-.448]){
        const X=x+.054*t,z=1.987*k;
        for(let i=0;i<8;i++){
          const a=i*PI/4,b=(i+1)*PI/4;
          girder.tri([X,y,z+.013*k],[X+.02*cos(a),y+.02*sin(a),z],
            [X+.02*cos(b),y+.02*sin(b),z],rolled,[0,0,k]);
        }
      }
    }
  }
  for(const layer of [stone,substrate,clay,girder,grip,pins])layer.finish();
  return deck;
}
