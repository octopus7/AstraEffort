import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.64,.515,1];

// Chimney footing, 4 m lift. Stack 314 on the upper Ø2.4 m joint (Ø1.6 m bore).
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
  function turn(mat,profile,N=48,phase=0,sideHeight=0) {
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
    if(sideHeight)g.rotateZ(-PI/2).translate(0,sideHeight,0);
    add(mat,g);
  }
  // A continuous clipped-square plan. Each long face carries nine full bricks.
  function pier(mat,profile) {
    const pos=[],uv=[],idx=[];
    const ring=([w,h])=>{
      const t=w*.7;
      return [[-t,h,w],[t,h,w],[w,h,t],[w,h,-t],[t,h,-w],[-t,h,-w],[-w,h,-t],[-w,h,t]];
    };
    for(let j=1;j<profile.length;j++){
      const r=ring(profile[j-1]),s=ring(profile[j]);
      for(let k=0;k<8;k++) {
        const n=(k+1)%8, m=pos.length/3,u=(12*Math.floor(k/2)+(k%2)*9)/48;
        const u1=u+(k%2?3:9)/48;
        pos.push(...r[k],...r[n],...s[n],...s[k]);
        uv.push(u,0,u1,0,u1,1,u,1);
        idx.push(m,m+1,m+2,m+2,m+3,m);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();add(mat,g);
  }
  function wedge(mat,x,y,z,a,b,ri,ro,depth,bevel=.007) {
    const s=new THREE.Shape();
    s.moveTo(ri*cos(a),ri*sin(a));s.lineTo(ro*cos(a),ro*sin(a));
    s.lineTo(ro*cos(b),ro*sin(b));s.lineTo(ri*cos(b),ri*sin(b));s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
    add(mat,g,x,y,z);
  }
  let seed=2731;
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

  const iron=paint('Prussian green stove enamel',0x245150,.425,.36);
  const rib=paint('Iron edge patina',0x57857d,.42,.45);
  const steel=paint('Charcoal foundry iron',0x364447,.58,.57);
  const grey=paint('Blued steel bolts',0x72888a,.37,.6);
  const brass=paint('Burnished brass latch',0xe7ac5d,.38,.62);
  const bronze=paint('Weathered bronze trim',0xb7773e,.5,.51);
  const ash=paint('Smoke blackened fireclay',0x302627,.92);
  const abyss=paint('Flue shadow',0x0f1315,1);
  const stone=paint('Quarried slate bed',0x736f6c,.97);
  const sill=paint('Honey dressed sandstone',0xc39267,.84);
  const trim=paint('Cream limestone voussoirs',0xeac18e,.83);
  const terra=paint('Baked terra cotta',0xac5137,.89);
  const ox=paint('Clinker brick jambs',0x86392c,.86);
  const bricks=masonry('Flemish red brick bond',48,17,(i,j)=>{
    if([1,2,15].includes(j))return 'ox';
    if(j===14 && i%2===0)return 'blue';
    return 'red';
  },.24);
  // Clipped corners with rusticated quoins and continuous string courses.
  pier(stone,[[.39,0],[2.01,0],[2.068,.052],[2.068,.234],[2.024,.282],[1.958,.282]]);
  rod(stone,[0,0,0],[0,.212,0],1.57,32);
  pier(sill,[[1.947,.266],[2.004,.292],[2.004,.426],[1.937,.478],[1.827,.478]]);
  pier(bricks,[[1.86,.441],[1.86,2.906]]);
  pier(ox,[[1.84,2.787],[1.952,2.824],[1.952,2.932],[1.885,2.97]]);
  pier(trim,[[1.9,2.923],[2.007,2.939],[2.037,2.975],[2.037,3.054],[2.003,3.082],[1.929,3.082]]);
  pier(steel,[[1.922,3.067],[2.044,3.077],[2.044,3.131],[1.982,3.151]]);
  pier(sill,[[1.988,3.144],[1.555,3.509],[1.51,3.525],[.807,3.525]]);
  pier(iron,[[1.574,3.492],[1.649,3.534],[1.634,3.566],[1.568,3.582],[.816,3.582]]);
  for(let i=0;i<4;i++){
    const a=i*PI/2+PI/4;
    for(let k=0;k<8;k++) {
      const h=.635+k*.288;
      block(k===0||k===7?trim:k%2?ox:terra,...at(a,2.235,h),k%2?.707:.786,.273,.159,.017,a);
    }
    // Anchor plates at the ends of the masonry tie rods.
    const y=2.205;
    block(steel,...at(a,2.319,y),.385,.385,.04,.018,a,PI/4);
    rod(iron,at(a,2.331,y),at(a,2.382,y),.145,12);
    rod(bronze,at(a,2.383,y),at(a,2.439,y),.077,6);
    for(const t of [-.806,.806]){
      const f=i*PI/2;
      rod(stone,at(f,2.045,3.098,t),at(f,1.529,3.531,t*.76),.014,6);
    }
  }
  // Socket collar and a deeply lined fire passage.
  turn(steel,[[1.475,3.551],[1.483,3.641],[1.412,3.696],[1.228,3.713]]);
  turn(rib,[[1.455,3.629],[1.494,3.637],[1.49,3.673],[1.418,3.702],[1.39,3.702]]);
  turn(bronze,[[1.227,3.686],[1.373,3.717],[1.373,3.785],[1.233,3.815]]);
  turn(masonry('Radial neck brick',24,2,()=> 'ox'),[[1.2,3.796],[1.2,3.99]]);
  turn(ox,[[1.2,3.99],[.8,3.99],[.8,3.921]]);
  turn(ash,[[.8,3.921],[.8,3.39]]);
  turn(abyss,[[.8,3.39],[.8,.173]]);
  function firebrick(i,count){
    const a=tau*i/count+.009,b=tau*(i+1)/count-.009;
    const s=new THREE.Shape();
    s.absarc(0,0,1.196,a,b,false);s.lineTo(.804*cos(b),.804*sin(b));
    s.absarc(0,0,.804,b,a,true);s.closePath();
    return new THREE.ExtrudeGeometry(s,{depth:.012,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:2}).rotateX(-PI/2);
  }
  for(let i=0;i<16;i++) {
    const a=tau*i/16;
    add(i%4===1?trim:sill,firebrick(i,16),0,3.985,0);
    const b=a+PI/16;
    block(steel,...at(b,1.327,3.764),.084,.23,.17,.014,b);
    rod(grey,at(b,1.39,3.798),at(b,1.445,3.798),.035,6);
  }
  // Segmented stone arch around a recessed clean-out damper.
  const spring=1.682;
  function vault(mat,r,z,depth,bottom) {
    const sh=new THREE.Shape();
    sh.moveTo(-r,bottom);sh.lineTo(r,bottom);sh.lineTo(r,spring);
    sh.absarc(0,spring,r,0,PI,false);sh.closePath();
    add(mat,new THREE.ExtrudeGeometry(sh,{depth,bevelThickness:.012,bevelSize:.01,bevelSegments:1,curveSegments:14}),0,0,z);
  }
  vault(ox,1.035,1.846,.092,.466);
  vault(abyss,.801,1.914,.067,.495);
  for(let i=0;i<13;i++){
    const a=i*PI/13;
    const key=i===6;
    wedge(key?trim:i%3===0?trim:sill,0,spring,1.879,a+.017,a+PI/13-.017,key?.746:.797,key?1.115:1.025,key?.247:.19,.01);
  }
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)
      block(j%3?trim:sill,.908*s,.624+j*.266,1.971,.23,.251,.196,.014);
    block(trim,.91*s,1.611,1.994,.309,.153,.259,.019);
    block(ox,1.111*s,1.152,1.886,.111,1.296,.099,.012);
  }
  block(trim,0,.503,1.995,2.257,.122,.392,.021);
  block(stone,0,.184,2.146,1.999,.368,.353,.022);
  block(sill,0,.119,2.31,2.08,.238,.324,.019);
  vault(rib,.733,1.965,.064,.576);
  vault(steel,.687,2.025,.051,.626);
  vault(iron,.619,2.072,.057,.693);
  const pin=(mat,x,y,z,r=.032)=>rod(mat,[x,y,z],[x,y,z+.041],r,6);
  for(let j=0;j<13;j++) {
    const a=j*PI/12;
    pin(grey,.653*cos(a),spring+.653*sin(a),2.078,.024);
  }
  for(const s of [-1,1])for(const h of [.73,1.023,1.425])pin(grey,.652*s,h,2.079,.023);
  const wheelY=1.658;
  rod(steel,[0,wheelY,2.106],[0,wheelY,2.178],.334,32);
  rod(rib,[0,wheelY,2.176],[0,wheelY,2.2],.259,28);
  rod(bronze,[0,wheelY,2.172],[0,wheelY,2.369],.093,14);
  add(brass,new THREE.TorusGeometry(.217,.022,8,32),0,wheelY,2.346);
  for(let j=0;j<5;j++) {
    const a=tau*j/5;
    rod(brass,[0,wheelY,2.345],[.219*sin(a),wheelY+.219*cos(a),2.346],.021,8);
  }
  pin(steel,0,wheelY,2.363,.064);
  block(steel,0,.967,2.145,.86,.344,.054,.023);
  block(abyss,0,.963,2.17,.762,.263,.031,.009);
  for(let k=-4;k<=4;k++)block(rib,k*.079,.963,2.19,.034,.264,.042,.008);
  for(const y of [1.211,1.873]) {
    block(rib,-.551,y,2.159,.457,.085,.061,.015);
    rod(steel,[-.72,y-.116,2.174],[-.72,y+.116,2.174],.058);
    for(const x of [-.567,-.407])pin(brass,x,y,2.18,.025);
    for(const k of [-1,1])rod(bronze,[-.72,y+.096*k,2.174],[-.72,y+.121*k,2.174],.064);
  }
  pipe(brass,[[.473,1.236,2.12],[.473,1.253,2.254],[.473,1.55,2.254],[.473,1.583,2.123]],.035,16);
  // The economizer enters from +X. Recessed soot face behind the flange.
  const portY=1.592;
  function port(mat,p) {turn(mat,p,40,0,portY);}
  port(ox,[[.918,1.845],[.918,1.944],[.842,1.995],[.684,1.995]]);
  port(steel,[[.777,1.98],[.777,2.051],[.71,2.086],[.603,2.086],[.545,2.175],[.545,2.424]]);
  port(iron,[[.561,2.123],[.57,2.184],[.57,2.343],[.62,2.385]]);
  port(rib,[[.548,2.261],[.587,2.263],[.587,2.319],[.568,2.32]]);
  port(steel,[[.579,2.344],[.722,2.373],[.722,2.509],[.7,2.531],[.441,2.531]]);
  port(bronze,[[.53,2.511],[.519,2.553],[.45,2.553],[.434,2.518]]);
  port(ash,[[.432,2.53],[.432,2.206]]);
  port(abyss,[[.432,2.217],[.432,1.879]]);
  rod(abyss,[1.857,portY,0],[1.89,portY,0],.489,40);
  for(let k=0;k<12;k++){
    const a=tau*(k+.5)/12;
    const y=portY+.616*sin(a),z=.616*cos(a);
    rod(grey,[2.516,y,z],[2.549,y,z],.057,10);
    rod(bronze,[2.536,y,z],[2.592,y,z],.046,6);
  }
  // Rear access grate and embedded ties on the blank return.
  block(sill,0,1.305,-1.926,1.79,1.144,.164,.038);
  block(steel,0,1.313,-2.027,1.529,.932,.104,.021);
  block(abyss,0,1.313,-2.092,1.37,.767,.029,.009);
  for(let j=0;j<6;j++)block(iron,0,1.016+j*.116,-2.137,1.353,.082,.115,.015);
  for(const x of [-.74,.74])for(const h of [.88,1.909]){
    block(steel,-1.882,h,x,.064,.394,.394,.018,0,0);
    rod(rib,[-1.906,h,x],[-1.979,h,x],.122,12);
    rod(bronze,[-1.965,h,x],[-2.026,h,x],.064,6);
  }
  return finish();
}

