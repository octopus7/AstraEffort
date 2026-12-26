import * as THREE from 'three';

// 부두 나무 말뚝. The toe sits at y=0. Marks on the bark show an old
// waterline about 28 cm above it. 36 cm diameter, 1.16 m standing.
export const view=[.46,.47,1];
const TAU=Math.PI*2, V=(x,y,z)=>new THREE.Vector3(x,y,z);
const polar=(a,y,r)=>V(r*Math.sin(a),y,r*Math.cos(a));
const tint=(c,f)=>c.clone().multiplyScalar(f);

function timber(R) {
  const c=document.createElement('canvas'),size=1024;
  c.width=c.height=size; const ctx=c.getContext('2d');
  const line=(p,ink,width)=>{
    ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke();
  };
  function ellipse(x,y,w,h,ink) {
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);ctx.fillStyle=ink;ctx.fill();
  }
  const base=ctx.createLinearGradient(0,0,18,size);
  for(const [t,col] of [[0,'#bc8053'],[.06,'#a96a40'],[.12,'#925636'],[.24,'#ad6938'],[.38,'#825032'],[.45,'#b87342'],[.61,'#a66238'],[.71,'#8e5736'],[.75,'#816044'],[.783,'#596343'],[.797,'#3d5241'],[.88,'#43504a'],[1,'#384043']])
    base.addColorStop(t,col);
  ctx.fillStyle=base;ctx.fillRect(0,0,size,size);
  const knots=[[49,141,11,27],[150,449,19,45],[347,259,18,38],[503,593,26,51],[601,142,10,21],[783,405,14,38],[859,624,21,52],[972,529,9,28],[340,814,15,24]];
  function flow(x,y) {
    let s=4*Math.sin(x*.032+y*.017)+3*Math.sin(x*.095-y*.032)+9*Math.sin(.005*y+x*.027);
    for(const [u,v,w,h] of knots){
      const dx=(x-u)/w,dy=(y-v)/h;
      if(Math.abs(dx)<3.7&&Math.abs(dy)<4.7)s+=Math.tanh(dx*5)*w*1.25*Math.exp(-dx*dx*.28-dy*dy*.49);
    }
    return s;
  }
  for(let i=0;i<710;i++){
    const x=R()*size,y=R()*(size+370)-360,len=43+R()*630;
    const w=i<95?12+R()*31:1+R()**3*7;
    const stroke=t=>{
      const points=[];
      for(let k=0;k<=28;k++){
        const v=y+len*k/28;
        points.push([x+t+flow(x,v)+R()*.8,v]);
      }
      return points;
    };
    let path=stroke(0);
    const light=R()<.41;
    for(const delta of (x<40||x>size-40?[-size,0,size]:[0])){
      ctx.save();ctx.translate(delta,0);
      line(path,light?'rgba(255,210,130,.087)':'rgba(45,22,16,.121)',w);
      if(i>=95&&i%3===0) line(path.map(([u,v])=>[u+w*.6,v]),'rgba(255,220,158,.20)',1.3);
      ctx.restore();
    }
  }
  for(const [x,y,w,h] of knots) {
    ellipse(x,y,w*.99,h,'rgba(93,49,22,.82)');
    for(let i=0;i<4;i++){
      const pts=[];
      for(let j=0;j<=44;j++){
        const t=TAU*j/44,m=(.30+i*.33)*(1+.09*Math.sin(3*t));
        pts.push([x+w*Math.cos(t)*m+.13*w*Math.sin(t),y+h*Math.sin(t)*m]);
      }
      line(pts,'rgba(55,28,18,.57)',3+i);
      line(pts.map(([x,y])=>[x+1.9,y-1]),'rgba(238,172,96,.64)',1+i*.55);
    }
    ellipse(x+1,y,w*.31,.34*h,'#482719');
  }
  for(let i=0;i<60;i++){
    const x=R()*size,y=R()*size,len=R()*180+37;
    const p=[];
    for(let j=0;j<=8;j++){
      const v=y+j*len/8;
      p.push([x+flow(x,v)+R()*2,v]);
    }
    for(let j=1;j<9;j++){
      const w=Math.sin(Math.PI*j/9)*(i%4===0?5:2);
      line([p[j-1],p[j]].map(([x,y])=>[x+1+w*.45,y+.7]),'rgba(255,211,142,.43)',w*.66);
      line([p[j-1],p[j]],'rgba(42,22,14,.61)',w);
    }
  }
  for(let i=0;i<245;i++){
    const x=R()*size,y=792+Math.sin(x*.038)*8+R()*105;
    ellipse(x,y,R()*11,2+R()*42,'rgba(71,97,59,.27)');
    ellipse(x,y-11,R()*5,1+R()*9,'rgba(172,160,89,.22)');
  }
  const map=new THREE.CanvasTexture(c);map.name='Peeled grain, whorls and tide mark';
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4; map.wrapS=THREE.RepeatWrapping;return map;
}

