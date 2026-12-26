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
  const steel=material('Hammered blue steel',.49,.52,paint(512,128,g=>{
    const grad=g.createLinearGradient(0,0,0,128);
    for(const [u,c] of [[0,'#aa8a72'],[.04,'#ffecd7'],[.11,'#e1ded6'],[.26,'#fbfafa'],[.66,'#d2d9e2'],[.94,'#e6e7e1'],[1,'#c2a789']])grad.addColorStop(u,c);
    g.fillStyle=grad;g.fillRect(0,0,512,128);
    for(let i=0;i<102;i++){
      const x=rand()*512,y=rand()*128;
      g.globalAlpha=.03+rand()*.1;g.fillStyle=pick(['#faf2c0','#604c43','#677791','#100e15']);
      g.beginPath();g.ellipse(x,y,2+rand()*45,1+rand()*11,rand()*.2-.1,0,T);g.fill();
    }
    for(let i=0;i<40;i++){
      const x=rand()*512,y=rand()*128;
      g.globalAlpha=.14+rand()*.26;
      g.fillStyle=pick(['#fdfff8','#5b5462']);
      g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y-1);g.lineTo(x+rand()*16,y+rand()*28);g.fill();
    }
  }));
  const fittings=material('Blackened iron and brass fasteners',.41,.66);
  function strap(a,d,w,h,color,up=V(0,1,0),r=.01){
    plank(a,d,w,h,color,r,up,steel,0);
  }
  function boss(p,n,r,c=0xc89956){
    rod(fittings,p.clone().addScaledVector(n,-.009),p.clone().addScaledVector(n,.006),r*1.18,0x3b4147,r*1.14,8);
    rod(fittings,p.clone().addScaledVector(n,.004),p.clone().addScaledVector(n,r*.58),r,c,r*.7,7);
  }
  return {plank,strap,boss,wood,steel,fittings,rod,tri,quad,finish,rand,pick};
}

