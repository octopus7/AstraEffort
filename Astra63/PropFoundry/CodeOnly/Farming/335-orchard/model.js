import * as THREE from 'three';

const T = Math.PI * 2, V = (x,y,z) => new THREE.Vector3(x,y,z), C = c => new THREE.Color(c);
function studio(seed) {
  const rand = () => ((seed = (1664525*seed + 1013904223) >>> 0) / 4294967296);
  const pick = a => a[Math.floor(rand()*a.length)];
  function paint(w,h,draw,repeat=false) {
    if (typeof document === 'undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    draw(canvas.getContext('2d'));
    const m=new THREE.CanvasTexture(canvas);
    m.colorSpace=THREE.SRGBColorSpace;
    if(repeat) m.wrapS=m.wrapT=THREE.RepeatWrapping;
    m.anisotropy=4;
    return m;
  }
  const batches=[];
  function material(name,roughness=.75,metalness=0,map=null) {
    const b={mat:new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true}),p:[],c:[],uv:[],n:[]};
    batches.push(b);
    return b;
  }
  function tri(b,a,d,e,c,ua=[0,0],ud=[1,0],ue=[1,1],nm) {
    const n=nm ? null : d.clone().sub(a).cross(e.clone().sub(a)).normalize();
    for(let j=0;j<3;j++){
      const p=[a,d,e][j],rgb=Array.isArray(c)?c[j]:c,s=nm?nm[j]:n;
      b.p.push(p.x,p.y,p.z); b.n.push(s.x,s.y,s.z);
      b.c.push(rgb.r,rgb.g,rgb.b); b.uv.push(...[ua,ud,ue][j]);
    }
  }
  function quad(b,a,d,e,f,c,ua=[0,0],ud=[1,0],ue=[1,1],uf=[0,1],ns) {
    const rgb=Array.isArray(c)?c:[c,c,c,c];
    tri(b,a,d,e,[rgb[0],rgb[1],rgb[2]],ua,ud,ue,ns&&[ns[0],ns[1],ns[2]]);
    tri(b,a,e,f,[rgb[0],rgb[2],rgb[3]],ua,ue,uf,ns&&[ns[0],ns[2],ns[3]]);
  }
  function shape(b,geo,c,uv=(u,v)=>[u,v]){
    const {position:p,normal:n,uv:t}=geo.attributes;
    for(let i=0;i<(geo.index?geo.index.count:p.count);i++){
      const j=geo.index?geo.index.getX(i):i;
      const rgb=typeof c==='function'?c(t.getX(j),t.getY(j),p.getX(j),p.getY(j),p.getZ(j)):c;
      b.p.push(p.getX(j),p.getY(j),p.getZ(j));
      b.n.push(n.getX(j),n.getY(j),n.getZ(j));
      b.c.push(rgb.r,rgb.g,rgb.b); b.uv.push(...uv(t.getX(j),t.getY(j)));
    }
    geo.dispose();
  }
  function rod(b,a,d,r,c,r2=r,N=10) {
    const g=new THREE.CylinderGeometry(r2,r,a.distanceTo(d),N);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().sub(a).normalize()));
    shape(b,g.translate((a.x+d.x)/2,(a.y+d.y)/2,(a.z+d.z)/2),C(c));
  }
  function curve(b,pts,r,c,steps,sides=8,loop=false,tiling=0) {
    const path=new THREE.CatmullRomCurve3(pts,loop);
    const k=tiling?Math.max(1,Math.round(path.getLength()/tiling)):1;
    shape(b,new THREE.TubeGeometry(path,steps,r,sides,loop),C(c),(u,v)=>[u*k,v]);
  }
  function finish(name){
    const out=new THREE.Group();
    out.name=name;
    for(const b of batches){
      if(!b.p.length)continue;
      const g=new THREE.BufferGeometry();
      for(const [k,v,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])
        g.setAttribute(k,new THREE.Float32BufferAttribute(v,size));
      const m=new THREE.Mesh(g,b.mat);
      m.name=b.mat.name;
      out.add(m);
    }
    return out;
  }
  // Eight painted timber strips with growth lines that part around the knots.
  function grain(){
    const s=seed;
    const map=paint(1024,1024,g=>{
      g.fillStyle='#f7e9d7'; g.fillRect(0,0,1024,1024);
      for(let j=0;j<8;j++){
        g.save(); g.translate(0,j*128); g.beginPath();g.rect(0,0,1024,128);g.clip();
        const knots=Array.from({length:1+(j%2)},(_,i)=>[118+i*380+rand()*365,16+96*rand(),12+23*rand()]);
        for(let k=0;k<84;k++){
          const y=rand()*148-10, x0=k<13?-2:rand()*1000,w=k<13?1030:5+rand()*465;
          const a=rand()*5,f=rand()*.021,p=rand()*7;
          const stroke=k<13?4+rand()*17:(rand()<.85?.65+rand()*2:2+rand()*4);
          function line(i){
            const x=x0+w*i/70;
            let v=y+Math.sin(x*.013+j)*2+Math.sin(f*x+p)*a;
            for(const [kx,ky,r] of knots) {
              const dist=(x-kx)/r,dy=y-ky;
              v+=Math.sign(dy)*Math.exp(-dist*dist*.46-Math.abs(dy)*.055)*r*.51;
            }
            return [x,v];
          }
          const dark=rand()<.56;
          g.fillStyle=dark?'#855135':'#fffef1';
          g.globalAlpha=k<13?.04+rand()*.095:.1+rand()*.32;
          g.beginPath();
          for(let i=0;i<=70;i++)g.lineTo(...line(i));
          for(let i=70;i>=0;i--){
            const [x,v]=line(i);
            g.lineTo(x,v+Math.sin(i*Math.PI/70)*stroke);
          }
          g.fill();
        }
        for(const [x,y,r] of knots)for(let i=0;i<4;i++){
          g.beginPath();g.ellipse(x+i,y,r*(1-.23*i),r*(.34-.08*i),.015,0,T);
          g.fillStyle=i%2?'#764629':'#b77e4b';g.globalAlpha=.31;g.fill();
          g.strokeStyle=i%2?'#673c2d':'#fffce5';g.lineWidth=1.65;g.stroke();
        }
        for(let i=0;i<8;i++){
          const y=rand()*128,x=i%2?0:1024,d=(i%2?1:-1)*(25+rand()*94);
          g.globalAlpha=.43;g.fillStyle='#6d442e';g.beginPath();
          g.moveTo(x,y);g.lineTo(x+d*.63,y+1);g.lineTo(x+d,y-1);g.lineTo(x+d*.64,y+2.5);
          g.lineTo(x,y+6*rand()+2);g.fill();
        }
        g.restore();
      }
    });
    seed=s; return map;
  }
  const wood=material('Hewn timber • grain and knots',.79,0,grain());
  // Local X follows the grain. Each end is inset to bevel the crosscut.
  function plank(a,d,width,height,tint,bevel,up=V(0,1,0),b=wood,wear=.45) {
    const X=d.clone().sub(a).normalize();
    if(Math.abs(X.dot(up))>.999)up=V(0,0,1);
    const Z=X.clone().cross(up).normalize(),Y=Z.clone().cross(X);
    const L=a.distanceTo(d),w=width/2,h=height/2,r=Math.min(bevel,w*.69,h*.69,L*.16);
    const stations=wear && L>width*1.7 ? [0,r/L,.19+.15*rand(),.56+.24*rand(),1-r/L,1] : [0,r/L,1-r/L,1];
    const sides=[1.02,1.22,.81,.78,.61,.78,.83,1.17];
    const strips=sides.map(()=>Math.floor(rand()*8));
    const colors=sides.map(v=>C(tint).multiplyScalar(v));
    const R=stations.map((u,j)=>{
      const cap=!j||j===stations.length-1;
      const Y0=(rand()-.5)*wear*r,Z0=(rand()-.5)*wear*r;
      const inset=cap?r*.82:0;
      const W=w-inset,H=h-inset,c=r-inset*.7;
      return [[H,-W+c],[H,W-c],[H-c,W],[-H+c,W],[-H,W-c],[-H,-W+c],[-H+c,-W],[H-c,-W]].map(([y,z])=>{
        const noise=()=>wear*r*(rand()-.5);
        return a.clone().addScaledVector(X,L*u+(cap?noise():0)).addScaledVector(Y,y+Y0+noise()*.45).addScaledVector(Z,z+Z0+noise());
      });
    });
    for(let i=0;i<8;i++){
      const k=(i+1)%8;
      const uv=(j,v)=>[stations[j],(strips[i]+.02+.96*v)/8];
      for(let j=0;j<R.length-1;j++){
        const l=j+1;
        const brightness=(j===0||l===R.length-1)?1.12:1;
        const c=colors[i].clone().multiplyScalar(brightness*(.974+.052*rand()));
        quad(b,R[j][i],R[j][k],R[l][k],R[l][i],c,uv(j,0),uv(j,1),uv(l,1),uv(l,0));
      }
    }
    for(const j of [0,R.length-1]){
      const uv=p=>[.2+p.clone().sub(a).dot(Z)/width*.3,(strips[1]+.5+p.clone().sub(a).dot(Y)*.86/height)/8];
      const ctr=R[j].reduce((t,p)=>t.add(p),V(0,0,0)).multiplyScalar(.125);
      for(let i=0;i<8;i++){
        const p=R[j][j?i:(i+1)%8],q=R[j][j?(i+1)%8:i];
        tri(b,ctr,p,q,C(tint).multiplyScalar(.83),uv(ctr),uv(p),uv(q));
      }
    }
  }
  const cord=material('Twisted hemp',.93,0,paint(128,128,g=>{
    g.fillStyle='#eedbb9';g.fillRect(0,0,128,128);
    for(let j=-4;j<10;j++){
      const x=j*32;
      const grad=g.createLinearGradient(x,0,x+16,-16);
      for(const [t,c] of [[0,'#9e754f'],[.12,'#d3aa7e'],[.52,'#fff9dd'],[.74,'#f6dfc5'],[1,'#986948']]) grad.addColorStop(t,c);
      g.fillStyle=grad;g.beginPath();g.moveTo(x,0);g.lineTo(x+32,0);g.lineTo(x+160,128);g.lineTo(x+128,128);g.fill();
    }
  },true));
  function rope(pts,r,c,n,sides=8,loop=false){
    curve(cord,pts,r,c,n,sides,loop,r*4.7);
  }
  // Milk paint over narrow vertical cedar boards, hand-painted oxeye daisies.
  const face=material('Robin egg blue • orchard daisies',.77,0,paint(512,640,g=>{
    const grad=g.createLinearGradient(0,0,0,640);
    for (const [t,c] of [[0,'#407579'],[.31,'#69b7b7'],[.46,'#84c9c0'],[.86,'#60b6b1'],[1,'#398686']])grad.addColorStop(t,c);
    g.fillStyle=grad;g.fillRect(0,0,512,640);
    for(let i=0;i<420;i++){
      g.fillStyle=i%3?'#276a60':'#dfffd8';
      g.globalAlpha=.02+.12*rand();
      const x=rand()*512,y=rand()*690-100,w=1+9*rand(),h=16+rand()*342;
      g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x-w*.1,y+h*.44,x+w*.36,y+h*.65,x,y+h);
      g.bezierCurveTo(x+w,y+h*.56,x+w*.87,y+h*.27,x,y);g.fill();
    }
    g.globalAlpha=1;
    for(let j=0;j<6;j++){
      const x=j*102.4;
      g.fillStyle='rgba(28,72,74,.61)';g.fillRect(x-1.6,0,3.2,640);
      g.fillStyle='rgba(221,250,207,.36)';g.fillRect(x+1.5,0,2.7,640);
      for(let i=0;i<26;i++){
        const y=rand()*640;
        g.fillStyle=i%3?'rgba(245,223,169,.34)':'rgba(180,122,66,.53)';
        g.beginPath();g.ellipse(x+rand()*5-3,y,rand()*2+.42,rand()*9+1,.08,0,T);g.fill();
      }
    }
    function petal(x,y,rot,len,w,c){
      g.save();g.translate(x,y);g.rotate(rot);
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-w,-len*.72,-w*.37,-len,0,-len);
      g.bezierCurveTo(w*.66,-len,w,-len*.67,0,0);
      g.fillStyle=c;g.fill();g.restore();
    }
    for(const [x,y,size] of [[93,514,1.04],[156,563,.51],[409,538,.84],[452,476,.52]]){
      g.save();g.translate(x,y);g.scale(size,size);g.rotate((rand()-.5)*.87);
      g.beginPath();g.moveTo(0,2);g.quadraticCurveTo(-13,96,1,157);
      g.strokeStyle='#357664';g.lineWidth=6;g.stroke();
      petal(-3,66,.98,56,17,'#b7db89');petal(-5,82,-.86,57,19,'#447f55');
      petal(-8,107,.93,43,11,'#699c49');
      for(let i=0;i<7;i++)petal(0,0,i*T/7,35+5*rand(),16,i%2?'#fff6df':'#fff4c3');
      g.beginPath();g.arc(0,0,14,0,T);g.fillStyle='#d87939';g.fill();
      g.beginPath();g.arc(-1,-2,12,0,T);g.fillStyle='#ffca44';g.fill();
      g.restore();
    }
  }));
  return {shape,plank,rod,curve,rope,wood,face,pick,rand,material,finish};
}

