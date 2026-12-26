import * as THREE from 'three';

const T = Math.PI * 2, V = (x,y,z) => new THREE.Vector3(x,y,z), C = c => new THREE.Color(c);
function studio(seed) {
  const rand = () => ((seed = (1664525*seed + 1013904223) >>> 0) / 4294967296);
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
  const tear=(v,t,w,amp)=>amp*Math.max(0,1-Math.abs(v-t)/w);
  // A split fly with two little wear cuts along its lower tip.
  function cut(v){
    return .228*(1-Math.abs(v*2-1))+tear(v,8/48,.018,.025)+tear(v,38/48,.022,.044)+tear(v,40/48,.02,.016);
  }
  const cloth=material('Dyed linen • sunrise over the pass',.97,0,paint(1024,640,g=>{
    function polygon(col,...coords){
      g.fillStyle=col;g.beginPath();
      for(let i=0;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);
      g.closePath();g.fill();
    }
    function outline(col,w,coords,dash=[]){
      g.beginPath();g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);
      for(let i=0;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);
      g.stroke();g.setLineDash([]);
    }
    function star(x,y,s,c){
      polygon(c,x,y-s*1.27,x+s*.19,y-s*.24,x+s*.99,y,x+s*.19,y+s*.24,x,y+s*1.27,x-s*.19,y+s*.24,x-s*.99,y,x-s*.19,y-s*.24);
    }
    const gold='#ffbd53',snow='#fff3cb',blue='#133d55',lake='#277e91',sun='#f98c34';
    const tint=g.createLinearGradient(0,0,0,640);
    for(const [u,c] of [[0,'#1a5868'],[.14,'#187d8c'],[.42,'#247e89'],[.77,'#236079'],[1,'#143955']])tint.addColorStop(u,c);
    g.fillStyle=tint;g.fillRect(0,0,1024,640);
    // Bind the swallowtail and both selvedges. The outer seam follows the hems.
    const fly=[-5,0,1024,0,1024*.772,320,1024,640,-5,640];
    outline('#17394b',96,fly);outline(gold,54,fly);
    outline('#d05a34',27,fly);outline('#ffd274',4,fly,[8,5]);
    outline('#f5cf81',5,[-2,44,939,44,738,320,939,596,-1,596]);
    outline('#6194a3',2,[91,95,894,95],[9,4]);
    outline('#6596a5',2,[91,540,888,540],[9,4]);
    for(const y of [74,566])for(const x of [152,853])star(x,y,11,gold);
    // Three snow peaks drawn with folded shaded faces, reflected in a lake.
    g.save();g.translate(13,0);
    g.beginPath();g.arc(424,326,166,0,T);
    g.fillStyle=gold;g.fill();g.lineWidth=7;g.strokeStyle=blue;g.stroke();
    g.beginPath();g.arc(424,326,148,0,T);
    const disc=g.createLinearGradient(0,189,0,412);
    disc.addColorStop(0,'#ffe592');disc.addColorStop(.43,'#ffac37');disc.addColorStop(1,'#e94d29');
    g.fillStyle=disc;g.fill();
    polygon('#fff4c6',480,274,560,270,548,279,470,279);
    polygon('#fff4c6',252,315,386,311,376,318,252,318);
    polygon(blue,146,416,298,252,345,299,430,175,516,299,568,247,716,416);
    polygon(snow,165,407,298,274,354,329,430,205,511,329,567,270,692,407);
    polygon('#448597',300,278,350,332,325,360,292,331,303,353,264,384,295,335,274,339);
    polygon('#96c6bc',568,275,672,402,616,362,601,371,550,332,576,344);
    polygon('#508697',430,204,516,327,567,270,541,344,584,393,509,360,453,291,466,339,431,310);
    polygon(blue,155,411,252,357,270,371,312,328,341,350,391,290,405,307,430,273,487,346,507,330,548,374,575,354,605,376,622,367,702,412);
    polygon(lake,290,405,419,330,399,367,512,405);
    polygon(snow,158,412,708,412,651,424,204,424);
    polygon(gold,242,437,601,437,544,449,295,449);
    polygon(blue,269,451,594,451,500,490,405,504);
    polygon(gold,316,459,543,459,451,470,363,470);
    polygon(gold,389,480,471,480,429,492);
    star(428,123,29, snow);star(224,245,17,gold);star(625,224,13,snow);
    for(const x of [274,583]){
      const d=x<424?-1:1;
      polygon(snow,x,224,x-d*22,200,x-d*23,210,x-d*42,222,x-d*23,218);
    }
    g.restore();
    // Double strength hoist, folded corners and repair darning.
    g.fillStyle='#d99b52';g.fillRect(0,0,85,640);
    g.fillStyle='#f5cf82';g.fillRect(8,0,67,640);
    for(const x of [7,78])outline('#693f35',2,[x,0,x,640],[7,5]);
    for(const y of [40,320,600]){
      const pts=[0,y-54,65,y-54,98,y-29,98,y+29,65,y+54,0,y+54];
      polygon('#88452b',...pts);
      outline('#f2bb78',2,[0,y-47,62,y-47,91,y-23,91,y+23,62,y+47,0,y+47],[7,4]);
    }
    g.save();g.translate(794,521);g.rotate(-.206);
    polygon('#23506b',-42,-21,40,-20,40,19,-40,19);
    outline('#ddb066',2,[-37,-15,34,-15,34,14,-37,14,-37,-15],[6,3]);
    g.restore();
    // Faint fibres that stay subordinate at game scale.
    for(let i=0;i<5300;i++){
      const x=rand()*1024,y=rand()*640;
      g.globalAlpha=rand()*.09;g.fillStyle=rand()<.56?'#ffffda':'#251b28';
      if(i%2)g.fillRect(x,y,3+56*rand(),.8);else g.fillRect(x,y,.8,4+rand()*42);
    }
    g.globalAlpha=1;
  }));
  return {finish,shape,rod,curve,rope,wood,cloth,quad,cut,material};
}

