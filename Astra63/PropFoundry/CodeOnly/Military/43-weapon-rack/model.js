import * as THREE from 'three';

// The Red Jackals • the company armourer's field rack
export const view = [0.405, 0.333, 1];

const PI = Math.PI, TAU = 2 * PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const color = (c, f = 1) => new THREE.Color(c).multiplyScalar(f);
const mix = (a, b, x) => a + x * (b - a);
const {sin, cos, abs, max, min} = Math;

// The same carved mark is stamped into the brass shield and stitched onto
// the pennon. Coordinates are in the plane of the emblem.
const crest = [
  [[-.83,.92],[-.24,.63],[.24,.63],[.83,.92],[.69,.22],[.89,-.15],[.55,-.08],[.68,-.43],[.36,-.34],[.14,-.88],[-.14,-.88],[-.36,-.34],[-.68,-.43],[-.55,-.08],[-.89,-.15],[-.69,.22]],
  [[-.62,.66],[-.34,.48],[-.55,.3]],
  [[.62,.66],[.34,.48],[.55,.3]],
  [[-.53,.19],[-.13,.06],[-.08,-.14],[-.36,-.04]],
  [[.53,.19],[.13,.06],[.08,-.14],[.36,-.04]],
  [[-.16,-.54],[.16,-.54],[.07,-.71],[-.07,-.71]],
];

function paintedMap(width, height, paint) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Brush strokes run around the knots, then taper away along the grain.
function oak(random) {
  return paintedMap(2048, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#e7a25a'); g.addColorStop(.17, '#d7894a');
    g.addColorStop(.63, '#c5753f'); g.addColorStop(1, '#9c4c2d');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const knots = [[219,153,41,12],[746,75,56,17],[1360,181,46,13],[1780,98,36,10]];
    function grain(x, y) {
      let f = y + 5 * sin(x*.009 + y*.017) + 2 * sin(.022*x + y*.038) + 6 * sin(y*.024 + x*.003);
      for (const [a,b,rx,ry] of knots) {
        let v = (f-b) / ry;
        f += (v < 0 ? -1 : 1) * ry*1.35 * Math.exp(-(((x-a)/(rx*1.85))**2 + (v*.36)**2));
      }
      return f;
    }
    function brush(x, y, len, size, tint, lean) {
      ctx.beginPath();
      const n = Math.ceil(len/9);
      for (let side = 0; side < 2; side++) {
        for (let j=0; j<=n; j++) {
          const t = side ? 1-j/n : j/n, u = x+len*t;
          const dy = size * (side ? -.5 : .5) * Math.pow(max(0, sin(t*PI)), .64);
          const v = grain(u,y+lean*t) + dy*(1+.22*sin(.04*u+y)) + random()*.95;
          ctx.lineTo(u, v);
        }
      }
      ctx.fillStyle = tint; ctx.fill();
    }
    for(let i=0;i<115;i++){
      const x = random()*2570-530, y=random()*310-30, len=145+random()*640;
      brush(x, y, len, 7+random()*19, random()<.47?'#8638202b':'#ffc87624', random()*8-4);
    }
    for(let y=-16;y<285;y+=8+random()*16) {
      for(let x=-330;x<w;){
        let s = 1.4+random()*4.4, len=92+random()*560, lean=random()*7-3.5;
        brush(x,y,len,s,'#66281c78',lean);
        brush(x+12,y+s*.64,len*.8,s*.46,'#ffd0837e',lean);
        x+=len+random()*180;
      }
    }
    for(const [x,y,rx,ry] of knots){
      for (const [scale, fill] of [[1.4,'#944123'],[1.21,'#efaa59'],[1.04,'#803920'],[.77,'#bc6130'],[.55,'#642920']]) {
        ctx.beginPath(); ctx.ellipse(x+scale*3,y,rx*scale,ry*scale,-.064,0,TAU);
        ctx.fillStyle=fill; ctx.fill();
      }
    }
    for(let i=0; i<190; i++) brush(random()*w,random()*h,18+random()*112,random()*2+.9,
      random()<.52?'#ffdc9275':'#6e241a6b', random()*4-2);
  });
}

function companySilk() {
  return paintedMap(1024,512,(ctx,w,h)=>{
    const fill = (path, c) => {
      ctx.beginPath();
      for(const [u,v] of path) ctx.lineTo(u*w,v*h);
      ctx.closePath(); ctx.fillStyle=c; ctx.fill();
    };
    const grad=ctx.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#ff5333'); grad.addColorStop(.5,'#d42c29'); grad.addColorStop(1,'#9e1427');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    for(const [lo,hi] of [[.028,.066],[.093,.101],[.899,.907],[.934,.972]]) {
      fill([[0,lo],[1,lo],[1,hi],[0,hi]],'#ffbf55');
    }
    for (const [off, size, col] of [[0,.027,'#ffc54b'],[.048,.009,'#ffd877']]) {
      fill([[.925-off,.033],[.633-off,.50],[.924-off,.967],[.924-off-size,.967],[.633-off-size,.50],[.925-off-size,.033]],col);
    }
    for (const x of [.045,.09,.56]) fill([[x,.21],[x+.016,.5],[x,.79],[x-.016,.5]],'#ffbe52');
    crest.forEach((path,i)=>fill(path.map(([x,y])=>[.325+x*.188,.5-y*.376]),i?'#951f22':'#ffe9a8'));
  });
}

