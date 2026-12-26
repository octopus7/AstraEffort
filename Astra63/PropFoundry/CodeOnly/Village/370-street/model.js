import * as THREE from 'three';

// 빗물 저장통. Open 1 m coopered rain barrel. Spigot points along local +Z.
export const view=[.59,.565,1];
const V=(...point)=>new THREE.Vector3(...point);
const C=h=>new THREE.Color(h);
const TAU=Math.PI*2;
const {cos,sin}=Math;

function texture(width,height,draw) {
  const sheet=document.createElement('canvas');sheet.width=width;sheet.height=height;
  draw(sheet.getContext('2d'));
  const tex=new THREE.CanvasTexture(sheet);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}
function grain(ctx,rand) {
  ctx.fillStyle='#f2e9d9';ctx.fillRect(0,0,768,640);
  for(let column=0;column<6;column++) {
    ctx.save();ctx.translate(column*128,0);ctx.beginPath();ctx.rect(0,0,128,640);ctx.clip();
    let ex=28+65*rand(),ey=90+rand()*392;
    const knot=column%2===0;
    const wave=(x,y)=>x+Math.sin(y*.023+x*.031)*2.46+Math.sin(y*.054+x*.097)*.91+
      (knot?Math.sign(x-ex)*19*Math.exp(-((x-ex)**2/457+(y-ey)**2/3974)):0);
    for(let i=0;i<112;i++){
      const x=rand()*135-4,y=rand()*840-200,l=20+rand()*280,w=i<22?5+rand()*21:1+rand()*1.75;
      ctx.beginPath();
      for(let j=0;j<28;j++){
        let dy=y+l*j/27;
        ctx.lineTo(wave(x,dy),dy);
      }
      for(let j=27;j>=0;j--){
        let dy=y+l*j/27;
        ctx.lineTo(wave(x,dy)+w*sin(j*Math.PI/27),dy);
      }
      ctx.fillStyle=i<22?'#8a410e21':i%4===2?'#fff7dcc7':i%4===3?'#7936075b':'#85441135';ctx.fill();
    }
    if(knot)for(const [r,color] of [[1,'#99613f'],[.88,'#edc490'],[.7,'#874429'],[.46,'#bf8955'],[.3,'#622b1a']]){
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(ex,ey,14*r,28*r,.033,0,TAU);ctx.fill();
    }
    for(let y of [0,640]){
      const x=rand()*92+22,s=y?-1:1;
      ctx.fillStyle='#462511be';ctx.beginPath();ctx.moveTo(x-4,y);
      ctx.lineTo(x+2,y+s*36);ctx.lineTo(x-1,y+s*43);ctx.lineTo(x+3,y+s*(64+rand()*69));
      ctx.lineTo(x+2,y+s*46);ctx.lineTo(x+6,y+s*40);ctx.lineTo(x+4,y);ctx.fill();
    }
    ctx.restore();
  }
}

function rain(ctx,rand) {
  const teal=ctx.createRadialGradient(191,161,10,256,256,261);
  for(let [p,t] of [[0,'#61dace'],[.52,'#32b6bc'],[.82,'#217f97'],[.97,'#135668'],[1,'#193f49']])teal.addColorStop(p,t);
  ctx.fillStyle=teal;ctx.fillRect(0,0,512,512);
  ctx.lineCap='round';
  function ring(x,y,r,a,b,w,c) {
    ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
  }
  for(let i=0;i<60;i++) {
    const a=rand()*TAU;
    ring(225,215,30+rand()*255,a,a+.13+rand()*.51,2+rand()*12,i%2?'#e5fff134':'#042e5819');
  }
  for(let [x,y,scale] of [[188,169,1],[346,315,.58]]){
    for(let r of [14,36,73,108]){
      let a=rand()*TAU;
      ring(x,y,r*scale,0,TAU,4*scale,'#085a7c88');
      ring(x,y,r*scale+2.4*scale,a,a+4.08,3.1*scale,'#defff5c6');
      ring(x,y,r*scale+3*scale,a+.5,a+1.4,6*scale,'#e4fff4eb');
    }
    ring(x,y,3,0,TAU,6,'#e4ffff');
  }
  for(let i=0;i<9;i++){
    const a=rand()*TAU;
    ring(256,256,231+rand()*22,a,a+.27+rand()*.33,rand()*4+2,'#67dfdeae');
  }
}