// 원정대 깃발. Plant the ferrule at (0,0,0). The banner flies towards +X.
export const view=[.26,.147,1];
export function createProp(){
  const {finish,shape,rod,curve,rope,wood,cloth,quad,cut,material}=studio(463);
  const metal=material('Burnished brass and tempered ferrules',.41,.63);
  const leather=material('Red saddle leather and hide seams',.74,.03);
  const iron=0x4d5b66,gold=0xe2a451,brown=0x853c24;
  const XN=80,YN=48,eyes=[3,24,45];
  const w=1.934,h=1.28,top=2.385;
  function fly(u,v){
    const q=u-Math.pow(Math.max(0,u),3.2)*cut(v);
    const a=Math.max(0,(q-.073)*1.08);
    const s=a*a*(3-2*a),fade=1-Math.exp(-a*13);
    // Large vertical rolling folds with narrow ridges fanning from the eyelets.
    const curl=Math.sin(q*T*1.42-.48-v*.9);
    const wave=fade*(.142*curl+.035*Math.sin(q*16.6+v*3.7)+.032*Math.sin(v*15+q*5)*Math.sin(q*4+.45));
    const pull=.029*fade*(1-s)*Math.sin((v-.5)*(19-9*q)+4*q);
    const x=.063+q*w-.109*s-.036*fade*curl+.052*s*Math.sin(v*5+1);
    const y=top-v*h-fade*.144*Math.sin(q*3.56)+.027*wave+.08*s*Math.sin(v*3+q*6.8);
    const z=wave+pull+s*(.083*Math.cos(v*8-2.9*q)-.03);
    return [V(x,y,z),q];
  }
  const surface=Array.from({length:XN+1},(_,i)=>Array.from({length:YN+1},(_,j)=>{
    const u=i/XN,v=j/YN;
    const [p,q]=fly(u,v);
    const du=fly(u+.0001,v)[0].sub(fly(u-.0001,v)[0]);
    const dv=fly(u,v+.0001)[0].sub(fly(u,v-.0001)[0]);
    const n=dv.cross(du).normalize();
    return {f:p.clone().addScaledVector(n,.003),b:p.clone().addScaledVector(n,-.003),
            n,r:n.clone().negate(),uv:[q,1-v]};
  }));
  const linen=C(0xffffff),seam=C(0xefa05f);
  function edge(a,b){
    quad(cloth,a.f,a.b,b.b,b.f,seam,a.uv,a.uv,b.uv,b.uv);
  }
  for(let i=0;i<XN;i++)for(let j=0;j<YN;j++){
    if((i===2||i===3)&&eyes.some(k=>j===k-1||j===k))continue;
    const a=surface[i][j],b=surface[i][j+1],c=surface[i+1][j+1],d=surface[i+1][j];
    quad(cloth,a.f,b.f,c.f,d.f,linen,a.uv,b.uv,c.uv,d.uv,[a.n,b.n,c.n,d.n]);
    quad(cloth,a.b,d.b,c.b,b.b,linen,a.uv,d.uv,c.uv,b.uv,[a.r,d.r,c.r,b.r]);
    if(!i)edge(a,b);if(!j)edge(d,a);
    if(i===XN-1)edge(c,d);if(j===YN-1)edge(b,c);
  }
  // Waxed laces feed through the reinforced holes and wrap around the mast.
  for(const j of eyes){
    const y=top-h*j/YN,x=.063+w*3/XN;
    const profile=[[.021,-.012],[.038,-.012],[.042,-.008],[.042,.008],[.038,.012],[.023,.012],[.021,.01],[.021,-.012]];
    const g=new THREE.LatheGeometry(profile.map(([r,z])=>new THREE.Vector2(r,z)),16);
    g.rotateX(Math.PI/2);g.translate(x,y,0);
    shape(metal,g,(u,v)=>C(v>.8?0x926034:gold));
    for(const d of [-1,1]){
      const z=d*.011;
      curve(metal,Array.from({length:12},(_,k)=>V(x+.032*Math.cos(k*T/12),y+.032*Math.sin(k*T/12),z)),.0028,0xffda82,18,5,true);
    }
    const loop=[V(x,y,0),V(x-.013,y,.032),V(.045,y,.051),V(0,y,.058),V(-.048,y,.032),
      V(-.057,y,0),V(-.048,y,-.032),V(0,y,-.058),V(.045,y,-.051),V(x-.013,y,-.032)];
    rope(loop,.011,0xf5c171,36,8,true);
    for(const v of [-1,1]){
      rod(metal,V(0,y+v*.011,0),V(0,y+v*.034,0),.052,iron,.052,14);
      rod(metal,V(0,y+v*.028,0),V(0,y+v*.035,0),.053,gold,.052,14);
    }
  }
  // Grain runs vertically down the tapered ash shaft.
  const shaft=new THREE.CylinderGeometry(.039,.048,2.214,14,7);
  shaft.translate(0,1.303,0);
  shape(wood,shaft,(u,v)=>C(0xb56e42).multiplyScalar(.82+v*.23),(u,v)=>[v,.128+u*.12]);
  function collar(y1,y2,r,s,c,b=metal){
    rod(b,V(0,y1,0),V(0,y2,0),r,c,s,16);
  }
  collar(0,.163,.029,.052,iron);
  collar(.163,.254,.054,.055,0x677280);
  collar(.247,.263,.058,.056,gold);
  collar(.276,.31,.051,.05,brown,leather);
  // Wound leather hand grip between two hammered brass stops.
  collar(.412,.844,.05,.048,brown,leather);
  for(let j=0;j<9;j++){
    const y=.43+j*.049;
    const path=Array.from({length:16},(_,i)=>{
      const t=i*T/16;
      return V(.049*Math.sin(t),y+.013*Math.sin(t),.049*Math.cos(t));
    });
    curve(leather,path,.004,0xb75d35,20,6,true);
  }
  for(const y of [.407,.847]){
    collar(y-.019,y+.019,.054,.054,iron);
    collar(y+.009,y+.021,.055,.055,gold);
    for(const s of [-1,1])rod(metal,V(0,y-.005,s*.05),V(0,y-.005,s*.06),.012,gold,.009,8);
  }
  // A short coil secures the spare line below the lowest eye.
  for(let i=0;i<5;i++){
    const y=1.027+i*.02;
    rope(Array.from({length:12},(_,j)=>V(.052*Math.sin(j*T/12),y+.006*Math.sin(j*T/12),.052*Math.cos(j*T/12))),
       .0105,0xd9a059,20,7,true);
  }
  for(let i=0;i<3;i++){
    const r=.055+i*.012;
    rope([V(-.027,1.079,.032+i*.017),V(-.079,1.029,.049+i*.014),V(-.117-r,.92,.038+i*.012),
          V(-.115,.872-i*.021,.02+i*.012),V(-.054,.922,.036+i*.013),V(-.03,1.01,.036+i*.013)],
          .0098,0xedb76c,29,7,true);
  }
  for(const y of [1.0,1.022])rope([V(-.104,y,.056),V(-.068,y,.089),V(-.035,y,.058),V(-.067,y,.021)],.009,0xd89a54,16,7,true);
  // Short turned cap, broad enough to keep the lashings from slipping.
  collar(2.363,2.432,.053,.057,iron);
  collar(2.398,2.422,.061,.06,gold);
  collar(2.425,2.458,.046,.041,0xb87339);
  const finial=new THREE.LatheGeometry([[0,2.446],[.039,2.446],[.069,2.487],[.068,2.514],[.048,2.547],[0,2.578]].map(([r,y])=>new THREE.Vector2(r,y)),10);
  shape(metal,finial,(u,v)=>C(v<=.3?0xb06d38:0xf2b753));
  collar(2.485,2.499,.072,.073,0xf0c375);
  return finish('원정대 깃발');
}
