import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.55,.35,1];

// Freestanding 13.5 m brick stack, ash door on +Z.
export function createProp() {
  const root = new THREE.Group();
  const parts = new Map();
  const { PI, sin, cos, atan2 } = Math, tau = PI * 2;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  function paint(name,color,roughness=.68,metalness=0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  // Bake the transforms once, then batch per finish.
  function add(mat,geo,x=0,y=0,z=0,ry=0,rz=0) {
    if(rz) geo.rotateZ(rz);
    if(ry) geo.rotateY(ry);
    geo.translate(x,y,z);
    if(!parts.has(mat)) parts.set(mat,[]);
    parts.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish() {
    for(const [mat,list] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list),mat);
      mesh.name=mat.name;
      root.add(mesh);
    }
    return root;
  }
  function block(mat,x,y,z,w,h,d,b=0,ry=0,rz=0) {
    add(mat,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),x,y,z,ry,rz);
  }
  function rod(mat,p,q,r,n=10) {
    const a=V(...p), b=V(...q), v=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(r,r,v.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
    add(mat,g,...a.lerp(b,.5).toArray());
  }
  function pipe(mat,points,r,steps=20,n=8) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    add(mat,new THREE.TubeGeometry(curve,steps,r,n,false));
  }
  function at(a,r,y,t=0) {
    return [r*sin(a)+t*cos(a),y,r*cos(a)-t*sin(a)];
  }
  // Continuous radial normals, sharp profile breaks and an unwrapped circumference.
  function turn(mat,profile,N=48,phase=0) {
    const pos=[],uv=[],norm=[],idx=[];
    for(let j=1;j<profile.length;j++) {
      const [r0,y0]=profile[j-1], [r1,y1]=profile[j];
      const dr=r1-r0,dy=y1-y0,len=Math.hypot(dr,dy);
      const start=pos.length/3;
      for(let i=0;i<=N;i++) {
        const a=phase+tau*i/N,s=sin(a),c=cos(a);
        pos.push(r0*s,y0,r0*c,r1*s,y1,r1*c);
        norm.push(dy*s/len,-dr/len,dy*c/len,dy*s/len,-dr/len,dy*c/len);
        uv.push(i/N,(j-1)/(profile.length-1),i/N,j/(profile.length-1));
        const k=start+i*2;
        if(i<N) idx.push(k,k+2,k+1,k+1,k+2,k+3);
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [attr,data,size] of [['position',pos,3],['uv',uv,2],['normal',norm,3]])
      g.setAttribute(attr,new THREE.Float32BufferAttribute(data,size));
    g.setIndex(idx);
    add(mat,g);
  }
  let seed=937;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function masonry(name,cols,rows,design=()=>'red',soot=0) {
    const mat=paint(name,0xb45a3b,.9);
    if(typeof document==='undefined') return mat;
    const tex=document.createElement('canvas');
    const W=tex.width=cols*60, H=tex.height=rows*32;
    const ctx=tex.getContext('2d');
    ctx.fillStyle='#8b7366'; ctx.fillRect(0,0,W,H);
    const palette={
      red:['#b35036','#c36443','#af4f37','#ab4932','#bd5638','#c85f3c','#b9573e','#cb704e','#a74630','#a55742'],
      pale:['#d69a66','#eac18b','#e0b47c','#d59e6a','#e8b582'],
      blue:['#364648','#465355','#4e5452','#41494a'],
      ox:['#8d4436','#8b4030','#934438','#9c5039','#a54a35']
    };
    const select=a=>a[Math.floor(rand()*a.length)];
    const tone=ctx.createLinearGradient(0,0,0,32);
    tone.addColorStop(0,'#fff3be70');tone.addColorStop(.14,'#ffd19619');
    tone.addColorStop(.55,'#743c2c00');tone.addColorStop(.9,'#52191135');tone.addColorStop(1,'#3c191b68');
    function rounded(x,y,w,h,r) {
      ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
    }
    for(let j=0;j<rows;j++) {
      for(let i=0;i<cols;i++) {
        const x=(i-.5*(j%2))*60,y=H-(j+1)*32;
        const col=select(palette[design(i,j)]),round=1.5+rand()*2;
        const dy=rand()*.9;
        for(let off=0;off<=(x<0?W:0);off+=W) {
          ctx.save();ctx.translate(x+off,y+dy);
          ctx.fillStyle='#632f24';rounded(.25,.3,59.5,30.7,round);
          ctx.fillStyle=col;rounded(.95,.85,57.8,28.6,round);
          ctx.fillStyle=tone;rounded(.95,.85,57.8,28.6,round);
          ctx.fillStyle='#ffe2b344';ctx.fillRect(3,1.4,53,.9);
          for(let f=0;f<14;f++) {
            ctx.fillStyle=rand()<.56?'#88311f39':'#ffdfac29';
            ctx.fillRect(4+rand()*47,4+rand()*22,1+rand()*5,.6+rand()*1.4);
          }
          ctx.restore();
        }
      }
    }
    const veil=ctx.createLinearGradient(0,0,0,H);
    veil.addColorStop(0,'rgba(29,30,31,'+soot+')');veil.addColorStop(.16,'#50251909');
    veil.addColorStop(.78,'#50251900');veil.addColorStop(1,'#321f2338');
    ctx.fillStyle=veil;ctx.fillRect(0,0,W,H);
    for(let i=0;i<cols*3;i++){
      const x=rand()*W, w=6+rand()*36,h=(rand()*.35+.09)*H;
      const drip=ctx.createLinearGradient(x,0,x,h);
      drip.addColorStop(0,'rgba(42,29,24,'+(.1+soot*.2)+')');drip.addColorStop(1,'#4a271500');
      ctx.fillStyle=drip;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+w,0);
      ctx.lineTo(x+w*.45,h);ctx.fill();
    }
    const map=new THREE.CanvasTexture(tex);
    map.colorSpace=THREE.SRGBColorSpace;map.wrapS=THREE.RepeatWrapping;map.anisotropy=6;
    mat.color.set(0xffffff);mat.map=map;
    return mat;
  }

  const iron=paint('Bottle green cast iron',0x214344,.49,.37);
  const edge=paint('Oxidized strap edges',0x48706a,.46,.44);
  const steel=paint('Annealed iron hoop',0x354247,.46,.53);
  const copper=paint('Weathered copper conductor',0xbf673e,.46,.5);
  const brass=paint('Antique bronze fasteners',0xe5a357,.38,.58);
  const ash=paint('Soot in the flue',0x302b2d,.98);
  const dark=paint('Sooted firebrick',0x654137,.92);
  const plinth=paint('Bush hammered basalt',0x756a62,.88);
  const trim=paint('Honed sandstone',0xe3b882,.8);
  const buff=paint('Yellow clay header',0xce8e57,.85);
  const red=paint('Oxide red clay',0xb25037,.82);
  const flare=paint('Kiln fired cornice',0x8f3928,.8);
  const white=paint('Cream glazed insulators',0xf7e3b9,.35);
  const brick=masonry('Raking red stock brick',28,60,(i,j)=>{
    if(j===2||j===6||j===51||j===55)return 'pale';
    if(j===4)return (i%2?'red':'blue');
    if(j>=52&&j<=54) {
      const k=(2*i-j%2+56)%8;
      if(k===(j===53?1:0)||k===(j===53?5:6))return 'blue';
      if(k===(j===53?3:2))return 'pale';
    }
    return j<2 || j>55?'ox':'red';
  },.5);
  const baseBrick=masonry('Pressed plinth brick',12,12,(_,j)=>j===10?'ox':'red');
  function square(mat,y,h,w,b=.025) {block(mat,0,y,0,w,h,w,b);}
  square(plinth,.15,.3,4.22,.052);
  square(trim,.365,.15,4.09);
  square(flare,.509,.16,3.9);
  square(baseBrick,1.407,1.76,3.72,.012);
  square(flare,2.275,.13,3.82);
  square(buff,2.37,.1,3.93);
  square(trim,2.487,.16,4.05,.036);
  square(iron,2.59,.095,4.1,.033);
  square(edge,2.64,.038,4.06,.012);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    for(let i=0;i<5;i++){
      const w=i%2?.23:.36;
      block(i===0||i===4?buff:flare,sx*(1.899-w*.5),.745+i*.319,sz*(1.899-w*.5),w,.308,w,.015);
    }
  }
  // Brick relieving arch and the slatted two-strap clean-out hatch.
  const cy=1.47,R=.555;
  function door(mat,r,z,bottom){
    const sh=new THREE.Shape();
    sh.moveTo(-r,bottom);sh.lineTo(r,bottom);sh.lineTo(r,cy);
    sh.absarc(0,cy,r,0,PI,false);sh.closePath();
    add(mat,new THREE.ExtrudeGeometry(sh,{depth:.052,bevelThickness:.012,bevelSize:.01,bevelSegments:1,curveSegments:14}),0,0,z);
  }
  door(ash,.595,1.849,.6);
  door(edge,.551,1.905,.645);
  door(iron,.473,1.968,.715);
  function wedge(mat,x,y,z,a,b,ri,ro,depth,bevel=.007) {
    const s=new THREE.Shape();
    s.moveTo(ri*cos(a),ri*sin(a));s.lineTo(ro*cos(a),ro*sin(a));
    s.lineTo(ro*cos(b),ro*sin(b));s.lineTo(ri*cos(b),ri*sin(b));s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
    add(mat,g,x,y,z);
  }
  for(let i=0;i<13;i++){
    const a=i*PI/13;
    wedge(i===6?trim:i%2?buff:trim,0,cy,1.824,a+.017,a+PI/13-.017,i===6?.554:.596,i===6?.849:.788,i===6?.196:.17);
  }
  for(const s of [-1,1])for(let j=0;j<4;j++)
    block(j%2?buff:trim,.694*s,.713+j*.214,1.907,.19,.202,.17,.009);
  block(trim,0,.565,1.92,1.725,.125,.34,.022);
  for(let j=0;j<6;j++)block(ash,0,1.39+.076*j,2.024,.62-Math.max(0,j-3)*.071,.04,.029,.008);
  for(const y of [.84,1.265]) {
    block(edge,-.245,y,2.049,.645,.09,.059,.011);
    rod(steel,[-.519,y-.099,2.089],[-.519,y+.099,2.089],.049);
    for(const x of [-.364,-.016]) rod(brass,[x,y,2.07],[x,y,2.1],.029,6);
  }
  pipe(brass,[[.289,.873,2.036],[.289,.9,2.14],[.289,1.155,2.14],[.289,1.18,2.036]],.031,12);
  // Tapered main barrel and projecting drip courses.
  turn(flare,[[1.84,2.65],[1.84,2.8],[1.78,2.85],[1.78,3.01],[1.69,3.04]]);
  turn(trim,[[1.8,2.793],[1.84,2.82],[1.84,2.9],[1.8,2.929],[1.749,2.929]]);
  const radius=y=>1.719-.069*(y-2.98);
  turn(brick,[[radius(2.98),2.98],[radius(11.93),11.93]],64,PI);
  turn(flare,[[1.094,11.79],[1.168,11.833],[1.168,12.004],[1.22,12.045],[1.22,12.4],[1.342,12.464],[1.342,12.575]]);
  turn(trim,[[1.147,11.867],[1.201,11.884],[1.201,11.978],[1.17,12.018],[1.139,12.019]]);
  for(let i=0;i<24;i++) {
    const a=tau*i/24;
    block(i%2?red:buff,...at(a,1.212,12.237),.208,.372,.23,.016,a);
  }
  turn(buff,[[1.307,12.527],[1.405,12.584],[1.405,12.71],[1.295,12.767]]);
  turn(masonry('Carbon stained crown brick',26,4,()=> 'ox',.64),[[1.312,12.743],[1.312,13.224]]);
  turn(steel,[[1.302,12.817],[1.35,12.83],[1.35,12.916],[1.3,12.929]]);
  turn(dark,[[1.313,13.158],[1.387,13.192],[1.387,13.361],[1.3,13.39],[.819,13.39],[.819,13.312]]);
  turn(ash,[[.82,13.325],[.82,10.835]]);
  rod(ash,[0,10.77,0],[0,10.852,0],.84,48);
  turn(steel,[[1.357,13.27],[1.419,13.29],[1.419,13.398],[1.37,13.442],[.9,13.442],[.816,13.395],[.814,13.333]]);
  for(let i=0;i<16;i++) {
    const a=tau*i/16;
    rod(ash,at(a,.898,13.44),at(a,1.375,13.44),.008,5);
    for(const dir of [-1,1])rod(edge,at(a+dir*.067,1.239,13.44),at(a+dir*.067,1.239,13.467),.034,6);
  }
  // Tension bands and their bronze draw-bolts.
  for(const y of [3.42,5.37,7.86,10.228,11.55]) {
    const r=radius(y)+.045;
    turn(steel,[[r-.058,y-.074],[r,y-.061],[r,y+.061],[r-.068,y+.072]]);
    turn(edge,[[r,y+.036],[r+.008,y+.054],[r,y+.064]]);
    for(const t of [0,PI]) {
      const a=t+.15;
      for(const k of [-.076,.076])block(steel,...at(a,r+.038,y,k),.054,.192,.12,.014,a);
      rod(brass,at(a,r+.069,y,-.145),at(a,r+.069,y,.145),.038,6);
    }
  }
  // Iron climbing irons with a pair of handholds clearing the crown.
  const side=1.54;
  const climb=y=>y<11.12?radius(y)+.276:Math.min(1.598,radius(11.12)+.276+(y-11.12)*.214);
  for(const d of [-.245,.245]) {
    rod(iron,at(side,climb(2.69),2.69,d),at(side,climb(11.12),11.12,d),.037);
    const path=[11.12,11.58,12.25,13.375,13.803].map(y=>at(side,climb(y),y,d));
    path.push(at(side,1.51,13.92,d),at(side,1.325,13.93,d),at(side,1.224,13.849,d),at(side,1.224,13.45,d));
    pipe(edge,path,.039,30);
    for(const y of [3.42,5.37,7.86,10.228,11.55,12.87])
      rod(steel,at(side,radius(y)-.036,y,d),at(side,climb(y),y,d),.034,8);
  }
  for(let i=0;i<34;i++) {
    const y=2.877+i*.317;
    rod(edge,at(side,climb(y),y,-.26),at(side,climb(y),y,.26),.027,8);
  }
  // Lightning down-conductor on glazed stand-offs.
  const a=-.835;
  const cable=y=>Math.max(1.518,radius(y)+.134);
  pipe(copper,[2.647,4.4,6.5,7.7,8.7,10,11.43,13.12,13.59].map(y=>at(a,cable(y),y)),.026,28);
  for(const y of [3.42,5.37,7.86,10.228,11.55,12.87,13.31]) {
    rod(iron,at(a,radius(y)-.016,y),at(a,cable(y),y),.038);
    rod(white,at(a,cable(y)-.088,y),at(a,cable(y)-.014,y),.057);
  }
  rod(brass,at(a,1.518,13.44),at(a,1.518,14.177),.025);
  rod(copper,at(a,1.518,13.56),at(a,1.518,13.735),.049);
  return finish();
}