function heartwood(R){
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d');
  g.fillStyle='#c4915b';g.fillRect(0,0,512,512);
  for(let i=0;i<39;i++){
    const radius=6+i*7.9+R()*3;
    g.beginPath();
    for(let j=0;j<=109;j++){
      const t=TAU*j/109,r=radius*(1+.052*Math.sin(3*t)+.045*Math.sin(5*t+i*.085)+.013*Math.sin(t*11))+R()*1.2;
      g.lineTo(237+r*Math.cos(t),269+r*Math.sin(t));
    }
    g.closePath();g.strokeStyle=i%3===0?'rgba(102,45,12,.44)':'rgba(123,59,22,.29)';
    g.lineWidth=2+R()*4;g.stroke();
    g.translate(1,1);g.strokeStyle='rgba(244,202,133,.54)';g.lineWidth=1.75;g.stroke();g.translate(-1,-1);
  }
  for(const a of [.17,1.2,2.14,2.68,3.58,4.71,5.88]){
    const len=R()*118+59;
    g.beginPath();
    for(let j=0;j<=9;j++){
      const r=266-len*j/9,t=a+(R()-.5)*.06;
      g.lineTo(256+r*Math.sin(t),256+r*Math.cos(t));
    }
    g.lineTo(256+264*Math.sin(a+.035),256+264*Math.cos(a+.035));g.closePath();
    g.fillStyle='rgba(66,31,17,.88)';g.fill();
  }
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;map.name='Radial checks and sawed growth rings';return map;
}