export function createProp() {
  let seed = 43771;
  const random = () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);
  const root = new THREE.Group();
  root.name = 'The Red Jackals | Mercenary weapons rack';
  const finish = (name,metalness,roughness,map=null) => new THREE.MeshStandardMaterial({
    name, vertexColors:true, metalness, roughness, map, side:THREE.DoubleSide,
  });
  const timber = finish('Adze-cut honey oak • brushed heartwood',.04,.77,oak(random));
  const haft = finish('Oiled ash and walnut',.06,.53);
  const iron = finish('Blued hammered iron',.54,.47);
  const metal = finish('Honed steel • bright bevel & tempered fuller',.63,.29);
  const gold = finish('Warm chased brass',.65,.34);
  const hide = finish('Leather • dyed strips and seams',.03,.72);
  const ruby = finish('Polished turquoise cabochons',.24,.16);
  const silk = finish('Jackal company • saffron-stitched scarlet damask',0,.81,companySilk());

  const ink=0x233247, blue=0x405973, rim=0x8096a6, dark=0x192330,
    brass=0xe09a41, gilt=0xffcb65, bronze=0x995328, edge=0xe2f7ff, steel=0x95b8cc,
    red=0xaf2830, blood=0x6c1923, teal=0x15737b;

  // All details are built in local coordinates. Bake each assembly down to
  // one mesh per finish, retaining the individual weapons as named groups.
  const batch = new Map();
  function frame(parent,x=0,y=0,z=0,rx=0,ry=0,rz=0,name='') {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'ZXY'));
    m.setPosition(x,y,z);
    if (parent) m.premultiply(parent.m);
    let part = parent?.part;
    if (name || !part) {
      part = new THREE.Group(); part.name=name;
      root.add(part); batch.set(part,new Map());
    }
    return {m,part};
  }
  function surface(g,mat) {
    const collection=batch.get(g.part);
    if(!collection.has(mat)) collection.set(mat,{p:[],c:[],uv:[],facets:[]});
    return collection.get(mat);
  }
  const temp = V(0,0,0);
  function face(g,m,a,b,c,shade,uv=null) {
    const data=surface(g,m);
    for (let i=0;i<3;i++) {
      const v=i===0?a:i===1?b:c;
      temp.fromArray(v).applyMatrix4(g.m);
      data.p.push(temp.x,temp.y,temp.z);
      let q=Array.isArray(shade)?shade[i]:shade;
      if (!q.isColor) q=color(q);
      data.c.push(q.r,q.g,q.b);
      if (uv) data.uv.push(uv[i][0],uv[i][1]);
      else data.uv.push(v[0]+v[2]*.325,v[1]+v[2]*.554);
    }
  }
  function quad(g,m,a,b,c,d,shade,uv=null) {
    const q = Array.isArray(shade);
    face(g,m,a,b,c,q?[shade[0],shade[1],shade[2]]:shade,uv&&[uv[0],uv[1],uv[2]]);
    face(g,m,a,c,d,q?[shade[0],shade[2],shade[3]]:shade,uv&&[uv[0],uv[2],uv[3]]);
  }
  function finalize() {
    for (const [part,mats] of batch) for (const [mat,data] of mats) {
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(data.p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(data.c,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(data.uv,2));
      geo.computeVertexNormals();
      for(const [begin,end,normal] of data.facets) {
        for(let i=begin;i<end;i++)geo.attributes.normal.setXYZ(i,normal.x,normal.y,normal.z);
      }
      const mesh=new THREE.Mesh(geo,mat);
      mesh.name=part.name+' • '+mat.name; mesh.castShadow=true; mesh.receiveShadow=true;
      part.add(mesh);
    }
    return root;
  }

  // Bevel a free-cut plank or metal silhouette. The front and rear faces
  // share a profile, but not the colour gradients or grain placement.
  function cut(g,points,z,depth,c,m=iron,bevel=.003) {
    let loop=points.map(([x,y])=>new THREE.Vector2(x,y));
    if(THREE.ShapeUtils.isClockWise(loop)) loop.reverse();
    let n=loop.length;
    const b=min(depth*.44,bevel);
    let inset=loop.map((v,i)=>{
      let a=loop[(i+n-1)%n],d=loop[(i+1)%n];
      const e=v.clone().sub(a).normalize(), f=d.clone().sub(v).normalize();
      let v2=new THREE.Vector2(-e.y-f.y,e.x+f.x);
      v2.multiplyScalar(b/max(.16,1+e.dot(f)));
      v2.clampLength(0,min(v.distanceTo(a),v.distanceTo(d))*.41);
      return v.clone().add(v2);
    });
    let xs=loop.map(v=>v.x),ys=loop.map(v=>v.y);
    const l=min(...xs),r=max(...xs),lo=min(...ys),hi=max(...ys);
    const ox=random()*.26, scale=.51+random()*.22, reverse=random()<.5;
    const tex=(p,side=false)=>[ox+scale*(reverse?(p[0]-l)/(r-l):(r-p[0])/(r-l)),
      .03+.94*(side?(p[2]-z)/depth+.5:(p[1]-lo)/(hi-lo))];
    const tone=(p,f)=>color(c,f*(.79+.23*(p[1]-lo)/(hi-lo)+.06*sin((p[0]-l)*12)));
    const xyz=(v,d)=>[v.x,v.y,z+d];
    const tris=THREE.ShapeUtils.triangulateShape(inset,[]);
    const d=depth*.5;
    for(const s of [-1,1]) {
      for(const t of tris) {
        const arr = (s>0?t:[t[2],t[1],t[0]]).map(i=>xyz(inset[i],s*d));
        face(g,m,...arr,arr.map(p=>tone(p,1)),arr.map(p=>tex(p)));
      }
    }
    for(let i=0;i<n;i++){
      let j=(i+1)%n, a=loop[i], v=loop[j];
      const f=(a.x-v.x)/a.distanceTo(v);
      let sides=[xyz(a,-d+b),xyz(v,-d+b),xyz(v,d-b),xyz(a,d-b)];
      quad(g,m,...sides,sides.map(p=>tone(p,.84+.21*f)),sides.map(p=>tex(p,true)));
      if(b>0) for(const s of [-1,1]){
        const pts=[xyz(a,s*(d-b)),xyz(v,s*(d-b)),xyz(inset[j],s*d),xyz(inset[i],s*d)];
        if(s<0)pts.reverse();
        quad(g,m,...pts,pts.map(p=>tone(p,1.18+.28*f)),pts.map(p=>tex(p)));
      }
    }
  }
  function block(g,x,y,z,w,h,d,c,m=iron,b=.004) {
    const u=w*.5,v=h*.5,s=min(u*.48,v*.48,b*.93);
    cut(g,[[x-u+s,y-v],[x+u-s,y-v],[x+u,y-v+s],[x+u,y+v-s],[x+u-s,y+v],
      [x-u+s,y+v],[x-u,y+v-s],[x-u,y-v+s]],z,d,c,m,b);
  }
  // Each ring is [height, radius, colour from here to the next ring].
  function turned(g,ring,c,m=iron,n=12,phase=PI/n) {
    const p=(j,i)=>[ring[j][1]*sin(TAU*i/n+phase),ring[j][0],ring[j][1]*cos(TAU*i/n+phase)];
    for(let i=0;i<n;i++){
      const shade=.98+.055*sin(3.2*i+1);
      for (let j=0; j<ring.length-1; j++) {
        const hue=ring[j][2]??c, a=color(hue,shade*.91), b=color(hue,shade*1.06);
        quad(g,m,p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),[a,a,b,b],
          [[i/n,ring[j][0]],[(i+1)/n,ring[j][0]],[(i+1)/n,ring[j+1][0]],[i/n,ring[j+1][0]]]);
      }
      const k=ring.length-1;
      face(g,m,[0,ring[0][0],0],p(0,i+1),p(0,i),color(ring[0][2]??c,.8));
      face(g,m,[0,ring[k][0],0],p(k,i),p(k,i+1),ring[k][2]??c);
    }
  }
  function band(g,y,h,r,c=brass,m=gold,n=12) {
    const a=y-h*.5,b=y+h*.5,k=min(h*.21,r*.105);
    turned(g,[[a,r-k,color(c,.64)],[a+k,r],[b-k,r,color(c,1.28)],[b,r-k]],c,m,n);
  }
  function boss(g,x,y,z,r,dir=1,c=gilt,washer=true) {
    const h=frame(g,x,y,z,dir*PI/2);
    if(washer) band(h,r*.04,r*.23,r*1.44,ink,iron,10);
    turned(h,[[0,r],[.32*r,r,color(c,1.2)],[.69*r,.61*r],[.74*r,.39*r]],c,gold,8);
  }
  function spiral(g,y0,y1,r,turns,c,m=hide,width=.97,direction=1) {
    const dy=(y1-y0)/(turns+width), steps=turns*12;
    const P=(i,u,k)=>[sin(direction*i*PI/6)*r*k,y0+(i/12+u*width)*dy,cos(direction*i*PI/6)*r*k];
    const L=[[0,.949,.56],[.16,1,1.13],[.85,1,.89],[1,.948,.66]];
    for(let i=0;i<steps;i++)for(let j=0;j<3;j++){
      const [u,v,l]=L[j],[s,t,b]=L[j+1];
      const a=color(c,l),d=color(c,b);
      let corners=[P(i,u,v),P(i+1,u,v),P(i+1,s,t),P(i,s,t)],cols=[a,a,d,d];
      if(direction<0){corners.reverse();cols.reverse();}
      quad(g,m,...corners,cols);
    }
  }

  const frameSet=frame(null,0,0,0,0,0,0,'01 | Knock-down oak frame');
  const frameGold=frame(frameSet,0,0,0,0,0,0,'02 | Iron shoes, blade rests & insignia');
  const R=frameSet, F=frameGold;

  // Shouldered feet, tenoned uprights and four little sloping knees.
  for (const s of [-1,1]) {
    const x=1.018*s;
    const foot=frame(R,x,0,0,0,-PI*.5);
    cut(foot,[[-.415,.023],[-.393,0],[-.18,0],[-.15,.022],[.24,.022],[.267,0],
      [.459,0],[.485,.025],[.485,.079],[.443,.121],[.291,.126],[.219,.147],
      [-.205,.147],[-.286,.129],[-.38,.121],[-.415,.086]],0,.222,0xffeddd,timber,.014);
    for (const z of [-.323,.376]) {
      const shoe=frame(F,x,0,z,0,-s*PI/2);
      block(shoe,0,.067,0,.086,.134,.234,blue,iron,.008);
      for(const u of [-.032,.032]) block(shoe,u,.069,0,.007,.137,.237,rim,iron,.0014);
      boss(shoe,0,.07,-.118,.021,-1,brass,false);
      boss(shoe,0,.07,.118,.021,1,brass,false);
    }
    const post=frame(R,x,.116,-.103,0,0,PI*.5);
    cut(post,[[0,-.087],[.486,-.083],[.50,-.077],[.52,-.083],[.936,-.085],
      [1.096,-.093],[1.102,.086],[.93,.084],[.121,.09],[0,.09]],0,.182,0xfff6ed,timber,.012);
    for (const dir of [-1,1]) {
      const brace=frame(R,x,.132,-.103,0,-dir*PI/2);
      const len=dir===1?.340:.25;
      cut(brace,[[.047,0],[len,0],[len-.016,.064],[.147,.285],[.079,.312]],0,.128,
        0xeedbc5,timber,.012);
      for(const o of [-1,1])boss(brace,.136,.14,o*.065,.016,o,brass,true);
    }
    // The diagonal rails are tucked behind both main beams.
    const knee=frame(R,s*.807,.685,-.124,0,0,s*PI*.25+PI*.5);
    block(knee,0,0,0,.529,.103,.105,0xe3c9ba,timber,.011);
    block(F,x,.477,-.103,.184,.064,.194,blue,iron,.006);
    block(F,x,.453,-.103,.188,.01,.197,brass,gold,.002);
    block(F,x,.877,-.103,.190,.159,.205,blue,iron,.012);
    for(const y of [.811,.946])block(F,x,y,-.103,.192,.014,.21,rim,iron,.003);
    for (const dir of [-1,1]) {
      boss(F,x,.877,-.103+dir*.104,.032,dir);
      boss(F,x,.477,-.103+dir*.098,.017,dir,brass,false);
    }
    const side=frame(F,x,.88,-.103,0,s*PI/2);
    boss(side,0,0,.096,.025,1,gilt);
    // Chisel-shaped corner caps with turned-down skirts.
    const cap=frame(F,x,1.157,-.103);
    cut(cap,[[-.104,-.069],[0,-.104],[.104,-.069],[.104,.054],[.071,.089],
      [-.063,.089],[-.104,.058]],0,.217,blue,iron,.009);
    block(cap,0,.038,0,.215,.023,.225,brass,gold,.005);
    block(cap,0,.084,0,.135,.019,.173,rim,iron,.004);
    for (const dir of [-1,1]) {
      cut(cap,[[0,.017],[.048,-.023],[0,-.074],[-.048,-.023]],dir*.11,.009,ink,iron,.002);
      boss(cap,0,-.023,.115*dir,.021,dir,gilt,false);
    }
    // Field repairs in heavy hide.
    for (let i=-1;i<=1;i++) {
      const strap=frame(F,x,1.013+i*.031,-.103,0,0,s*-.068);
      block(strap,0,0,0,.185,.031,.195, i===0?0x963e26:0x72241c,hide,.004);
      if(i===0)for(const dir of [-1,1])boss(strap,0,0,dir*.098,.011,dir,brass,false);
    }
  }

  // The bottom trough and the broad, nicked weapon rail.
  cut(R,[[-.967,.107],[.967,.107],[.967,.225],[.405,.225],[.387,.219],[.366,.225],
    [-.531,.225],[-.56,.217],[-.566,.225],[-.967,.225]],.073,.303,0xfff3dc,timber,.013);
  block(R,0,.188,-.135,1.924,.159,.119,0xead3cc,timber,.01);
  block(R,0,.136,.224,1.91,.028,.023,0xb99284,timber,.005);
  cut(R,[[-.97,.826],[-.77,.826],[-.746,.841],[-.735,.826],[.228,.826],[.241,.832],
    [.253,.826],[.951,.826],[.957,.994],[.621,.994],[.613,.985],[.602,.994],
    [-.287,.994],[-.314,.987],[-.319,.994],[-.964,.994]],-.103,.177,0xfff9eb,timber,.014);
  for(const s of [-1,1]) {
    const x=.885*s;
    block(F,x,.164,.016,.092,.141,.445,blue,iron,.009);
    for(const i of [-1,1]) block(F,x+i*.035,.165,.016,.008,.144,.45,rim,iron,.002);
    for(const i of [-1,1])boss(F,x,.163,.016+i*.225,.021,i,gilt,false);
    for(const y of [.916,.20]) {
      const bracket=frame(F,.69*s,y,-.201);
      cut(bracket,[[-.059,0],[-.032,-.052],[.032,-.052],[.059,0],[.032,.052],[-.032,.052]],
        0,.025,blue,iron,.004);
      boss(bracket,0,0,-.013,.023,-1,gilt,false);
    }
  }
  // Brass-lined shoe sockets for the three round hafts.
  for(const x of [-.754,.017,.754]){
    const cup=frame(F,x,.225,.105);
    band(cup,.007,.019,.075,ink,iron,10);
    band(cup,.019,.012,.064,brass,gold,10);
    band(cup,.024,.009,.051,dark,iron,10);
  }
  for(const x of [-.368,.295]){
    block(F,x,.229,.104,.206,.017,.113,blue,iron,.005);
    block(F,x,.238,.104,.157,.007,.051,dark,hide,.002);
    for(const s of [-1,1])boss(frame(F,x+.082*s,.239,.104,-PI/2),0,0,0,.009,1,gilt,false);
  }
  // A forged U-shaped stirrup holds each pole. Straps run around the rear,
  // leaving the front of the rail visible between the weapons.
  for(const x of [-.808,.001,.808]){
    const h=frame(F,x,.912,.045);
    block(h,0,0,-.058,.21,.104,.025,ink,iron,.006);
    for (const i of [-1,1])boss(h,.079*i,0,-.043,.014,1,brass,false);
    const loop=[[.048,-.049],[.048,.008],[.036,.036],[.016,.049],[-.016,.049],
      [-.036,.036],[-.048,.008],[-.048,-.049],[-.061,-.049],[-.061,.012],[-.047,.046],
      [-.021,.062],[.021,.062],[.047,.046],[.061,.012],[.061,-.049]];
    cut(frame(h,0,0,0,PI/2),loop,0,.072,blue,iron,.003);
    for (const j of [-1,1]) cut(frame(h,0,.026*j,0,PI/2),loop.map(([u,v],k)=>
      k>7?[u*1.028,v*1.033]:[u,v]),0,.008,brass,gold,.0018);
    boss(h,0,0,.062,.012,1,gilt,false);
  }
  // Split jaw rests: the blade passes between the two little hooked ends.
  for(const x of [-.434,.411])for(const sign of [-1,1]){
    const jaw=frame(F,x+.127*sign,.944,0,0,-PI/2);
    cut(jaw,[[-.044,-.047],[.038,-.047],[.096,-.017],[.127,-.017],[.145,.011],
      [.14,.084],[.111,.084],[.097,.047],[-.044,.047]],0,.051,blue,iron,.005);
    block(jaw,.039,.05,0,.107,.019,.056,0x722e22,hide,.004);
    boss(F,x+.127*sign,.979,.144,.014,1,gilt,false);
  }

  // Relief of the mercenary company's jackal, applied on both fascias.
  function badge(g) {
    const shield=[[-.126,.068],[-.091,.104],[0,.124],[.091,.104],[.126,.068],
      [.111,-.041],[.072,-.085],[0,-.126],[-.072,-.085],[-.111,-.041]];
    const plate=(scale,z,d,c,m,b)=>cut(g,shield.map(([x,y])=>[x*scale,y*scale]),z,d,c,m,b);
    plate(1,.003,.037,ink,iron,.007);
    plate(.934,.022,.016,gilt,gold,.004);
    plate(.801,.03,.009,blue,iron,.003);
    crest.forEach((pts,i)=>cut(g,pts.map(([x,y])=>[x*.078,y*.078+.003]),i?.043:.038,i?.004:.009,
      i?dark:gilt,i?iron:gold,i?.0007:.0018));
    for(const s of [-1,1]) boss(g,s*.103,.06,.032,.007,1,brass,false);
  }
  badge(frame(F,0,.177,.234)); badge(frame(F,0,.177,-.196,0,PI));

  // Forging stations: height, left edge, right edge, centre thickness.
  // The changing cross-section makes the bevels and flutes catch the light
  // independently, even where the blade bends across the cutting edge.
  function forge(g,rows,section,shades) {
    const at=(i,j,dir)=>{
      const [y,l,r,h]=rows[i], [u,v]=section[j];
      return [mix(l,r,u),y,h*v*dir];
    };
    for(const dir of [-1,1]){
      for(let i=0;i<rows.length-1;i++)for(let j=0;j<section.length-1;j++) {
        const a=at(i,j,dir),b=at(i,j+1,dir),d=at(i+1,j,dir),e=at(i+1,j+1,dir);
        // The painterly subdivisions of a single forged plane must reflect
        // like one surface, including where the grind tapers to the point.
        const data=surface(g,metal), begin=data.p.length/3;
        const normal=V(...e).sub(V(...a)).cross(V(...d).sub(V(...b)))
          .multiplyScalar(dir).transformDirection(g.m);
        const slices=Math.ceil((d[1]-a[1])/.019);
        const interp=(p,q,t)=>p.map((v,k)=>mix(v,q[k],t/slices));
        for(let k=0;k<slices;k++) {
          let arr=[interp(a,d,k),interp(b,e,k),interp(b,e,k+1),interp(a,d,k+1)];
          if(dir===-1)arr.reverse();
          quad(g,metal,...arr,arr.map(([x,y])=>{
            const t=y-.585*x;
            const gloss=.42*Math.pow(max(0,cos(19*t+.22)),16)+.12*Math.pow(max(0,cos(38*t+.31)),16);
            return color(shades[j],.81+.16*sin(14*t)+.13*sin(24*t)+.07*cos(y*8)+gloss);
          }));
        }
        data.facets.push([begin,data.p.length/3,normal]);
      }
    }
    for(const i of [0,rows.length-1]) for(let j=0;j<section.length-1;j++){
      const arr=[at(i,j,-1),at(i,j+1,-1),at(i,j+1,1),at(i,j,1)];
      if(i)arr.reverse();
      if(j===0)face(g,metal,arr[0],arr[1],arr[2],rim);
      else if(j===section.length-2)face(g,metal,arr[0],arr[1],arr[3],rim);
      else quad(g,metal,...arr,rim);
    }
  }
  const flatSection=[[0,0],[.135,.59],[.37,1],[.422,.82],[.578,.82],[.63,1],[.865,.59],[1,0]];
  const flatTints=[edge,steel,0x3a6980,0x29546c,0x79a6c0,0xbad4df,0xf4ffff];
  const leafSection=[[0,0],[.116,.48],[.437,.89],[.5,1.25],[.563,.89],[.884,.48],[1,0]];
  const leafTints=[edge,0x6993b0,0xadd3dc,edge,0x83abc1,0xe1f9ff];
  function jewel(g,x,y,z,r,dir=1) {
    const setting=frame(g,x,y,z,dir*PI/2);
    band(setting,0,.28*r,1.15*r,bronze,gold,8);
    band(setting,.17*r,.28*r,r,gilt,gold,8);
    band(setting,.32*r,.112*r,.78*r,ink,iron,8);
    turned(setting,[[.36*r,.689*r,0x03646f],[.56*r,.675*r,0x19beb4],
      [.825*r,.356*r,0x91ffe0]],0x27cdbb,ruby,8);
  }
  function spikeInlay(g,points,z,d,c,m) {
    for(const s of [-1,1])cut(g,points,s*z,d,c,m,min(d*.3,.0017));
  }
  function grip(g,y0,y1,r,c,trim,diagonal=false) {
    const h=y1-y0;
    turned(g,[[y0,r],[y0+.065*h,r*.97],[y1-.066*h,r*.97],[y1,r]],color(c,.47),hide);
    spiral(g,y0,y1,r*1.045,8,c,hide,.944);
    if(diagonal) {
      spiral(g,y0,y1,r*1.077,4,trim,gold,.101,-1);
      spiral(g,y0,y1,r*1.08,4,trim,gold,.10);
    }
    for(const y of [y0,y1]) {
      band(g,y,.026,r*1.19,brass);
      band(g,y+(y===y0?.015:-.015),.008,r*1.10,gilt);
    }
  }

  // A heavy double-edged sword. The drooping quillons are built in layers.
  const sword=frame(null,-.347,0,.124,-.084,.058,.086,'03 | Sea-glass greatsword');
  forge(sword,[
    [.224,-.006,.006,.004],[.311,-.046,.046,.011],[.432,-.061,.061,.016],
    [.599,-.068,.068,.019],[.668,-.071,.071,.019],[.681,-.067,.071,.019],
    [.684,-.072,.071,.019],[.851,-.078,.078,.020],[.950,-.081,.081,.02],
    [.976,-.095,.095,.023],[1.073,-.095,.095,.023]],flatSection,flatTints);
  spikeInlay(sword,[[-.007,.88],[0,.814],[.007,.88],[0,.928]],.0168,.0022,gilt,gold);
  spikeInlay(sword,[[-.004,.746],[0,.473],[.004,.746],[0,.784]],.0157,.002,0x61d8c4,ruby);
  const wing=frame(sword,0,1.073,0);
  const bow=[[-.04,-.038],[-.121,-.057],[-.185,-.091],[-.22,-.088],[-.213,-.043],
    [-.171,-.035],[-.139,-.007],[-.078,.029],[-.054,.041],[.054,.041],[.078,.029],
    [.139,-.007],[.171,-.035],[.213,-.043],[.22,-.088],[.185,-.091],[.121,-.057],[.04,-.038]];
  cut(wing,bow,0,.078,brass,gold,.009);
  for(const s of [-1,1]){
    spikeInlay(wing,[[.039,.018],[.075,.013],[.142,-.022],[.184,-.065],[.101,-.037],
      [.055,-.03]].map(([x,y])=>[s*x,y]),.041,.009,blue,iron);
    cut(wing,[[.190,-.035],[.215,-.037],[.226,-.079],[.216,-.103],
      [.181,-.094]].map(([x,y])=>[s*x,y]),0,.092,gilt,gold,.005);
  }
  cut(wing,[[-.085,-.007],[-.053,.049],[0,.082],[.053,.049],[.085,-.007],
    [0,-.112]],0,.099,ink,iron,.009);
  spikeInlay(wing,[[0,-.098],[-.071,-.01],[0,.067],[.071,-.01]],.051,.013,gilt,gold);
  for(const dir of [-1,1])jewel(wing,0,-.011,.062*dir,.041,dir);
  grip(sword,1.142,1.386,.038,teal,0xbd7c3b,true);
  turned(sword,[[1.39,.045,bronze],[1.421,.064,brass],[1.463,.056,gilt],
    [1.5,.019]],brass,gold,8);
  for(const s of [-1,1]) jewel(sword,0,1.44,.055*s,.03,s);

  // Forward-balanced single edge with a swept point, reinforced spine
  // and an asymmetrical knuckle bow.
  const saber=frame(null,.359,0,.124,-.084,-.085,-.052,'04 | Scarlet cavalry hanger');
  forge(saber,[
    [.224,-.098,-.09,.003],[.304,-.093,.021,.010],[.343,-.087,.060,.016],
    [.421,-.069,.103,.019],[.506,-.057,.117,.019],[.579,-.05,.119,.019],
    [.594,-.049,.111,.019],[.599,-.049,.119,.019],[.716,-.044,.11,.019],
    [.829,-.045,.093,.019],[.916,-.05,.076,.019],[.975,-.060,.063,.019],
    [1.08,-.06,.063,.019]],[[0,0],[.055,.78],[.145,1],[.222,.78],[.284,.78],[.34,.94],
    [.77,.65],[1,0]],[0xdef6ff,0x4e748b,0x19445b,0x45748a,0x93c1d3,0xa2c6d7,0xeafaff]);
  spikeInlay(saber,[[-.024,.936],[.0,.867],[.013,.957],[.003,.902]],.0176,.002,brass,gold);
  const guard=frame(saber,0,1.054,0);
  cut(guard,[[-.188,-.071],[-.207,-.031],[-.178,.013],[-.148,-.017],[-.073,.004],
    [-.037,.026],[.107,.015],[.151,.047],[.181,.1],[.192,.184],[.163,.271],
    [.094,.321],[.035,.334],[.032,.298],[.092,.283],[.136,.234],[.152,.178],
    [.136,.103],[.097,.069],[.063,.043],[.009,.044],[-.033,-.019],[-.135,-.051]],
    0,.051,brass,gold,.006);
  grip(saber,1.112,1.329,.036,red,bronze);
  block(guard,0,.012,0,.252,.066,.083,brass,gold,.012);
  const shell=[[-.08,.031],[-.052,.066],[.016,.07],[.097,.038],[.138,-.011],
    [.129,-.039],[.034,-.028],[-.006,-.064],[-.072,-.031]];
  spikeInlay(guard,shell,.046,.025,ink,iron);
  spikeInlay(guard,shell.map(([x,y])=>[x*.85,y*.85]),.06,.012,gilt,gold);
  for(const s of [-1,1]){
    boss(guard,-.008,.01,s*.066,.024,s,brass,true);
    boss(guard,-.176,-.027,s*.026,.014,s,gilt,false);
    boss(guard,.161,.149,s*.026,.010,s,gilt,false);
    boss(guard,.077,.012,s*.066,.012,s,bronze,false);
  }
  turned(saber,[[1.337,.042,blue],[1.354,.059,brass],[1.396,.045,gilt],[1.418,.012]],brass,gold,10);
  band(saber,1.363,.017,.059,ink,iron,10);

  // War mace, with seven individually forged leaves locked by both collars.
  const mace=frame(null,.022,0,.122,-.084,.052,.023,'05 | Star flanged war mace');
  turned(mace,[[.231,.031],[.29,.037],[.36,.034],[.827,.034],[1.09,.039],
    [1.232,.049]],0x804127,haft,12);
  turned(mace,[[.224,.031],[.257,.049],[.30,.05],[.332,.035]],blue,iron,10);
  band(mace,.29,.022,.053,brass);
  grip(mace,.347,.718,.04,0x74222b,0xbc6550,true);
  for(const y of [.795,1.044]) {
    band(mace,y,.052,.043,ink,iron);
    band(mace,y+.021,.011,.045,brass);
  }
  turned(mace,[[1.098,.041,ink],[1.115,.054,blue],[1.164,.055,ink],[1.205,.075],
    [1.24,.092],[1.283,.102],[1.462,.12],[1.504,.094],[1.542,.082],[1.57,.058]],blue,iron,14);
  band(mace,1.324,.027,.113,brass,gold,14);
  band(mace,1.431,.037,.123,brass,gold,14);
  for (const y of [1.178,1.552]){
    band(mace,y,.033,.084,brass,gold,14);
    band(mace,y+.015,.01,.086,gilt,gold,14);
  }
  turned(mace,[[1.569,.055,ink],[1.596,.049,steel],[1.708,.003]],rim,metal,7);
  band(mace,1.588,.019,.059,gilt,gold,14);
  for(let i=0;i<7;i++) {
    const leaf=frame(mace,0,1.375,0,0,i*TAU/7+PI*.1);
    cut(leaf,[[.054,-.175],[.103,-.151],[.169,-.070],[.158,-.033],[.185,-.021],
      [.213,.092],[.172,.091],[.152,.13],[.074,.166],[.055,.166]],0,.054,steel,metal,.007);
    for(const dir of [-1,1]){
      cut(leaf,[[.059,-.162],[.092,-.139],[.142,-.067],[.134,-.022],[.165,-.003],
        [.186,.071],[.157,.068],[.13,.111],[.061,.15]],dir*.027,.01,ink,iron,.003);
      cut(leaf,[[.076,-.103],[.131,-.001],[.17,.051],[.128,.08],[.066,.108]],
        dir*.033,.004,blue,iron,.001);
      boss(leaf,.141,.034,dir*.036,.016,dir,gilt,false);
    }
  }

  // Two different spear sockets and matching ferrules.
  function shaft(g,h,hue,wrap) {
    turned(g,[[.233,.026],[.33,.035],[.458,.029],[.78,.03],[1.191,.033],[h,.037]],hue,haft);
    turned(g,[[.218,.024,ink],[.264,.04,blue],[.355,.037],[.375,.032]],blue,iron);
    band(g,.345,.02,.041,brass);
    band(g,.279,.01,.041,rim,iron);
    for(const y of [.74,1.126]) {
      band(g,y,.048,.036,wrap,hide);
      band(g,y-.02,.012,.039,brass);
      band(g,y+.02,.009,.039,brass);
    }
    band(g,h-.156,.303,.0375,color(wrap,.48),hide);
    spiral(g,h-.274,h-.037,.041,9,wrap,hide);
    for(const y of [h-.276,h-.036])band(g,y,.028,.046,brass);
    turned(g,[[h-.038,.042,ink],[h,.057,blue],[h+.112,.047,blue],
      [h+.164,.038]],blue,iron,10);
    band(g,h+.015,.031,.060,brass,gold,10);
    band(g,h+.101,.015,.054,gilt,gold,10);
    for (const dir of [-1,1])boss(g,0,h+.057,dir*.05,.012,dir,gilt,false);
  }
  const left=frame(null,-.735,0,.122,-.084,.098,.081,'06 | Winged boar spear');
  shaft(left,1.505,0x97502d,teal);
  const boar=frame(left,0,1.55,0);
  forge(boar,[[.059,-.035,.035,.027],[.16,-.052,.052,.032],[.224,-.098,.098,.033],
    [.253,-.106,.106,.032],[.352,-.062,.062,.024],[.538,-.003,.003,.002]],
    leafSection,leafTints);
  for(const s of [-1,1]) {
    cut(boar,[[.02,.044],[.095,.075],[.125,.14],[.158,.197],[.164,.117],[.148,.068],
      [.057,.032]].map(([x,y])=>[x*s,y]),0,.044,steel,metal,.006);
    spikeInlay(boar,[[.032,.047],[.103,.079],[.14,.138],[.129,.088],[.087,.052]]
      .map(([x,y])=>[x*s,y]),.023,.006,ink,iron);
  }
  spikeInlay(boar,[[-.055,.082],[0,.191],[.055,.082],[0,.026]],.038,.014,brass,gold);
  for(const s of [-1,1])jewel(boar,0,.087,s*.048,.031,s);

  const right=frame(null,.735,0,.122,-.084,.092,-.081,'07 | Leaf spear with company colours');
  shaft(right,1.766,0xab5c31,blood);
  const pike=frame(right,0,1.836,0);
  forge(pike,[[.026,-.037,.037,.022],[.099,-.073,.073,.033],[.148,-.108,.108,.043],
    [.211,-.116,.116,.041],[.262,-.107,.107,.038],[.339,-.076,.076,.026],
    [.43,-.03,.03,.012],[.559,-.003,.003,.002]],leafSection,
    [edge,0x3e6b86,0xb2d3e6,edge,0x8eb8ce,0xf1fdff]);
  spikeInlay(pike,[[-.063,.058],[0,.166],[.063,.058],[0,.017]],.039,.019,brass,gold);
  for(const s of [-1,1])boss(pike,0,.068,s*.05,.022,s,gilt,true);

  // Wind-shaped pennon, cut to a swallow tail. UVs follow the folds so the
  // woven border keeps its width as the cloth bends away from the pole.
  function pennon(g,small) {
    const nx=36,ny=16;
    function grid(i,j) {
      const v=j/ny, u=i/nx*(.667+.333*abs(2*v-1));
      const wave=sin(9*u+v*.58);
      const dim=small ? .49 : 1;
      const pos=[.027+u*(small ? .242 : .501),
        -.255*dim*v-.054*sin(PI*u)*dim+.029*sin(8*u+.2)*dim+(small?-.04:.052)*u,
        (.042*wave+.019*sin(15*u+v*1.2))*(1-.33*v)*dim*min(1,u*6)];
      const tint=small?(j===0||j===ny?gilt:red):0xfff5e4;
      return [pos,[u,1-v],color(tint,(.73+.20*wave+.06*sin(22*u+v))*(1-.14*v))];
    }
    for(let i=0;i<nx;i++) for(let j=0;j<ny;j++) {
      const q=[grid(i,j),grid(i,j+1),grid(i+1,j+1),grid(i+1,j)];
      quad(g,small?hide:silk,...q.map(e=>e[0]),q.map(e=>e[2]),q.map(e=>e[1]));
    }
    for(const v of [0,1]){
      const y=-(small ? .125 : .255)*v;
      band(g,y,.031,.046,red,hide);
      band(g,y+.003,.009,.049,gilt,gold);
    }
  }
  pennon(frame(right,0,1.741,0,0,-.10),false);
  pennon(frame(left,0,1.48,0,0,.074),true);

  return finalize();
}
