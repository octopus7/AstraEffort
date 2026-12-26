import * as THREE from 'three';

// The Sun Kestrel. Dimensions below are in millimetres.
export const view = [0.33, 0.29, 1];

const { sin, cos, PI, abs, pow, sqrt } = Math;
const tau = PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (hex) => new THREE.Color(hex);
const mix = (a, b, t) => a + (b - a) * t;
const sat = t => Math.min(1, Math.max(0, t));
const smooth = t => sat(t) ** 2 * (3 - 2 * sat(t));

// Dyed hide with paired blind-stamped wing and fern motifs. The highlight is
// physically offset from the dark impression, like the lip of a leather stamp.
function tooledHide() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  let state = 3317;
  const rand = () => (state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296;
  const dye = ctx.createLinearGradient(0, 0, 0, 1024);
  for (const [stop, tint] of [[0,'#491c24'], [.23,'#79332a'], [.36,'#a74627'],
    [.58,'#c56535'], [.79,'#ac4a24'], [.91,'#703027'], [1,'#481c23']]) {
    dye.addColorStop(stop, tint);
  }
  ctx.fillStyle = dye;
  ctx.fillRect(0,0,1024,1024);
  for (let i = 0; i < 700; i++) {
    const x = rand() * 1024, y = rand() * 1024;
    ctx.fillStyle = i%2 ? 'rgba(255,198,94,0.021)' : 'rgba(66,11,22,0.023)';
    ctx.beginPath();
    ctx.ellipse(x, y, 1 + rand()*12, 13 + rand()*100, rand()*.39 - .18, 0, tau);
    ctx.fill();
  }
  ctx.lineJoin = ctx.lineCap = 'round';
  function stamp(path, w, fill = false) {
    for (const [offset, color, weight] of [
      [-2.1, 'rgba(255,181,96,0.58)',w+1.1],
      [0, 'rgba(79,23,22,0.80)',w],
      [.3, 'rgba(117,37,21,0.82)',w*.42]]) {
      ctx.save();
      ctx.translate(0,offset);
      ctx.lineWidth = weight;
      ctx.strokeStyle = color;
      ctx.stroke(path);
      ctx.restore();
    }
    if (fill) {
      ctx.fillStyle = 'rgba(93,27,18,.37)';
      ctx.fill(path);
    }
  }
  for (let k = 0; k <= 2; k++) for (const sign of [1,-1]) {
    ctx.save();
    ctx.translate(512*k,1024);
    ctx.scale(2*sign,-2);
    stamp(new Path2D('M 2 102 Q 16 118 16 137 C 16 160 9 160 10 190 Q 11 220 33 238 C 53 254 81 246 81 225 C 81 205 61 201 57 216 Q 53 228 68 229'),2.1);
    stamp(new Path2D('M 22 143 Q 21 172 15 186 Q 26 155 51 144 C 74 134 90 147 92 167 Q 83 146 65 152 Q 44 163 40 185 Q 35 204 44 222 Q 27 209 23 195 Q 19 184 24 165'),1.7, true);
    stamp(new Path2D('M 32 202 C 22 171 60 135 80 150'),1.2);
    stamp(new Path2D('M 40 232 Q 18 204 24 182 C 13 199 25 224 40 232 Z'),1.4,true);
    stamp(new Path2D('M 28 297 Q 89 327 98 380 L 100 111 C 97 90 85 86 78 110 Q 92 100 92 133 C 74 116 50 112 24 130 Q 44 132 51 131'),2.4);
    stamp(new Path2D('M 105 70 L 105 395 M 98 221 C 88 273 53 259 24 241 Q 42 273 98 288 M 96 267 Q 84 275 69 272'),1.8);
    stamp(new Path2D('M 23 249 Q 11 268 0 282 Q 38 300 72 320 Q 56 296 40 285 Q 61 295 79 312 Q 65 285 23 249 Z'),1.85,true);
    stamp(new Path2D('M 6 280 Q 11 242 0 222 Q 17 244 22 245 Q 19 264 6 280 Z'),1.5,true);
    stamp(new Path2D('M 0 222 L 7 207 L 0 166 L -2 174'),1.4,true);
    for (let i=0;i<11;i++) {
      const y = 84+i*26;
      stamp(new Path2D('M 128 '+(y-11)+' l -14 12 l 14 11 l 0 -5 l -7 -6 l 7 -7'),1.6,true);
    }
    ctx.restore();
  }
  const pixels = ctx.getImageData(0,0,1024,1024);
  const p = pixels.data;
  for (let i=0;i<p.length;i+=4) {
    const grain=(rand()+rand()-1)*11;
    p[i]+=grain; p[i+1]+=grain*.82; p[i+2]+=grain*.66;
  }
  ctx.putImageData(pixels,0,0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.name = 'Burnished saddle hide • stamped twin wings';
  return map;
}

function vaneBrushwork() {
  if (typeof document==='undefined') return null;
  const c=document.createElement('canvas');
  c.width=192; c.height=768;
  const g=c.getContext('2d');
  g.fillStyle='#fffdf6';
  g.fillRect(0,0,c.width,c.height);
  g.lineCap='round';
  for(let i=0;i<63;i++) {
    const y=11+13*i+sin(2*i)*3;
    g.beginPath();
    g.moveTo(3,y);
    g.quadraticCurveTo(72,y-27,202,y-28-9*sin(i*.13));
    g.lineWidth=2+1.2*cos(i);
    g.strokeStyle='rgba(76,38,60,0.16)';
    g.stroke();
  }
  const map=new THREE.CanvasTexture(c);
  map.name='Feather | curved barb striations';
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Sun Kestrel | Falconer’s quiver';
  const batches = new Map();
  function material(name, color, roughness = .48, metalness = 0, options = {}) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true,...options});
  }
  const hideMap = tooledHide();
  const hide = material('Saddle leather | embossed feather scrollwork',hideMap?0xffffff:0xb5542c,.65,0,{map:hideMap});
  const brown = material('Oxblood | skived edges and embossed borders',0x73302a,.54);
  const leather = material('Bridle leather | honey-brown strap',0xb45632,.57);
  const dark = material('Dark plum | welt and lining',0x361c26,.71);
  const teal = material('Kingfisher blue | grained leather insets',0x117077,.56);
  const gold = material('Antique gold | repoussé mounts',0xd39140,.35,.68);
  const shine = material('Polished gold | worn edges',0xffce72,.29,.65);
  const bronze = material('Blackened bronze | chased recess',0x623320,.47,.53);
  const thread = material('Waxed linen | saddle stitch',0xf0b970,.64);
  const enamel = material('Deep petrol | enamel',0x103b48,.29,.32);
  const pearl = material('Kestrel | carved ivory',0xffedbd,.37,.1);
  const shell = material('Kestrel | shadowed shell',0xdfaa66,.4,.21);
  const gem = material('Turquoise | cabochon',0x00e5ce,.2,.22,{emissive:0x00685b,emissiveIntensity:.35});
  const jet = material('Obsidian | beak and eye',0x211932,.26,.18);
  const shaft = material('Arrow | golden ash',0xe9ae67,.54);
  const crimson = material('Arrow | vermilion whipping',0xa1222a,.57);
  const feather = material('Fletching | hand-barred kestrel and kingfisher',0xffffff,.62,0,
    {side:THREE.DoubleSide,map:vaneBrushwork()});

  // One indexed mesh per material, including the individually curved stitches.
  function bucket(mat) {
    if (!batches.has(mat)) batches.set(mat, {p:[],c:[],t:[],ix:[],seams:[]});
    return batches.get(mat);
  }
  function vertex(b,p,color,u,v) {
    b.p.push(p.x,p.y,p.z);
    if (typeof color === 'number') b.c.push(color,color,color);
    else b.c.push(color.r,color.g,color.b);
    b.t.push(u,v);
  }
  function grid(mat,n,m,point,shade=1,wrap=false,uv=null) {
    const b = bucket(mat), origin = b.p.length/3;
    for (let j=0;j<=m;j++) {
      const v = j/m;
      for (let i=0;i<=n;i++) {
        const u = i/n, p = point(u,v,i,j);
        const c = typeof shade === 'function' ? shade(u,v,i,j) : shade;
        if (uv) {
          const [s,t] = uv(u,v,i,j,p);
          vertex(b,p,c,s,t);
        } else vertex(b,p,c,u,v);
        if (i<n && j<m) {
          const a = origin+j*(n+1)+i;
          b.ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);
        }
      }
      if (wrap) b.seams.push(origin+j*(n+1),origin+j*(n+1)+n);
    }
  }
  function tube(mat,points,radius,sides=6,shade=1) {
    const frames=[];
    let prev;
    for (let i=0;i<points.length;i++) {
      const t=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      const x=(prev || (abs(t.z)<.9?V(0,0,1):V(0,1,0))).clone();
      x.addScaledVector(t,-x.dot(t)).normalize();
      const y=t.clone().cross(x);
      frames.push([x,y,typeof radius === 'number' ? radius : radius(i/(points.length-1))]);
      prev=x;
    }
    grid(mat,sides,points.length-1,(u,v,i,j)=>{
      const [x,y,r] = frames[j];
      return points[j].clone().addScaledVector(x,r*cos(tau*u)).addScaledVector(y,r*sin(tau*u));
    },shade,true);
  }
  const sample = (n,f) => Array.from({length:n+1},(_,i)=>f(i/n));
  function stitch(points,r=.86) {
    tube(thread,points,t=>r*(t===0||t===1?.37:1),4);
  }
  function ball(mat,center,rx,ry=rx,rz=rx,n=10,m=6) {
    grid(mat,n,m,(u,v)=>{
      const h=(v-.5)*(PI-.001);
      return center.clone().add(V(rx*cos(h)*sin(tau*u),ry*sin(h),rz*cos(h)*cos(tau*u)));
    },(u,v)=>.79+.32*v,true);
  }

  const rx = h => 53+33*pow(Math.max(0,h/486),1.47);
  const rz = h => .844*rx(h);
  const lip = a => 494-11*cos(a)-10*cos(2*a)+8*sin(a);
  const bib = a => 396-22*cos(a)**2-65*pow(abs(cos(a)),10);
  const foot = a => 67+32*pow(abs(cos(a)),9);
  const around = (a,h,e=0) => V((rx(h)+e)*sin(a),h,(rz(h)+e)*cos(a));
  function turn(mat,profile,n=72) {
    grid(mat,n,profile.length-1,(u,v,i,j)=>{
      const a=tau*u-PI;
      const [y,e] = profile[j];
      return around(a, typeof y==='number'?y:y(a),e);
    },(u,v,i,j)=>(profile[j][2]??1)*(.97+.04*sin(9*u+v)+.028*cos(32*u-2*v)), true);
  }
  const above = (f,k) => a=>f(a)+k;
  function molding(f,e,w,mat=gold,n=72) {
    turn(mat,[[above(f,-w*.5),e-2,.5],[above(f,-w*.43),e,.72],
      [above(f,-w*.22),e+1.2,1],[above(f,w*.22),e+1.2,1.07],
      [above(f,w*.5),e-.35,1.33],[above(f,w*.5),e-2,.75]],n);
  }
  function stitchBand(f,e,count) {
    for(let i=0;i<count;i++) stitch(sample(2,t=>{
      const a=tau*(i+t*.65)/count;
      return around(a,f(a)+.8*t,e+sin(PI*t)*.67);
    }),.98);
  }
  grid(hide,80,15,(u,v)=>around(u*tau-PI,mix(10,lip(u*tau-PI)-6,v)),
    (u,v)=>.92+.05*cos(12*PI*u)+.065*sin(16*u+4*v)+.025*sin(35*u-3*v),true,
    (u,v,i,j,p)=>[u,p.y/512]);
  turn(dark,[[lip,-4,.37],[above(lip,-25),-5,.52],[above(lip,-50),-5,.32],
    [380,-5,.22],[250,-5,.18],[8,-5,.14]]);
  turn(brown,[[above(bib,-7),-.9,.35],[above(bib,-4),3,.54],[bib,5,.92],
    [above(bib,16),5,1.09],[above(lip,-25),5,1.05],[lip,5,.81]]);
  turn(teal,[[above(bib,12),4,.5],[above(bib,16),6.5,.80],[above(bib,22),6.8,1],
    [above(lip,-31),7.3,1.12],[above(lip,-19),6,.67]]);
  molding(above(bib,14),7.45,6);
  stitchBand(above(bib,5),5,65);
  // Rolled, flared mouth with a lined return lip.
  turn(gold,[[above(lip,-22),4.9,.44],[above(lip,-19),8.5,.72],
    [above(lip,-15),10.8,1.12],[above(lip,-5),12.2,.86],[above(lip,1),11,1.24],
    [above(lip,3),8.2,1.23],[above(lip,3),-2.8,1],[lip,-6.6,.62],
    [above(lip,-12),-6.1,.53],[above(lip,-19),-4,.31]]);
  molding(above(lip,-3),12.9,5,shine);
  molding(above(lip,-17),10,4,shine);
  turn(brown,[[8,4,.45],[above(foot,-20),4.6,1.08],[foot,5,1.18],
    [above(foot,3),3,.82],[above(foot,5),-.2,.44]],56);
  turn(teal,[[20,4,.64],[24,5.5,.8],[above(foot,-16),6,1.09],[above(foot,-13),5,.82]],56);
  molding(above(foot,-12),6.2,5.8,gold,56);
  stitchBand(above(foot,-4),5,43);
  turn(gold,[[0,-32,.5],[0,-4,.95],[2,2,1.26],[6,6,1.1],[10,7,.72],
    [18,7,.91],[22,5,1.31],[23,3,.59]],56);
  molding(()=>18,7.3,4.7,shine,56);
  turn(bronze,[[1,-44,.6],[1,-32,.78],[0,-31,1]],48);
  grid(dark,40,1,(u,v)=>V(sin(u*tau)*40*v,1,cos(u*tau)*36*v),.64,true);
  grid(dark,40,1,(u,v)=>V(sin(u*tau)*49*(1-v),11,cos(u*tau)*42*(1-v)),.35,true);

  function stud(a,y,e,size) {
    ball(bronze,around(a,y,e),size+1,size+1,size+1,9,4);
    ball(shine,around(a,y,e+1.7),size,size,size,9,5);
  }
  for (let i=0;i<12;i++) {
    const a=i*PI/6;
    if (i%6!==0) stud(a,lip(a)-11,11.2,2.2);
    if (i%3!==0) stud(a,33,5,2.4);
  }
  for(const sign of [-1,1]) {
    const a=sign*1.31;
    tube(brown,sample(12,t=>around(a,mix(69,396,t),.15)),2.4,8);
    for (let i=0;i<41;i++) stitch(sample(2,t=>around(a,71+(i+t*.61)*7.9,2.2+sin(PI*t)*.68)));
  }

  // Fit small chased and carved pieces to curved surfaces. Subdivide broad
  // faces across the bend so their centers cannot disappear inside the hide.
  function relief(mat,outline,place,base,depth,bevel=.6,span=17) {
    const shape=new THREE.Shape();
    shape.moveTo(...outline[0]);
    for(const p of outline.slice(1)) {
      if (p.length===2) shape.lineTo(...p);
      if (p.length===4) shape.quadraticCurveTo(...p);
      if (p.length===6) shape.bezierCurveTo(...p);
    }
    shape.closePath();
    const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,
      bevelEnabled:bevel>0,bevelSegments:1,curveSegments:4});
    const position = geo.getAttribute('position');
    const b=bucket(mat);
    function tri(a,c,d) {
      const spanAC=abs(a.x-c.x), spanCD=abs(c.x-d.x), spanDA=abs(d.x-a.x);
      const longest=Math.max(spanAC,spanCD,spanDA);
      if (longest>span) {
        if (longest===spanCD) [a,c,d]=[c,d,a];
        else if (longest===spanDA) [a,c,d]=[d,a,c];
        const mid=a.clone().lerp(c,.5);
        tri(a,mid,d);
        tri(mid,c,d);
      } else {
        const k=b.p.length/3;
        for(const p of [a,c,d]) {
          const shade=.65+.39*sat((p.z+.15)/(depth+.15))+.085*sin(p.y*.031+p.x*.027);
          vertex(b,place(p.x,p.y,base+p.z),shade,p.x*.008+.5,p.y*.006+.5);
        }
        b.ix.push(k,k+1,k+2);
      }
    }
    for(let i=0;i<position.count;i+=3) tri(V().fromBufferAttribute(position,i),
      V().fromBufferAttribute(position,i+1),V().fromBufferAttribute(position,i+2));
    geo.dispose();
  }
  const crest = (x,y,h) => V(x,394+y,rz(394+y)+h-x*x/206);
  function bezel(mat,profile) {
    grid(mat,52,profile.length-1,(u,v,i,j)=>{
      const [r,h]=profile[j], x=r*cos(tau*u);
      return crest(x,r*sin(tau*u),h);
    },(u,v,i,j)=>(profile[j][2]??1)*(.97+.04*sin(15*u)),true);
  }
  bezel(bronze,[[55,-16,.56],[58,5,.63],[58,10,.82],[56,13,1],[48,13,.65]]);
  bezel(gold,[[56.6,8,.53],[57.6,12,1.17],[55,15,1.21],[51.5,15,.85],[49,13,.59]]);
  bezel(shine,[[51,13],[50,16],[49,16.2],[47.7,13.5,.8]]);
  bezel(enamel,[[50,12,.65],[42,13.3,1.15],[31,13.5,1.3],[19,13.8,1.21],[7,14,1],[.01,14,1]]);
  for(let i=0;i<20;i++) {
    const a=i*PI/10;
    const p=crest(53.58*cos(a),53.58*sin(a),15.03);
    if(i%5===0) ball(gem,p,2.45,2.45,1.74);
    else ball(bronze,p,1.16,1.16,.72,6,4);
  }
  // The raptor is built as overlapping inlays. The turquoise iris sits under
  // a raised brow, with a sickle of dark enamel continuing down the cheek.
  const head = [[-29,13],[-21,38,0,40],[23,43,42,24],[29,25],
    [41,14,47,7],[32,10],[39,-4,48,-10],[28,-6],[35,-20,41,-24],
    [18,-17],[20,-27,26,-36],[4,-26],[1,-44],[-12,-31,-15,-17],
    [-20,-24],[-24,-17,-21,-7],[-29,-4]];
  relief(bronze,head,crest,13,2.5,2.2);
  relief(shell,head,crest,16,2.3,1.05);
  relief(pearl,[[-19,-7],[-10,-4],[4,-13,15,-15],[6,-16],[9,-24,15,-28],
    [1,-23],[-1,-37],[-10,-26,-13,-14],[-18,-20]],crest,18.3,1.65,.65);
  relief(pearl,[[1,12],[27,15],[41,9],[26,9],[33,-1,41,-6],
    [17,-1],[28,-15,33,-19],[6,-10],[0,3]],crest,18.5,1.75,.8);
  relief(enamel,[[-25,15],[-7,17,20,24],[15,18],[28,16],[13,13,8,7],[19,5],
    [5,0,-1,2],[0,-5,7,-12],[-14,-4,-17,3],[-21,-5],[-24,3]],crest,20,1,.65);
  relief(shell,[[-26,15],[-17,36,1,38],[23,39,39,26],[18,28],[27,22],
    [5,23,-20,10]],crest,20.25,1.9,.86);
  relief(pearl,[[-26,14],[-19,32,1,37],[17,37,33,29],[15,31],[19,26],
    [8,28,-7,20],[-19,14]],crest,22.6,1.55,.85);
  relief(gold,[[-35,-6],[-22,-11,-17,-2],[-26,5],[-38,1]],crest,17,3,1);
  relief(jet,[[-20,13],[-34,14,-45,4],[-54,-5,-43,-21],[-42,-12,-38,-9],
    [-32,-3,-27,-4],[-20,0]],crest,20.5,1.4,1.32);
  relief(gold,[[-20,13],[-33,13,-43,4],[-48,0,-47,-9],
    [-42,-4,-32,-3],[-22,-2,-19,3]],crest,22.4,2.6,1.05);
  relief(shine,[[-22,12],[-38,10,-44,3],[-35,7,-23,7]],crest,25,1,.44);
  ball(bronze,crest(-30,3.5,26.25),3.5,1.5,1.05);
  ball(jet,crest(-10,9.8,22.8),9.7,8.05,2.6,16,8);
  ball(gem,crest(-10.6,9.4,24.5),6.3,5.88,3.25,16,8);
  ball(jet,crest(-12,9.6,26.7),3.1,4.03,1.61,12,7);
  ball(pearl,crest(-13.5,10.8,28),1.36,1.38,.9,8,5);
  relief(pearl,[[-25,15],[0,21,20,29],[11,23],[-12,13,-21,10]],crest,24.8,2.5,.85);
  relief(shine,[[0,19],[17,24],[9,20],[0,18]],crest,23.7,1.15,.48);

  // Swept feather mounts continue around to the back of the collar.
  for (const back of [0,PI]) {
    const mount = (x,h,e) => around(back+x/84,h,e);
    for(const sign of [-1,1]) {
      for (let i=0;i<3;i++) {
        const plume = [[sign*(38+i*9),-11],[sign*76,-1,sign*(122-i*7),1],
          [sign*(98-i*6),-9,sign*79,-11],[sign*(55+i*6),-13],[sign*(34+i*8),-17]];
        const project = (x,h,e)=>{
          const a=back+x/85;
          return around(a,lip(a)-30-i*15+h,e);
        };
        relief(i===0?shine:gold,plume,project,6.76,1.81,.59,13);
      }
    }
    const jewel=(x,h,e)=>around(back+x/60,h,e);
    relief(bronze,[[0,85],[21,55],[0,23],[-21,55]],jewel,4.8,3,.88);
    relief(gold,[[0,82],[18,55],[0,26],[-18,55]],jewel,7.8,1.9,.85);
    relief(enamel,[[0,73],[12,55],[0,36],[-12,55]],jewel,9.6,1.4,.57);
    const cuts=[[0,13],[-8,0],[0,-13],[8,0],[0,13]];
    for(let k=0;k<4;k++){
      grid(gem,1,2,(u,v,i)=>{
        const [x,h]=cuts[k+i];
        return jewel(x*(1-.974*v),55+h*(1-.974*v),11.1+4.8*sqrt(v));
      },[1.24,.66,.56,1][k]);
    }
    const seal=(x,h,e)=>around(back+x/67,h,e);
    relief(bronze,[[0,281],[7,261],[0,247],[-7,261]],seal,0,1.2,.67);
    relief(gold,[[0,278],[5,261],[0,250],[-5,261]],seal,1.12,1.1,.46);
    relief(enamel,[[0,271],[2.6,261],[0,255],[-2.6,261]],seal,2.29,.61,.24);
    ball(shine,seal(0,261,2.75),1.72);
    relief(shine,[[0,351],[8,339],[0,323],[-8,339]],mount,7.1,1.8,.54);
    relief(enamel,[[0,346],[4,339],[0,331],[-4,339]],mount,9.1,1.2,.24);
    if (back) {
      relief(gold,[[0,465],[30,409],[0,350],[-30,409]],mount,6.7,2,.85);
      relief(enamel,[[0,456],[22,409],[0,361],[-22,409]],mount,9,1,.65);
      relief(shine,[[0,442],[13,401],[0,411],[-13,401]],mount,10.3,1.5,.4);
      relief(gem,[[0,404],[6,397],[0,377],[-6,397]],mount,10.3,1.6,.4);
    }
  }

  // Suspended strap. The rolled edge, stitches, buckle, keeper and tongue
  // share a moving frame on the leather so the hardware follows its twist.
  const spine = new THREE.CatmullRomCurve3([
    V(120,426,52),V(158,434,65),V(211,420,82),V(252,364,91),
    V(265,275,70),V(257,211,50),V(228,146,33),V(182,94,23),
    V(132,65,23),V(98,58,35)
  ]);
  const length=spine.getLength(), frames=new Map();
  function belt(t,w,e) {
    if(!frames.has(t)) {
      const tangent=spine.getTangentAt(t);
      const width=tangent.clone().cross(V(0,0,1)).normalize();
      width.applyAxisAngle(tangent,.22*sin(t*tau)-.32*sin(t*PI*3)+.1*sin(t*PI*5));
      frames.set(t,[spine.getPointAt(t),width,width.clone().cross(tangent)]);
    }
    const [p,b,n]=frames.get(t);
    return p.clone().addScaledVector(b,w).addScaledVector(n,e);
  }
  function strapPanel(from,to,width,offset,steps,mat) {
    const profile=[[-1,-2,.62],[-1,1,.54],[-.94,2.4,.83],[-.82,2.7,.9],
      [-.69,2.85,.66],[-.635,3.3,1.23],[0,3.8,1],[.635,3.3,1.18],
      [.69,2.85,.68],[.82,2.7,.94],[.94,2.4,.9],[1,1,.62],
      [1,-2,.55],[.92,-2.6,.59],[.84,-2.88,.62],[.71,-2.76,.46],[.65,-3,.8],
      [0,-3.35,.85],[-.65,-3,.8],[-.71,-2.76,.46],[-.84,-2.88,.62],[-.92,-2.6,.71],[-1,-2,.62]];
    grid(mat,profile.length-1,steps,(u,v,i)=>{
      const t=mix(from,to,v);
      return belt(t,profile[i][0]*width(v),offset(v)+profile[i][1]);
    },(u,v,i)=>profile[i][2]*(.93+.072*cos(46*v+3*u)+.056*sin(29*u+8*v)));
    for(const sign of [-1,1]) {
      const count=Math.floor(length*(to-from)/8);
      for(let i=0;i<count;i++) {
        stitch(sample(2,q=>{
          const v=(i+.19+.62*q)/count;
          return belt(mix(from,to,v),sign*width(v)*.828,offset(v)+2.72+sin(q*PI)*.7);
        }),.82);
        if(from===0) stitch(sample(2,q=>{
          const v=(i+.19+.62*q)/count;
          return belt(v,sign*width(v)*.82,-2.8-sin(q*PI)*.58);
        }),.74);
      }
    }
  }
  strapPanel(0,1,t=>14+4.4*smooth(t*9)*smooth((1-t)*9),t=>0,64,leather);
  const buckle=.425;
  const clasp=(u,v,h)=>belt(buckle+v/length,u,h);
  const tongueWidth = t=>15.4-14*smooth((t-.85)/.16);
  strapPanel(buckle,.663,tongueWidth,t=>6+1.5*pow(t,5),25,brown);
  // Rounded end grain on the turned-back leather point.
  tube(brown,[belt(.663,-1,5.6),belt(.663,1,9.3)],1.6,8);
  for(const t of [.334,.37,.407,.455,.493,.57,.608]) {
    const height=t<buckle?3.91:10.31;
    const oval = (u,r,z)=>belt(t+r*sin(tau*u)*1.32/length,r*cos(tau*u),height+z);
    grid(bronze,12,1,(u,v)=>oval(u,2.65*(1-v),.27),.45,true);
    const rim=[[3.1,-.22],[2.83,.66],[2.27,.77],[1.97,.17]];
    grid(gold,12,3,(u,v,i,j)=>oval(u,...rim[j]),.91,true);
  }
  const loop=[];
  for(let i=0;i<4;i++) {
    const a=i*PI*.5;
    const x=15.8*Math.sign(cos(a+PI/4)), y=15*Math.sign(sin(a+PI/4));
    for(let k=0;k<=5;k++) loop.push(clasp(x+7*cos(a+k*PI/10),y+7*sin(a+k*PI/10),11.6));
  }
  tube(gold,[...loop,loop[0]],4.45,10);
  tube(shine,[clasp(-15,22,11.6),clasp(-13,22,11.6),clasp(13,22,11.6),clasp(15,22,11.6)],
    t=>t===0||t===1?4.46:5.15,12);
  tube(gold,[clasp(-23,0,10.5),clasp(23,0,10.5)],3.16,9);
  tube(shine,[clasp(0,-3,8.5),clasp(0,-1,14),clasp(0,7,15.6),clasp(0,20,16),
    clasp(0,24,15)],t=>3.1-t*1.3,8);
  ball(shine,clasp(0,0,13.9),4.2,4,3.5);
  // Leather keeper encloses both layers.
  const keeper=[[-21,-3],[-21,7],[-19,12],[-16,13],[0,13.5],[16,13],
    [19,12],[21,7],[21,-3],[18,-6],[-18,-6],[-21,-3]];
  grid(teal,keeper.length-1,4,(u,v,i,j)=>belt(.531+(v-.5)*17/length,
    keeper[i][0],keeper[i][1]+[0,.88,1.17,.88,0][j]),(u,v)=>.73+.42*sin(v*PI));
  for (const sign of [-1,1]) {
    tube(gold,keeper.map(([w,h])=>belt(.531+sign*8/length,w,h)),1.37,6);
    const t=sign===1?.058:.94;
    tube(brown,sample(8,s=>belt(t,mix(-16,16,s),3.2+sin(PI*s)*.8)),2,7);
    ball(bronze,belt(t,0,3.8),5.7);
    ball(shine,belt(t,0,6.55),4.44);
  }
  for (const high of [true,false]) {
    const [x,y,z]=high?[100,426,47]:[78,58,30];
    tube(gold,sample(32,t=>V(x+20*cos(tau*t),y+20*sin(tau*t),z)),4.4,10);
    // A folded tab turns over the inner edge of each ring.
    const tab=(t,w,e)=>{
      const a=mix(.48,.92,t), p=around(a,y,high?10:9);
      const h=smooth((t-.47)*1.9);
      p.x=mix(p.x,x-20,h)+e*sin(a)*(1-h);
      p.y+=w;
      p.z=mix(p.z,z+5,h)+e*mix(cos(a),1,h);
      return p;
    };
    const section=[[1.5,-.94],[3.2,-.82],[3.85,0],[3.2,.82],[1.5,.94],[-2.5,.94],
      [-3.5,.77],[-3.5,-.77],[-2.5,-.94],[1.5,-.94]];
    grid(brown,section.length-1,10,(u,v,i)=>tab(v,-section[i][1]*(12+2*sin(PI*v)),section[i][0]));
    for (const side of [-1,1]) {
      for(let i=0;i<5;i++) stitch(sample(2,t=>tab((i+.58*t)/5,side*9,3.3+.8*sin(PI*t))));
      ball(gold,tab(.26,side*5.6,3.3),3.85);
      ball(shine,tab(.26,side*5.6,5.5),2.4);
    }
    for(const q of [-1,1]) {
      const anchor=q===1?x+20:x-20;
      grid(leather,9,1,(u,v)=>{
        const a=PI*u;
        return V(anchor+sin(a)*7*(-q),y-q*mix(-12,12,v),z+cos(a)*7);
      },(u,v)=>.7+.25*cos(PI*u));
      // Return on the underside locks the leather fold into the main strap.
      if (q===1) {
        grid(brown,4,5,(u,v)=>{
          const t=high?v*.095:1-v*.095;
          const p=belt(t,(u-.5)*26*(high?-1:1),-5.66);
          p.z=mix(z-7,p.z,smooth(v*3));
          return p;
        },(u,v)=>.88+.07*cos(u*PI));
        const t=high?.058:.94;
        ball(gold,belt(t,0,-5.66),4.1);
      }
    }
  }

  // A tightly packed, splayed bundle. The feathers curve around each shaft
  // with cut barbs, a cream signal bar, and contrasting silk whipping.
  const arrows=[
    [-100,756,-27,0],[-49,786,-64,1],[6,765,-65,0],[62,782,-47,1],[109,734,-8,0],
    [-66,703,29,1],[-11,738,47,0],[45,692,56,1],[94,725,31,0]
  ];
  arrows.forEach(([x,y,z,red],id)=>{
    const end=V(x,y,z), foot=V(x*.033,19,z*.055);
    const axis=end.clone().sub(foot).normalize();
    const right=axis.clone().cross(V(0,0,1)).normalize(), forward=right.clone().cross(axis);
    const local=(x,y,z)=>end.clone().addScaledVector(right,x).addScaledVector(axis,y).addScaledVector(forward,z);
    function lathe(mat,profile,n=10) {
      grid(mat,n,profile.length-1,(u,v,i,j)=>{
        const [h,r]=profile[j];
        return local(r*sin(tau*u),h,r*cos(tau*u));
      },(u,v,i,j)=>(profile[j][2]??1)*(.95+.07*sin(3*u*tau+id)),true);
    }
    const dye = red ? crimson : teal;
    const len=end.distanceTo(foot), vaneLength=120+4*sin(id*4.5);
    const start=-30-vaneLength;
    lathe(shaft,[[-len,3.35,.3],[480-y,4.25,.29],[505-y,4.28,.6],[528-y,4.31,.95],
      [start-10,4.32,1.08],[-24,4.5,1.18]]);
    for(const [low,high] of [[start-15,start+1],[-31,-13]]) {
      lathe(dye,[[low-1,4.2,.48],[low+1,4.96,.85],[high-1,5.02,1.12],[high+1,4.35,.68]]);
      for(const h of [low+2,high-3.9]) lathe(shine,[[h,4.94],[h+.6,5.2],[h+1.93,5.23],[h+2.3,4.94]],9);
      tube(dye,sample(30,t=>local(4.94*sin(t*tau*3),mix(low+4,high-4,t),4.94*cos(t*tau*3))),.49,4,1.45);
    }
    lathe(bronze,[[start-22,4.22],[start-21,4.52],[start-18,4.53],[start-17,4.22]]);
    relief(pearl,[[-4,-15],[-5.4,-4],[-4.6,-.2],[-2.6,0],[-2.1,-7],
      [0,-10,2.1,-7],[2.6,0],[4.5,-.2],[5.4,-4],[4,-15]],
      (x,y,z)=>local(x,y,z),-2.35,4.7,.83);
    const hue=C(red?0xf34527:0x00b4b3), tip=C(red?0xff9953:0x6df0db);
    const black=C(red?0x651f30:0x103753), buff=C(0xffe5a4);
    const bands=[
      [0,.04,black],[.065,.18,hue],[.17,.37,hue],[.268,.56,hue],[.28,.37,hue],
      [.296,.59,hue],[.41,.72,hue],[.423,.58,hue],[.43,.73,hue],[.51,.81,hue],
      [.52,.82,black],[.558,.84,black],[.568,.85,buff],[.686,.93,buff],[.698,.94,black],
      [.746,.97,black],[.755,.97,hue],[.817,.98,hue],[.836,.75,hue],[.846,1,hue],[.927,1,hue],
      [.956,.98,hue],[.98,.93,tip],[1,.83,tip]
    ];
    for(let k=0;k<3;k++) {
      const a=(k*tau/3)+.45*sin(id*5.8)+id*.72;
      grid(feather,3,bands.length-1,(u,v,i,j)=>{
        const [t,w]=bands[j];
        const theta=a+.19*t+.29*u*u;
        const h=start+(vaneLength-9)*t+u*(3+17*t*t)-3.91*sin(PI*u)*t;
        const r=3.97+u*w*(18.85+1.15*sin(id));
        return local(sin(theta)*r,h,cos(theta)*r);
      },(u,v,i,j)=>{
        const color=bands[j][2];
        return color.clone().lerp(tip,color===hue?.38*u*u:0)
          .multiplyScalar((.41+.76*sqrt(u))*(.97+.059*sin(4*j+i)));
      },false,(u,v,i,j)=>[u,bands[j][0]]);
      tube(thread,sample(4,t=>local(sin(a+.19*t)*4.51,start+t*vaneLength,cos(a+.19*t)*4.51)),.59,4);
    }
  });

  for (const [mat,b] of batches) {
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(b.t,2));
    geometry.setIndex(b.ix);
    geometry.computeVertexNormals();
    const normals=geometry.getAttribute('normal');
    for(let i=0;i<b.seams.length;i+=2) {
      const a=b.seams[i], c=b.seams[i+1];
      const normal=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,c)).normalize();
      normals.setXYZ(a,normal.x,normal.y,normal.z);
      normals.setXYZ(c,normal.x,normal.y,normal.z);
    }
    const mesh = new THREE.Mesh(geometry,mat);
    mesh.name = mat.name;
    root.add(mesh);
  }
  root.scale.setScalar(.001);
  root.rotation.z = -.55;
  return root;
}