export function createProp(){
  const group=new THREE.Group();group.name='빗물 저장통';
  let seed=370;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  const batches=[];
  function material(name,roughness,metalness=0,map=null){
    const b={mat:new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,map}),p:[],c:[],uv:[],n:[]};
    batches.push(b);return b;
  }
  const staves=material('Quartersawn oak | stained and weathered',.8,0,texture(768,640,c=>grain(c,rand)));
  const rim=material('Oak end grain and dark seams',.89);
  const hoops=material('Cold blued rolled iron hoops',.45,.62);
  const brass=material('Tarnished cast brass tap',.38,.62);
  const enamel=material('Oxide-red enameled butterfly key',.44,.22);
  const water=material('Teal rainwater | concentric ripples',.22,.12,texture(512,512,c=>rain(c,rand)));
  const leaf=material('Floating amber leaves',.69);
  function emit(batch,a,b,c,d){
    const norm=V().crossVectors(b[0].clone().sub(a[0]),c[0].clone().sub(a[0])).normalize();
    for(const [p,rgb,u,v,n] of d?[a,b,c,a,c,d]:[a,b,c]){
      batch.p.push(p.x,p.y,p.z);batch.c.push(rgb.r,rgb.g,rgb.b);
      batch.uv.push(u,v);
      const m=n||norm;batch.n.push(m.x,m.y,m.z);
    }
  }
  const up=V(0,1,0),forward=V(0,0,1),right=V(1,0,0);
  const radial=a=>V(sin(a),0,cos(a));
  // The profile runs from bottom to top on outer walls, then back down inner walls.
  function turn(batch,origin,axis,profile,N=24,angle=0,smooth=true){
    const X=V().crossVectors(axis,Math.abs(axis.y)>.95?forward:up).normalize(),Z=V().crossVectors(X,axis);
    const sides=Array.from({length:N},(_,i)=>X.clone().multiplyScalar(sin(i*TAU/N+angle)).addScaledVector(Z,cos(i*TAU/N+angle)));
    for(let j=1;j<profile.length;j++){
      const [r0,y0,c0]=profile[j-1],[r1,y1,c1]=profile[j];
      const dy=y1-y0,dr=r1-r0;
      for(let i=0;i<N;i++){
        const vert=(ii,r,y,t,c)=>{
          const n=sides[ii%N];
          const norm=smooth?n.clone().multiplyScalar(dy).addScaledVector(axis,-dr).normalize():null;
          return [origin.clone().addScaledVector(n,r).addScaledVector(axis,y),C(c),ii/N,(j-1+t)/(profile.length-1),norm];
        };
        const a=vert(i,r0,y0,0,c0),b=vert(i+1,r0,y0,0,c0),c=vert(i+1,r1,y1,1,c1),d=vert(i,r1,y1,1,c1);
        if(!r0)emit(batch,a,c,d);else if(!r1)emit(batch,a,b,c);else emit(batch,a,b,c,d);
      }
    }
  }
  const size=y=>.39+.061*sin(y*Math.PI*.935)+.005*y;
  const N=20;
  const points=[0,.008,.057,.146,.233,.329,.38,.473,.584,.709,.795,.88,.93,.982,.992,1];
  const tones=['#b87438','#a76937','#bb7b3e','#92562d','#b57338','#9f5d2a','#be8041','#b6733a'];
  for(let i=0;i<N;i++){
    const a=TAU*i/N,angle=Math.PI/N,top=.987+rand()*.026,slot=(i*5+Math.floor(i/3))%6;
    const wood=C(tones[(i+Math.floor(i*.6))%tones.length]);
    const rings=points.map((y,k)=>{
      let t=y*top,r=size(t),shrink=k===0?.006:k===points.length-1?.007:0;
      return [[-.897,-.044],[.897,-.044],[.982,-.037],[.982,-.006],[.89,0],[-.89,0],[-.982,-.006],[-.982,-.037]].map(([s,o],j)=>{
        const radius=r+o+Math.sign(-.022-o)*shrink;
        const theta=a+s*angle*(1-10*shrink);
        let yy=t+y**14*(.004*sin(i*12.3)*s);
        return radial(theta).multiplyScalar(radius).addScaledVector(up,yy);
      });
    });
    for(let j=0;j<8;j++)for(let k=1;k<points.length;k++){
      const side=[.53,.62,.45,.7,1,1.25,.45,.55][j];
      const attr=(l,index,v)=>{
        let y=points[l]*top,ambient=.94;
        for(let level of [.094,.427,.835])ambient=Math.min(ambient,.62+.38*Math.min(1,Math.abs(y-level)/.083));
        const fade=ambient*(.7+.3*Math.min(1,y*5))*(y>.981?1.1:1);
        return [rings[l][index%8],wood.clone().multiplyScalar(side*fade),(slot+.024+.952*v)/6,points[l]];
      };
      emit(staves,attr(k-1,j,0),attr(k,j,0),attr(k,j+1,1),attr(k-1,j+1,1));
    }
    for(let k of [0,points.length-1]){
      let pos=radial(a).multiplyScalar(size(points[k]*top)-.022).addScaledVector(up,top*points[k]);
      const light=wood.clone().multiplyScalar(k?1.37:.39);
      const vert=j=>[rings[k][j%8],light.clone().multiplyScalar(j%3===0?.91:1),.5+.5*sin(j*TAU/8),.5+.5*cos(j*TAU/8)];
      for(let j=0;j<8;j++)emit(rim,[pos,light,.5,.5],vert(k?j+1:j),vert(k?j:j+1));
    }
  }
  const seam=0x45271e;
  turn(rim,V(),up,[[0,.006,seam],...points.map(y=>[size(.01+y*.954)-.026,.01+y*.954,seam])],40);
  // Solid floor on the interior and dark joint backing just below the rim.
  turn(rim,V(),up,[[size(.964)-.026,.964,seam],[size(.964)-.035,.964,seam],[size(.91)-.041,.903,seam],[0,.903,seam]],40);
  for(let [level,w,phase] of [[.094,.076,.43],[.427,.058,-.51],[.835,.078,.83]]){
    const lo=level-w/2,hi=level+w/2;
    turn(hoops,V(),up,[
      [size(lo)-.015,lo,0x29323b],[size(lo)+.005,lo,0x384555],[size(lo+.006)+.009,lo+.006,0x78889a],
      [size(lo+.01)+.009,lo+.01,0x414957],[size(hi-.011)+.009,hi-.011,0x515d6e],
      [size(hi-.005)+.009,hi-.005,0x838e97],[size(hi)+.005,hi,0x8c939c],[size(hi)-.016,hi,0x353d4d]
    ],60);
    const overlap=[];
    for(let j=0;j<=4;j++){
      const a=phase+(j-2)*.063;
      const strip=[];
      for(let [off,l,c] of [[.006,lo,0x3c4143],[.014,lo+.004,0x606977],[.014,hi-.005,0x414b5a],[.006,hi,0x768392]]){
        strip.push([radial(a).multiplyScalar(size(l)+off).addScaledVector(up,l),C(c),j*.25,(l-lo)/w]);
      }
      overlap.push(strip);
      if(j)for(let i=0;i<3;i++)emit(hoops,overlap[j-1][i],strip[i],strip[i+1],overlap[j-1][i+1]);
    }
    for(let a of [phase-.073,phase+.073,phase+1.85,phase+3.7,phase+5.23]){
      const vec=radial(a),o=vec.clone().multiplyScalar(size(level)+(Math.abs(a-phase)<.1?.014:.009)).addScaledVector(up,level);
      turn(hoops,o,vec,[[.016,-.003,0x29292c],[.015,.002,0x30353c],[.012,.006,0xb17e48],[.008,.01,0xe2b874],[0,.012,0xab7543]],10);
    }
  }
  // A hollow swan-neck casting and a dark bore under the raised lip.
  const pivot=V(0,.27,.43);
  turn(brass,pivot,forward,[[.073,-.041,0x522c14],[.079,.009,0x5b391e],[.076,.018,0xae7037],[.063,.023,0xebaf58],[.052,.023,0xb86f2a],[.039,.027,0x77481c]],24);
  turn(brass,pivot,forward,[[.051,.023,0x75572e],[.054,.032,0xdea555],[.054,.047,0xad7436],[.044,.055,0xf6be66],[.03,.056,0x8b582b]],8,.38,false);
  turn(brass,pivot,forward,[[.035,.05,0x875026],[.034,.08,0xc58b36],[.037,.092,0xe0a347],[.036,.114,0xb17731],[.026,.125,0xdb9d41]],20);
  let last;
  for(let i=0;i<=8;i++){
    const a=i*Math.PI/16;
    const o=pivot.clone().add(V(0,-.059*(1-cos(a)),.122+.059*sin(a)));
    const ring=[];
    for(let j=0;j<16;j++){
      const t=j*TAU/16;
      const norm=V(sin(t),-cos(t)*cos(a),-cos(t)*sin(a));
      ring.push([o.clone().addScaledVector(norm,.026),C(0xca8a39),j/16,i/8,norm]);
    }
    if(last) for(let j=0;j<16;j++)emit(brass,last[j],last[(j+1)%16],ring[(j+1)%16],ring[j]);
    last=ring;
  }
  turn(brass,V(0,.211,.611),V(0,-1,0),[[.026,-.004,0xb0752e],[.026,.016,0xc88b33],[.031,.022,0xffc569],[.031,.036,0xb07735],[.028,.04,0xf5bf6a],[.02,.04,0xd3923d],[.02,.009,0x442613],[0,.009,0x251a13]],20);
  turn(brass,V(0,.29,.532),up,[[.027,0,0xab6727],[.032,.021,0xf8be68],[.029,.032,0x995624],[.014,.035,0x845026],[.014,.068,0xe2b554]],16);
  turn(enamel,V(0,.357,.532),right,[[0,-.077,0xad2f20],[.014,-.077,0xce4931],[.019,-.069,0xf06037],[.012,-.023,0xb92c23],[.017,0,0xee5931],[.012,.023,0xc44126],[.019,.069,0xcf3829],[.014,.077,0xf1683d],[0,.077,0xba321e]],12);
  turn(brass,V(0,.357,.532),up,[[.012,.012,0xa86325],[.013,.019,0xf7bf60],[0,.02,0xc08736]],8);
  const waterHeight=.922;
  const centre=[V(0,waterHeight,0),C(0xffffff),.5,.5,up];
  const edge=a=>[radial(a).multiplyScalar(.38).addScaledVector(up,waterHeight),C(0xffffff),.5+.5*sin(a),.5+.5*cos(a),up];
  for(let j=0;j<72;j++)emit(water,centre,edge(TAU*j/72),edge(TAU*(j+1)/72));
  for(let [x,z,angle,scale] of [[.218,-.138,.76,1.23],[-.189,.172,2.29,.81],[.08,-.21,1.55,.69]]){
    const centre=V(x,waterHeight+.004,z),A=radial(angle),B=radial(angle+Math.PI/2);
    const point=(u,v,h,c)=>[centre.clone().addScaledVector(A,u*scale).addScaledVector(B,v*scale).addScaledVector(up,h),C(c),u*7+.5,v*14+.5];
    let last=null;
    for(let [u,v,h] of [[-.044,.002,.002],[-.037,.016,.002],[-.025,.023,.001],[-.01,.024,0],[.007,.021,0],[.021,.016,.001],[.057,.00125,.009]]){
      const offset=.004*Math.sin(u*47);
      const p=[point(u,offset-v,h,0xe55615),point(u,offset-.001,h+.004,0xf88c18),point(u,offset+.001,h+.004,0xffcb40),point(u,offset+v,h,0xffaf22)];
      if(last)for(let j=0;j<3;j++)emit(leaf,last[j],p[j],p[j+1],last[j+1]);
      last=p;
    }
    emit(leaf,point(-.065,.005,.005,0xae461b),point(-.038,-.007,.005,0x874215),point(-.034,-.003,.006,0xc76015),point(-.065,.008,.005,0xc45d11));
  }
  for(const {mat,p,uv,c,n} of batches) {
    const g=new THREE.BufferGeometry();
    for(let [key,data,count] of [['position',p,3],['color',c,3],['uv',uv,2],['normal',n,3]])g.setAttribute(key,new THREE.Float32BufferAttribute(data,count));
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;group.add(mesh);
  }
  return group;
}