// 매달린 새집. Orchard nest box, y=0 at the base, upper rope loop at 47 cm.
export const view=[.44,.245,1];
export function createProp(){
  const {shape,plank,rod,curve,rope,wood,face,pick,rand,material,finish}=studio(335);
  const metal=material('Aged copper fixtures',.38,.55);
  const rim=material('Oiled applewood',.57);
  const cream=0xffde9c, copper=0xc38242, brass=0xe2a855, oak=0xb46739;
  const red=0xb44332, peat=0x392937;
  function peg(x,y,z,d,r,c=copper){
    rod(metal,V(x,y,z),V(x,y,z+d*.0024),r,c,r*.66,9);
  }
  // Bevel the gable, the through-hole and its inside return together.
  function panel(d) {
    const p=new THREE.Shape();
    p.moveTo(-.106,.018);p.lineTo(.106,.018);p.lineTo(.106,.193);
    p.lineTo(0,.282);p.lineTo(-.106,.193);p.closePath();
    if(d>0){
      const hole=new THREE.Path();
      hole.absarc(0,.143,.035,0,T,true);
      p.holes.push(hole);
    }
    const geo=new THREE.ExtrudeGeometry(p,{depth:.012,bevelSegments:2,bevelSize:.0019,bevelThickness:.002,curveSegments:20});
    if(d<0)geo.rotateY(Math.PI);
    geo.translate(0,0,d*.096);
    const pos=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/.216+.5,(pos.getY(i)-.016)/.268);
    shape(face,geo,(u,v,x,y,z)=>C(d*z<.096?0x382c37:d*z<.108?0xc79a70:0xffffff));
  }
  panel(-1);panel(1);
  // Soot-dark interior keeps the open entrance in shade from every side.
  plank(V(-.091,.116,-.09),V(.091,.116,-.09),.188,.011,0x251723,.001,V(0,0,1),rim,0);
  for(const s of [-1,1])
    plank(V(s*.087,.021,0),V(s*.087,.19,0),.187,.008,0x221625,.001,V(1,0,0),rim,0);
  const blue=[0x74c6be,0x67c0b8,0x66beb4,0x80d2c3,0x7dc8bb];
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const z=(i-2)*.0382;
      plank(V(s*.097,.023,z),V(s*.097,.197,z),.0379,.021,blue[i],.0018,V(1,0,0));
    }
    for(const d of [-1,1]){
      const z=d*.104;
      plank(V(s*.103,.024,z),V(s*.103,.192,z),.014,.015,cream,.0022);
      peg(s*.101,.046,d*.11,d,.0039);
      peg(s*.101,.173,d*.11,d,.0039);
    }
  }
  // Recessed cavity, a turned collar, then a replaceable dowel perch.
  const profile=[
    [.032,.092,0x3f2220],[.032,.11,0x77432f],[.033,.114,0x995031],
    [.036,.118,0xe99c48],[.042,.118,0xffcf77],[.045,.116,0xffde96],
    [.046,.112,0xe4a655],[.046,.108,0x93532d],[.041,.106,0x804631],
    [.035,.105,0x844531],[.035,.092,0x503023],[.032,.092,0x3f2220]
  ];
  profile.reverse();
  const ring=new THREE.LatheGeometry(profile.map(([r,z])=>new THREE.Vector2(r,z)),40);
  ring.rotateX(Math.PI/2);ring.translate(0,.143,0);
  shape(rim,ring,(u,v)=>C(profile[Math.round(v*(profile.length-1))][2]));
  for(const s of [-1,1])peg(s*.0396,.143,.1175,1,.0035,0x8e552f);
  rod(rim,V(0,.075,.106),V(0,.075,.116),.015,0x924b29,.013,15);
  rod(rim,V(0,.075,.115),V(0,.075,.121),.013,cream,.012,15);
  rod(wood,V(0,.075,.113),V(0,.078,.176),.0089,0xcb8148,.0083,13);
  rod(rim,V(0,.078,.175),V(0,.078,.179),.0083,0xf1ad59,.0067,13);
  // A chamfered drip skirt and a slid-in floor, finished underneath.
  plank(V(-.123,.005,0),V(.123,.005,0),.242,.01,0x904631,.0028,V(0,1,0),wood,0);
  plank(V(-.129,.017,0),V(.129,.017,0),.254,.016,0xd58a42,.0045);
  plank(V(-.118,.027,0),V(.118,.027,0),.235,.008,cream,.0023);
  for(const x of [-.098,.098])for(const z of [-.096,.096])
    rod(metal,V(x,.001,z),V(x,0,z),.0042,0x70412b,.0036,8);
  // Rear cleaning hatch with two folded hinges and a pivoted catch.
  plank(V(-.078,.094,-.11),V(.078,.094,-.11),.127,.008,0x326069,.002,V(0,0,-1));
  for(let j=-1;j<=1;j++){
    const x=j*.049;
    plank(V(x,.035,-.115),V(x,.153,-.115),.048,.011,blue[j+2],.0023);
  }
  for(const y of [.058,.131]){
    plank(V(.043,y,-.122),V(.089,y,-.122),.013,.004,0xb6753c,.001,V(0,0,-1),metal,0);
    rod(metal,V(.076,y-.011,-.126),V(.076,y+.011,-.126),.0037,brass,.0037,9);
    for(const x of [.052,.084])peg(x,y,-.124,-1,.0033);
  }
  plank(V(-.096,.101,-.122),V(-.055,.092,-.122),.014,.008,cream,.002,V(0,0,-1));
  peg(-.087,.099,-.126,-1,.0041);
  // Curved ends of the cedar fish-scale shingles overhang the white bargeboards.
  const a=Math.atan(.84),si=Math.sin(a),co=Math.cos(a);
  const course=(d,u,n,z)=>V(d*(u*co+n*si),.284-u*si+n*co,z);
  const surface=d=>V(d*si,co,0);
  for(const s of [-1,1]){
    const n=surface(s);
    plank(course(s,.002,0,0),course(s,.206,0,0),.269,.014,oak,.003,n);
    for(const d of [-1,1]){
      plank(course(s,-.006,-.001,.137*d),course(s,.218,-.001,.137*d),.016,.023,cream,.004,n);
      for(const u of [.045,.194]){
        const p=course(s,u,-.001,d*.144);
        peg(p.x,p.y,p.z,d,.0039);
      }
    }
    // Offset battens seat the raised rows.
    plank(course(s,-.001,.011,0),course(s,.128,.011,0),.286,.012,0xa13929,.002,n);
    plank(course(s,-.001,.021,0),course(s,.065,.021,0),.286,.012,0xa43928,.002,n);
    for(let j=0;j<3;j++){
      const count=j===1?5:4,w=.298/count, L=j===0?.104:.094;
      for(let i=0;i<count;i++){
        const u=.128-j*.064,z=(i-(count-1)/2)*w;
        const p=new THREE.Shape(),r=w*.455;
        p.moveTo(-r,0);p.lineTo(r,0);p.lineTo(r,L-r*.68);
        for(let k=1;k<=10;k++){
          const t=k*Math.PI/10;
          p.lineTo(r*Math.cos(t),L-r*.68+Math.sin(t)*r*.68);
        }
        p.closePath();
        const tile=new THREE.ExtrudeGeometry(p,{depth:.0067,bevelSegments:2,bevelSize:.002,bevelThickness:.0018});
        const plane=new THREE.Matrix4().makeBasis(V(0,0,s),V(s*co,-si,0),n);
        const origin=course(s,u,.0085+j*.009+rand()*.0007,z);
        plane.setPosition(origin);
        tile.applyMatrix4(plane);
        const strip=Math.floor(rand()*8);
        const c=C(pick([0xbc382b,0xd14935,0xc5392c,0xbd3b2f,0xc8422f]));
        shape(wood,tile,(x,y,X,Y,Z)=>{
          const h=(X-origin.x)*n.x+(Y-origin.y)*n.y;
          return c.clone().multiplyScalar((h<.0001?.54:h<.0065?.85:h<.008?1.28:1)*(.76+.34*y/L));
        },(x,y)=>[y/(L+.005)+.015,(strip+.5+x/w*.9)/8]);
      }
    }
  }
  // Red ridge pole with recessed brass tacks.
  plank(V(0,.309,-.155),V(0,.309,.155),.063,.042,red,.009);
  for(const d of [-1,1]){
    peg(0,.314,d*.154,d,.0071,brass);
    rod(metal,V(0,.328,d*.117),V(0,.332,d*.117),.005,brass,.004,9);
  }
  // Forged eyebolt, spliced eye and an open hanging loop.
  rod(metal,V(0,.327,0),V(0,.338,0),.015,copper,.01,13);
  curve(metal,Array.from({length:16},(_,i)=>V(.014*Math.sin(T*i/16),.347+.014*Math.cos(T*i/16),0)),.0038,brass,32,10,true);
  const ropeColor=0xe1ac62;
  rope([V(-.006,.385,.003),V(-.017,.413,0),V(-.027,.449,-.002),
        V(-.017,.468,-.003),V(.009,.47,.001),V(.025,.452,.002),V(.021,.427,.001),
        V(.005,.383,.002),V(.001,.366,.011),V(0,.353,.006),V(0,.353,-.008),
        V(-.003,.368,-.011)],.0055,ropeColor,94,10,true);
  for(const y of [.373,.381,.389]){
    rope(Array.from({length:10},(_,k)=>V(.012*Math.sin(k*T/10),y,.009*Math.cos(k*T/10))),
        .0042,0xd19655,20,8,true);
  }
  return finish('매달린 새집');
}