// 투석 방어 덧지붕. Four metre repeating canopy. Place at y=4 on
// a one metre wall walk. Both shoes sit on its rear edge. +Z faces the field.
export const view=[.85,.325,1];
export function createProp() {
  const {plank,strap,boss,wood,steel,fittings,rod,tri,quad,finish,rand,pick}=studio(207);
  const slope=.507,co=Math.cos(slope),si=Math.sin(slope);
  const normal=V(0,co,si),front=V(0,0,1),right=V(1,0,0),down=V(0,-si,co);
  const roof=(x,u,n)=>V(x,2.95-u*si+n*co,u*co+n*si);
  const beam=0x904e34, heart=0xb3673e, red=0x893b2e, blue=0x536579, edge=0x8496a2;
  const pier=.296;
  const cross=(y,z,w,h,c)=>plank(V(-1.975,y,z),V(1.975,y,z),w,h,c,.026);
  cross(2.614,-pier,.305,.234,0x81442b);
  // Thick oak console frames keep the path clear. Heavy sockets take the thrust.
  for(const s of [-1,1]){
    const x=s*1.59,P=(y,z=-pier)=>V(x,y,z);
    const band=(y,h,w,d,c)=>strap(P(y-h/2),P(y+h/2),w,d,c,front,.014);
    const peg=(y,z,r,c)=>boss(V(x+s*.143,y,z),V(s,0,0),r,c);
    strap(P(0),P(.088),.467,.392,0x536071,front,.02);
    band(.19,.245,.352,.332,blue);
    band(.324,.081,.392,.365,0x81909a);
    band(.392,.044,.332,.297,0xb18a55);
    plank(P(.33),P(2.58),.276,.272,beam,.025,front);
    for(const dir of [-1,1]){
      const Z=-pier+dir*.165;
      for(const dx of [-.084,.084])boss(V(x+dx,.189,Z),V(0,0,dir),.031);
      for(const h of [.51,1.798,2.422])
        boss(V(x,h,-pier+dir*.157),V(0,0,dir),.032,h===1.798?0xbac3c4:0xc59558);
      // Anti-splitting straps rise from the shoe onto the post.
      strap(V(x,.356,-pier+dir*.139),V(x,.748,-pier+dir*.139),.105,.027,blue,front);
      boss(V(x,.677,-pier+dir*.153),V(0,0,dir),.023,0xbac2c0);
    }
    for(const y of [.51,1.798,2.422]){
      band(y,.099,.314,.315,blue);
      peg(y,-pier,.026,0x9fadb8);
    }
    // Raking braces and the red-lead primed ends of the rafters.
    plank(P(1.902),V(s*.88,2.572,-pier),.188,.187,heart,.021);
    plank(P(1.93,-.238),P(2.325,.746),.219,.194,0x9e593a,.022);
    plank(P(2.237,-.344),P(3.255,-1.04),.214,.178,heart,.018);
    for(const [y,z] of [[2.056,.083],[2.212,.483],[2.64,-.63],[2.956,-.843]]){
      const X=x+s*.107;
      boss(V(X,y,z),V(s,0,0),.036,0xa09272);
    }
    plank(roof(x,-1.185,-.155),roof(x,1.184,-.155),.262,.263,red,.026,normal);
    for(const u of [-1.022,.928]){
      strap(roof(x,u-.063,-.156),roof(x,u+.063,-.156),.299,.289,blue,normal,.017);
      for(const dir of [-1,1])boss(roof(x+dir*.145,u,-.163),V(dir,0,0),.036);
    }
    // Steel cheeks tie the long header into the uprights.
    for(const d of [-1,1]){
      const z=-pier+d*.158, n=V(0,0,d);
      strap(V(x-.249,2.606,z),V(x+.249,2.606,z),.153,.038,blue,front);
      for(const dx of [-.176,0,.176])boss(V(x+dx,2.606,z+.018*d),n,.031);
    }
    for(const h of [.189,2.619])boss(V(x+s*(h<1?.174:.157),h,-pier),V(s,0,0),.04);
  }
  // Cross-grain backing below the sacrificial outer timbers.
  for(let j=0;j<9;j++){
    const u=(j-4)*.264;
    plank(roof(-1.956,u,.027),roof(1.956,u,.027),.262,.124,pick([beam,heart,0x995236]),.011,normal);
  }
  for(const u of [-.883,.876]){
    plank(roof(-1.964,u,-.141),roof(1.964,u,-.141),.231,.222,0x8d4e31,.019,normal);
  }
  // Splintered lips expose lighter wood around a pair of stone impacts.
  function shield(i){
    const x=(i-7.5)*.25, split=i===5||i===6||i===9||i===10;
    const face=C(pick([0xb17348,0xb87747,0xc4824f,0xb56e42,0x9f603c,0xc28354]));
    const w=.123, base=.079, top=.24+rand()*.011;
    const center=i<9?.327:-.343, sc=i<9?1:.66;
    const stations=split?[-1.218,-1.201,...[-.36,-.159,-.131,-.047,.017,.084,.094,.21,.29].map(v=>v*sc+center),1.2,1.217]:
      [-1.218,-1.201,-.544+rand()*.3,.345+rand()*.268,1.2,1.217];
    const R=stations.map((u,j)=>{
      const k=(!j||j===stations.length-1)?.014:0;
      const nick=split?([0,0,0,.012,.029,.136,.089,.097,.032,.015,0,0,0][j]||0)*sc:0;
      const left=i%2===0?nick:0,right=i%2?nick:0;
      const a=w-rand()*.003-(i===0||i===15?.017:0), b=top+rand()*.004;
      return [[a-.012-right,b-k],[-a+.012+left,b-k],[-a+left*.7,b-.016-k-left*.54],[-a+.014,base],[a-.014,base],[a-right*.7,b-.016-k-right*.54]]
        .map(([offset,n])=>roof(x+offset,u,n));
    });
    for(let j=0;j<R.length-1;j++)for(let h=0;h<6;h++){
      const q=(h+1)%6;
      const uv=(a,t)=>[(stations[a]+1.218)/2.436,(i%8+.03+t*.94)/8];
      const torn=split&&j>2&&j<10&&(h===(i%2?5:1));
      const m=torn?C(j%3?0xe8b572:0xae673e):face.clone().multiplyScalar([1,1.23,.55,.4,.61,1.2][h]);
      quad(wood,R[j][h],R[j][q],R[j+1][q],R[j+1][h],m,uv(j,0),uv(j,1),uv(j+1,1),uv(j+1,0));
    }
    for(const j of [0,R.length-1]){
      const mid=roof(x,stations[j],.155);
      for(let k=0;k<6;k++){
        const u=(k+1)%6;
        tri(wood,mid,R[j][j?k:u],R[j][j?u:k],face);
      }
    }
  }
  for(let i=0;i<16;i++)shield(i);
  // Folding the band over the end grain keeps a glancing blow from peeling it up.
  for(const d of [-1,1]){
    const n=down.clone().multiplyScalar(d);
    const u=1.215*d;
    strap(roof(-2,u,.118),roof(2,u,.118),.3,.067,blue,down,.015);
    strap(roof(-1.997,u+d*.036,.0),roof(1.997,u+d*.036,.0),.049,.036,edge,down);
    strap(roof(-1.998,d*1.124,.268),roof(1.998,d*1.124,.268),.242,.057,blue,normal);
    for(let j=0;j<16;j++){
      const x=(j-7.5)*.25;
      boss(roof(x,d*1.247,.139),n,.032,0x939fa6);
    }
  }
  for(const d of [-1,1]){
    const X=1.951*d, n=V(d,0,0);
    strap(roof(X,-1.202,.087),roof(X,1.202,.087),.066,.323,blue,normal,.012);
    for(const u of [-.93,-.53,-.02,.53,.93])boss(roof(1.982*d,u,.089),n,.03,0xb8bbc2);
  }
  for(const x of [-1.863,-1.012,0,1.012,1.863]){
    const w=Math.abs(x)>1.5?.215:.142;
    strap(roof(x,-1.24,.263),roof(x,1.24,.263),w,.052,blue,normal);
    for(const d of [-1,1]){
      strap(roof(x,d*.989,.29),roof(x,d*1.266,.29),w+.053,.065,edge,normal);
      strap(roof(x,d*1.253,-.052),roof(x,d*1.253,.308),w+.053,.05,0x647784,down);
      boss(roof(x,d*1.276,.142),down.clone().multiplyScalar(d),.052,0xd6a05a);
      boss(roof(x,d*1.098,.322),normal,.038);
    }
    for(const u of [-.812,-.43,0,.43,.812])boss(roof(x,u,.289),normal,.032,0xa2adb5);
  }
  return finish('투석 방어 덧지붕');
}