export function createProp(){
  let seed=353104;
  const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const prop=new THREE.Group();prop.name='부두 나무 말뚝';
  function batch(name,roughness,metalness=0,map=null){
    const p=[],c=[],uv=[],indices=[];
    return {
      v(pos,color,s,t){p.push(...pos.toArray()); c.push(color.r,color.g,color.b);uv.push(s,t);return p.length/3-1},
      tri(a,b,d,flip=false){indices.push(a,flip?d:b,flip?b:d)},
      quad(a,b,d,e,flip=false){this.tri(a,b,d,flip);this.tri(a,d,e,flip)},
      finish(){
        const geo=new THREE.BufferGeometry();
        for(const [name,data,k] of [['position',p,3],['color',c,3],['uv',uv,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(data,k));
        geo.setIndex(indices);geo.computeVertexNormals();
        prop.add(new THREE.Mesh(geo,new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true})));
      }
    };
  }
  const post=batch('Seawater-weathered oak',.85,0,timber(R));
  const cut=batch('Honey oak end grain',.83,0,heartwood(R));
  const metal=batch('Blued iron with salt corrosion',.55,.69);
  const rope=batch('Three-ply tarred flax',.95);
  const whipping=batch('Dark waxed twine',.82);
  const shells=batch('Limpet shells and barnacle cups',.86);
  const white=new THREE.Color(0xffffff);
  const slices=48;
  const columns=Array.from({length:slices},(_,i)=>({
    angle:TAU*(i+(R()-.5)*.25)/slices, grain:.87+R()*.19,
    dr:(R()-.5)*.006, edge:R()*.014,
    split:[1,18,30,34,44].includes(i)? .019+R()*.019:0,
    toe:[5,15,21,40].includes(i)? .009+R()*.018:0
  }));
  function radius(a,y){
    return .187-.013*y+.006*Math.sin(3*a+.6*y)+.004*Math.cos(8*a-.2*y)+.003*Math.cos(5*a+2*y);
  }
  const rings=[[0,-.012,.6],[.019,-.002,.85],[.111,.001,.88],[.226,-.001,.83],[.275,0,.97],
    [.33,0,1],[.53,.001,1],[.657,0,1],[.714,0,.73],[.879,0,.77],[.929,0,1],
    [.964,0,.85],[1.045,0,.7],[1.07,0,1],[1.128,0,1],[1.153,-.009,1.08],[1.164,-.023,1.28]];
  let previous=[],top=[],toe=[];
  for(const [y,offset,gain] of rings){
    const now=[];
    for(let j=0;j<=slices;j++){
      const {angle,dr,grain,edge,split,toe:base}=columns[j%slices];
      const a=angle+Math.sin(y*6+angle*3)*.016;
      const dy=y>1.08?-edge-split*.6:y>.244&&y<.33?Math.sin(4*a)*.008:0;
      const loss=split*Math.max(0,(y-.892)/.272)+base*Math.max(0,(.46-y)/.46);
      const r=radius(a,y)+dr+offset-loss;
      const pt=polar(a,y+dy,r);
      now.push(post.v(pt,tint(white,grain*gain*(1-loss*17)),j/slices,y/1.164));
      if(y===1.164)top.push(pt); if(y===0)toe.push(pt);
      if(j&&previous.length)post.quad(previous[j-1],previous[j],now[j],now[j-1]);
    }
    previous=now;
  }
  for(const pts of [top,toe]){
    const center=cut.v(V(0,pts===top?1.158:0,0),white,.5,.5);
    const rim=pts.map(p=>cut.v(p,tint(white,pts===top?1:.56),.5+p.x*2.73,.5-p.z*2.73));
    for(let j=0;j<slices;j++)cut.tri(center,rim[j],rim[j+1],pts===toe);
  }
  // A flat, rolled-iron hoop with a rounded lip and upset bolt heads.
  const iron=new THREE.Color(0x424952),rust=new THREE.Color(0x895636);
  const strip=[];
  for(const [y,d,f] of [[.958,-.003,.43],[.959,.009,.75],[.967,.015,1.3],[.974,.015,.98],[1.025,.015,1],[1.036,.015,1.34],[1.042,.009,.82],[1.042,-.004,.57]]){
    const row=[];
    for(let j=0;j<=slices;j++){
      const a=TAU*j/slices;
      const col=iron.clone().lerp(rust,Math.max(0,Math.sin(a*6.2+y*32)-.4)*R()+R()*.09);
      row.push(metal.v(polar(a,y+.002*Math.sin(3*a),radius(a,y)+d),tint(col,f),j/slices,(y-.958)/.084));
      if(j&&strip.length){
        const last=strip.at(-1);
        metal.quad(last[j-1],last[j],row[j],row[j-1]);
      }
    }
    strip.push(row);
  }
  function rosette(mesh,a,y,s,r,profile,base,steps,dev=.04){
    const side=polar(a+Math.PI/2,0,1),up=V(0,1,0);
    let prev=[];
    const noise=Array.from({length:steps},()=>1+(R()-.5)*dev);
    for(const [h,w,f] of profile){
      const row=[];
      for(let k=0;k<steps;k++){
        const t=TAU*(k+.5)/steps,l=s*w*noise[k];
        const pt=polar(a,y,r+h*s).addScaledVector(side,l*Math.cos(t)).addScaledVector(up,l*Math.sin(t));
        row.push(mesh.v(pt,tint(base,f),.5+w*Math.cos(t)*.46,.5+w*Math.sin(t)*.46));
      }
      if(prev.length)for(let k=0;k<steps;k++)mesh.quad(prev[k],prev[(k+1)%steps],row[(k+1)%steps],row[k]);
      prev=row;
    }
    const h=profile.at(-1)[0],f=profile.at(-1)[2];
    const cp=mesh.v(polar(a,y,r+h*s),tint(base,f),.5,.5);
    for(let k=0;k<steps;k++)mesh.tri(cp,prev[k],prev[(k+1)%steps]);
  }
  for(let j=0;j<8;j++){
    const a=TAU*j/8+.09;
    rosette(metal,a,1,.018,radius(a,1)+.014,[[-.39,1,.37],[.09,1,.7],[.53,.69,1.3],[.58,.5,1.11]],
      new THREE.Color(0x867665),8);
  }

  // Continuously swept lay. Each turn is a true spiral, then the
  // working end doubles over the bight before falling down the post.
  const track=[],end=.25;
  for(let i=0;i<=120;i++) {
    const t=i/120,a=end-TAU*3.46*(1-t),y=.714+t*.156;
    track.push(polar(a,y,radius(a,y)+.019-.022*Math.max(0,1-t*20)));
  }
  for(const [a,y,r] of [[.46,.874,.207],[.65,.869,.219],[.76,.849,.234],[.75,.817,.237],[.64,.781,.234],
    [.52,.747,.236],[.36,.712,.235],[.29,.687,.222],[.39,.662,.206],[.56,.664,.204],[.72,.686,.207],
    [.83,.714,.232],[.75,.738,.269],[.58,.728,.275],[.45,.683,.264],[.37,.624,.25],[.36,.564,.247],[.45,.524,.235]])
    track.push(polar(a,y,r));
  const curve=new THREE.CatmullRomCurve3(track);
  curve.arcLengthDivisions=1200;
  const length=curve.getLength(),count=Math.ceil(length*82),around=15;
  let last=[],normal;
  const honey=new THREE.Color(0xd5a362);
  for(let i=0;i<=count;i++){
    const t=i/count,pos=curve.getPointAt(t),tangent=curve.getTangentAt(t);
    if(!normal)normal=V(pos.x,0,pos.z).normalize();
    const side=tangent.clone().cross(normal).normalize();
    normal=side.clone().cross(tangent).normalize();
    const row=[];
    for(let j=0;j<around;j++){
      const a=TAU*j/around,twist=(a-TAU*t*length/.185)*3;
      const ridge=Math.cos(twist),rad=.0213*(1+.103*ridge)*(i===count?.86:1);
      const pt=pos.clone().addScaledVector(normal,rad*Math.cos(a)).addScaledVector(side,rad*Math.sin(a));
      const f=(.81+.175*ridge-.19*Math.max(0,-ridge)**3)*(i===count?.78:1);
      row.push(rope.v(pt,tint(honey,f),t,j/around));
    }
    if(i)for(let j=0;j<around;j++)rope.quad(last[j],last[(j+1)%around],row[(j+1)%around],row[j]);
    if(i===count||!i){
      const center=rope.v(pos,tint(honey,.58),t,.5);
      for(let j=0;j<around;j++)rope.tri(center,row[j],row[(j+1)%around],!i);
    }
    last=row;
  }
  // Small round turns of waxed whipping keep the bitter end from unlaying.
  const e=curve.getPointAt(1),d=curve.getTangentAt(1);
  const s=d.clone().cross(normal).normalize();
  const pitch=.0054,tar=new THREE.Color(0x553d31);
  for(let turn=0;turn<4;turn++){
    let prev=[];
    for(let j=0;j<=18;j++){
      const ang=TAU*j/18,radial=normal.clone().multiplyScalar(Math.cos(ang)).addScaledVector(s,Math.sin(ang));
      const row=[];
      for(let i=0;i<7;i++){
        const phi=TAU*i/7;
        const p=e.clone().addScaledVector(d,-.008-pitch*turn+.003*Math.sin(phi)).addScaledVector(radial,.022+.003*Math.cos(phi));
        row.push(whipping.v(p,tint(tar,.74+.21*Math.cos(phi)),j/18,i/7));
      }
      if(j)for(let i=0;i<7;i++)whipping.quad(prev[i],row[i],row[(i+1)%7],prev[(i+1)%7]);
      prev=row;
    }
  }
  for(const [a,y,n] of [[-.38,.23,8],[.49,.153,11],[1.53,.235,6],[2.42,.131,8],[3.18,.246,6],[4.5,.14,10]]) {
    for(let i=0;i<n;i++) {
      const angle=a+(R()-.5)*.76,yy=y+(R()-.5)*.107,s=.008+R()*.018;
      const color=new THREE.Color(0xada38e).lerp(new THREE.Color(0x797f76),R());
      rosette(shells,angle,yy,s,radius(angle,yy)-.005,[[0,1,.54],[.29,.94,.82],[.89,.61,1.28],[.94,.46,1.47],[.69,.34,.23],[.39,.31,.1]],color,7,.33);
    }
  }
  for(const mesh of [post,cut,metal,rope,whipping,shells])mesh.finish();
  return prop;
}
