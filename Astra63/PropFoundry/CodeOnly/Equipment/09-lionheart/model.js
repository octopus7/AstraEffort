import * as THREE from 'three';

// The Lionheart • chased gilt, cobalt lacquer and saddle leather.
// All workshop measurements below are in centimetres, relative to the curved face.
export const view = [0.292, 0.182, 1];

export function createProp() {
  const shield = new THREE.Group();
  shield.name = 'The Lionheart';
  const PI = Math.PI, tau = PI * 2, {sin,cos,sqrt,pow,hypot} = Math;
  let seed = 90675;
  const rng = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const mix = (a,b,t) => a+(b-a)*t;
  const lerp = (a,b,t) => a.map((v,i)=>mix(v,b[i],t));
  const cubic = ([a,b,c,d],t) => a.map((n,i)=>n*(1-t)**3 + 3*b[i]*t*(1-t)**2 + 3*c[i]*t*t*(1-t) + d[i]*t**3);
  const curve = (p,n) => Array.from({length:n+1},(_,i)=>cubic(p,i/n));
  const signed = (p,s) => p.map(([x,...v])=>[x*s,...v]);
  const mirror = p => [...p,...signed(p.slice(1,-1).reverse(),-1)];
  const loop = (x,y,a,b,n=32,phase=0) => Array.from({length:n},(_,i)=>[x+a*sin(i*tau/n+phase),y+b*cos(i*tau/n+phase)]);
  const diamond = (x,y,a,b) => [[x,y+b],[x+a,y],[x,y-b],[x-a,y]];
  const convexity = (x,y) => 5.2 - 0.00505*x*x - 0.00089*(y-4)**2;
  const polygonArea = p => p.reduce((sum,[x,y],i)=>sum+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0);
  function inset(p,w) {
    const n = p.length, k = polygonArea(p)>0 ? -w : w;
    return p.map(([x,y,...etc],i)=>{
      let [x1,y1]=p[(i+n-1)%n], [x2,y2]=p[(i+1)%n];
      const l = hypot(x-x1,y-y1), r = hypot(x2-x,y2-y);
      const ax = (y-y1)/l, ay = (x1-x)/l, bx = (y2-y)/r, by = (x-x2)/r;
      const f = k / Math.max(0.25,1+ax*bx+ay*by);
      return [x+(ax+bx)*f,y+(ay+by)*f,...etc];
    });
  }

  // Restrained burnishing, polish streaks and tool marks painted directly on the metal.
  function paint(layer) {
    if (typeof document === 'undefined') return null;
    const board = layer !== 'hammer';
    const canvas = document.createElement('canvas');
    const W = canvas.width = board ? 1080 : 512;
    const H = canvas.height = board ? 1440 : 512;
    const c = canvas.getContext('2d');
    c.fillStyle = '#f4f4f4';
    c.fillRect(0,0,W,H);
    if (layer==='cobalt') {
      c.save();
      c.translate(W/2,H/2-85);
      const sky = c.createRadialGradient(-60,-100,50,0,0,640);
      sky.addColorStop(0,'#216aa0'); sky.addColorStop(0.4,'#1b5f9e');
      sky.addColorStop(0.66,'#164b87'); sky.addColorStop(0.89,'#122c59');
      sky.addColorStop(1,'#101f43');
      c.fillStyle = sky; c.fillRect(-W,-H,W*2,H*2);
      for(let i=0;i<32;i++){
        c.rotate(tau/32);
        c.fillStyle = 'rgba(118,208,236,0.085)';
        c.beginPath(); c.moveTo(0,0); c.lineTo(-34,-860); c.lineTo(34,-860); c.fill();
        c.fillStyle = 'rgba(117,192,244,0.13)'; c.fillRect(-1,-860,2,860);
      }
      c.scale(1,1.17);
      for(const r of [298,304,315,386,392,469]){
        c.beginPath(); c.arc(0,0,r,0,tau); c.strokeStyle='rgba(135,202,227,0.19)';
        c.lineWidth = r===304 ? 3 : 1; c.stroke();
      }
      c.restore();
    }
    if(layer==='walnut'){
      c.fillStyle = '#693923'; c.fillRect(0,0,W,H);
      for(let i=-6;i<=6;i++){
        const ox = W/2+120*(i-0.5);
        const g = c.createLinearGradient(ox,0,ox+120,0);
        g.addColorStop(0,'#231516'); g.addColorStop(0.025,'#4a2317');
        g.addColorStop(0.05,'#8e5031'); g.addColorStop(0.17,'#77412b');
        g.addColorStop(0.8,'#693424'); g.addColorStop(0.97,'#592f1e');
        g.addColorStop(1,'#1f1513');
        c.fillStyle=g; c.fillRect(ox,0,120,H);
        for(let k=0;k<98;k++){
          const x=ox+4+rng()*112,y=rng()*H,dx=rng()*23-11;
          c.beginPath(); c.moveTo(x, y-500);
          c.bezierCurveTo(x+dx*2, y-80,x-dx*1.5,y-50,x,y+490);
          c.lineWidth=rng()*2+0.4;
          c.strokeStyle=rng()<0.48?'rgba(225,147,78,0.115)':'rgba(32,12,15,0.17)';
          c.stroke();
        }
      }
    }
    // Slivers of broken grain instead of high-frequency white noise.
    const count = board ? 7000 : 2400;
    for(let i=0;i<count;i++){
      const x=rng()*W,y=rng()*H,a=(i%4?0.68:rng()*tau)+rng()*0.29;
      const length = (0.04+rng()**4)*(board?74:44);
      const scatter = rng()*1.5;
      c.lineWidth = i%9 ? 0.5+scatter : 2+scatter*4;
      c.strokeStyle = (i%2 ? 'rgba(54,27,15,' : 'rgba(243,238,211,')+(i%13===0?0.18:0.047)+')';
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+cos(a)*length,y+sin(a)*length); c.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 4;
    texture.name = layer;
    return texture;
  }
  const hammer = paint('hammer');
  const metal = (name,col,met=.5,rough=.4,map=hammer) => new THREE.MeshStandardMaterial({
    name, color:col, metalness:met, roughness:rough, map, vertexColors:true, side:THREE.DoubleSide
  });
  const gold = metal('Sun-worn royal gold',0xf5b951,.65,.34);
  const gleam = metal('Polished high points of the chasing',0xffdc85,.63,.30);
  const wheat = metal('Ivory gold on the lion',0xffdb89,.45,.36);
  const amber = metal('Honey gold mane',0xe38525,.53,.37);
  const russet = metal('Burnt orange gold recesses',0xb85b20,.54,.45);
  const bronze = metal('Oxidised bronze armature',0x6c331d,.50,.45);
  const black = metal('Smoked niello',0x291826,.32,.42);
  const rim = metal('Blued steel edge',0x21364d,.58,.4);
  const ivory = metal('Old ivory fangs',0xffefd0,.13,.34);
  const eye = metal('Liquid turquoise vitreous eyes',0x23eada,.22,.20,null);
  eye.emissive.setHex(0x088579); eye.emissiveIntensity=.8;
  const gem = metal('Pomegranate spinel',0xde1840,.29,.22,null);
  gem.emissive.setHex(0x78051a); gem.emissiveIntensity=.28; gem.flatShading=true;
  const tongue = metal('Vermilion enamel tongue',0xc72b31,.23,.34);
  const blue = metal('Royal cobalt sunburst lacquer',0xffffff,.23,.41,paint('cobalt'));
  const wood = metal('Figured dark walnut back',0xffffff,.03,.6,paint('walnut'));
  const cordovan = metal('Oxblood bridle leather',0x903926,.05,.51);
  const leather = metal('Oiled strap edges',0x452322,.07,.55);
  const hide = metal('Burnished tan leather',0xb6562f,.07,.52);
  const thread = metal('Waxed flax stitches',0xe3b974,.05,.64);

  // Join indexed patches by finish. A point carries x, y, relief depth and paint value.
  const parts = new Map();
  function patch(m,rows,closed=false,reverse=false,wrap=false) {
    if(!parts.has(m)) parts.set(m,{p:[],c:[],u:[],i:[]});
    const a = parts.get(m), L = rows[0].length, R = rows.length;
    const board = m===blue || m===wood;
    let first;
    const indices=rows.map(row=>row.map(([x,y,h,v=1],i)=>{
      if (!i) first=a.p.length/3;
      else if(Math.abs(x-row[0][0])+Math.abs(y-row[0][1])+Math.abs(h-row[0][2]) < 1e-6) return first;
      const z = h+convexity(x,y);
      a.p.push(x,y,z);
      a.c.push(v,v,v);
      if(board) a.u.push(x/90+.5,y/120+.5);
      else a.u.push((x+z*.31)/31,(y-z*.45)/31);
      return a.p.length/3-1;
    }));
    const tri=(u,v,w)=>{
      if(u===v || v===w || w===u) return;
      if(reverse) a.i.push(u,w,v);
      else a.i.push(u,v,w);
    };
    for(let j=0;j<R-(wrap?0:1);j++) for(let i=0;i<L-(closed?0:1);i++){
      const b=indices[j],d=indices[(j+1)%R],k=(i+1)%L;
      tri(b[i],b[k],d[i]); tri(d[i],b[k],d[k]);
    }
  }
  function band(m,p,profile,back=false) {
    patch(m,profile.map(([r,z,v=1])=>inset(p,r).map(([x,y,h=0])=>[x,y,z+h,v])),true,(polygonArea(p)<0)!==back);
  }
  function bulb(m,c,p,borderZ,profile,back=false) {
    const [x,y,z] = c;
    const rows = profile.map(([r,height,v=1])=>p.map(([a,b,h=borderZ])=>[mix(x,a,r),mix(y,b,r),mix(h,z,height),v]));
    patch(m,rows,true,(polygonArea(p)<0)!==back);
  }
  const dome = [[1,0,.55],[.94,.37,.85],[.78,.70,.98],[.52,.91,1.05],[.23,.988,1.025],[0,1,1]];
  const cab = [[1,0,.61],[.96,.30,.8],[.83,.76,1.05],[.64,.9,1],[0,1,1]];
  function stud(x,y,z,r,m=gleam,back=false,n=12) {
    const s=back?-1:1;
    bulb(m,[x,y,z+s*r*.65],loop(x,y,r,r,n),z,dome,back);
  }
  // Fluted, tapered rails for ornamental carving and leather seams.
  function tube(m,points,radius,sides=7) {
    const rows = points.map(([x,y,z],i)=>{
      const a=points[Math.max(0,i-1)], b=points[Math.min(points.length-1,i+1)];
      let D = new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      const H = Math.abs(D.z)>.96 ? new THREE.Vector3(0,1,0) : new THREE.Vector3(0,0,1);
      const U = new THREE.Vector3().crossVectors(D,H).normalize(), V = new THREE.Vector3().crossVectors(D,U);
      const r = typeof radius==='number'? radius : radius(i/(points.length-1));
      return Array.from({length:sides},(_,j)=>{
        const a = cos(tau*j/sides)*r, b = sin(tau*j/sides)*r;
        return [x+a*U.x+b*V.x, y+a*U.y+b*V.y,z+a*U.z+b*V.z];
      });
    });
    patch(m,rows,true);
  }
  const stroke = (m,p,r=0.18,n=10) => tube(m,curve(p,n), t=>Math.max(.012,pow(sin(t*PI),.6)*r));

  // Broad convex shield. The rim follows the exact offset of the escutcheon.
  const half = [[0,53],
    ...curve([[0,53],[12,47.3],[25,45.9],[33.8,45.9]],12).slice(1),
    [39.3,39.2],
    ...curve([[39.3,39.2],[39.3,-3.8],[31,-28.5],[0,-55]],34).slice(1)];
  const outline = mirror(half);
  function field(material,depth,rear) {
    const values = [[1,0,.32],[.973,0,.50],[.94,0,.78],[.90,0,.97]];
    for(let i=16;i>=0;i--) values.push([i/18,0,1]);
    bulb(material,[0,5,depth],inset(outline,2.8),depth,values,rear);
  }
  field(blue,0,false);
  field(wood,-3.65,true);
  band(bronze,outline,[[0,-3.8,.55],[0,.3,.8],[.76,.95],[3.6,.83],[4,-.5,.7]]);
  band(rim,outline,[[-.08,-3.46,.6],[-.25,-3,.92],[-.25,-.55],[-.11,-.16,.8]]);
  band(gold,outline,[[-.17,-.7,.63],[-.26,-.27,.84],[-.26,.64],[.11,1.24],[.61,1.35],[.86,1.08,.9],[1.04,1.08,.65],[1.23,1.26],[2.89,1.16,.94],[3.34,.7,.79],[3.34,.02,.52]]);
  band(gleam,outline,[[-.1,.99],[.14,1.36],[.57,1.4],[.69,1.31]]);
  band(amber,outline,[[3.72,-.11,.56],[3.75,.18],[3.92,.40],[4.11,.39],[4.34,.04,.80],[4.34,-.1,.6]]);
  band(gold,outline,[[4.91,.005],[5.02,.095],[5.14,.005]]);
  band(gold,outline,[[-.12,-2.94,.61],[-.23,-3.44,.75],[.28,-4.19],[2.55,-4.17],[2.97,-3.98],[3.19,-3.54,.62]],true);
  band(gleam,outline,[[.39,-4.17],[.62,-4.35],[.89,-4.16]],true);
  const rivetPath = inset(outline,2.1);
  for (const side of [-1,1]) {
    for(const i of [3,7,16,20,24,28,32,36,40]){
      const [a,y]=rivetPath[i],x=side*a;
      stud(x,y,1.17,.62,bronze);
      stud(x,y,1.30,.47,gleam);
      stud(x,y,-4.13,.52,bronze,true);
      stud(x,y,-4.26,.39,gleam,true);
    }
  }
  // Chipped lips expose the darker alloy below the gilding.
  const scarRows = [inset(outline,.17),inset(outline,.57),inset(outline,1.35),inset(outline,2.68)];
  for(let i=0;i<70;i++){
    const k = Math.floor(rng()*outline.length), l = (k+1)%outline.length;
    const t = .15+rng()*.59, w = .012+rng()*.07, d = rng()*.1;
    const deep = rng()<.37;
    const scar = (j,o,z)=>[...lerp(scarRows[j][k],scarRows[j][l],t+o),z];
    patch(bronze,[[scar(0,0,1.42),scar(0,w,1.42)],[scar(1,d,1.42),scar(1,d+w*.6,1.42)]]);
    if(deep){
      patch(russet,[[scar(2,0,1.29),scar(2,w,1.29)],[scar(3,d,1.21),scar(3,d+.001,1.21)]]);
    }
  }
  // Uneven diagonal sword nicks. A narrow burnished ridge catches light on one side.
  for(const [i,t,tilt,size] of [[5,.23,.32,.63],[18,.5,-.26,.45],[22,.36,.21,.42],[22,.59,.26,.27],
    [30,.45,-.25,.55],[34,.31,.27,.36],[39,.72,-.38,.49],[52,.21,.41,.44],
    [61,.7,-.34,.57],[64,.46,.3,.42],[65,.22,.23,.22],[72,.4,-.29,.51],[75,.5,.36,.39],
    [83,.45,-.27,.34],[88,.36,.26,.35]]){
    const gouge = (val,offset)=>[[.20,1.426],[.57,1.436],[1.04,1.119],[1.23,1.30],[1.66,1.27],[2.81,1.22],[3.16,.973]].map(([u,z])=>{
      const p=inset(outline,u), a=p[i],b=p[i+1];
      const l=hypot(b[0]-a[0],b[1]-a[1]);
      const k=t+tilt*(u-1.35)/2.6;
      const w=(.08+Math.max(0,1-u/3.2))*size/l;
      return [[...lerp(a,b,k+offset*w),z],[...lerp(a,b,k+val*w),z]];
    });
    patch(bronze,gouge(.58,0));
    patch(gleam,gouge(.85,.58));
  }

  // Bevel the ogees first, then cap the inset silhouette.
  function plate(m,p,z,h,b,back=false){
    const s=back?-1:1, bevel=Math.min(b, Math.abs(h-z)*.78);
    band(m,p,[[0,z,.46],[0,h-s*bevel,.70],[b*.26,h-s*bevel*.43,.89],[b,h,1.1]],back);
    const inner=inset(p,b);
    for (const triangle of THREE.ShapeUtils.triangulateShape(inner.map(([x,y])=>new THREE.Vector2(x,y)),[])){
      const [a,b,c]=triangle.map(i=>[inner[i][0],inner[i][1],h]);
      patch(m,[[a,b],[c,c]],false,(polygonArea([a,b,c])<0)!==back);
    }
  }
  function stone(x,y,z,w,h,depth){
    const bezel=diamond(x,y,w,h);
    band(bronze,bezel,[[0,z],[0,z+.23],[.22,z+.46],[.42,z+.26]]);
    band(gleam,bezel,[[.08,z+.19],[.20,z+.57],[.38,z+.67],[.5,z+.4]]);
    const corners = inset(bezel,.48);
    const girdle = corners.flatMap((p,i)=>[p,lerp(p,corners[(i+1)%4],.48)]);
    const table = girdle.map(([a,b],i)=>[mix(x,a,i%2?.62:.49)-w*.064,mix(y,b,i%2?.62:.49)+h*.071]);
    const base = girdle.map(([a,b])=>[a,b,z+.31,.54]);
    const edge = girdle.map(([a,b])=>[a,b,z+.76,.94]);
    patch(gem,[base,edge],true,true);
    for(let i=0;i<8;i++) {
      const j=(i+1)%8, v=[1.64,.84,.49,.33,.62,.94,2.57,1.36][i];
      patch(gem,[[[...girdle[i],z+.76,v],[...girdle[j],z+.76,v]],
        [[...table[i],z+depth,v*1.24],[...table[j],z+depth,v*.93]]],false,true);
    }
    bulb(gem,[x-w*.064,y+h*.071,z+depth+.07],table,z+depth,[[1,0,.98],[0,1,1.31]]);
    const gleamFace=[...lerp(girdle[6],girdle[7],.35),z+.785,1.32];
    patch(ivory,[[gleamFace,[...lerp(girdle[6],girdle[7],.54),z+.80,1.26]],
      [[...table[6],z+depth+.034,1.1],[...table[6],z+depth+.034,1.1]]],false,true);
  }
  function star(x,y,r){
    const p = [[0,1],[.15,.22],[.74,0],[.15,-.22],[0,-1],[-.15,-.22],[-.74,0],[-.15,.22]];
    bulb(gleam,[x,y,.41],p.map(([a,b])=>[x+r*a,y+r*b]),.04,[[1,0,.77],[0,1,1.2]]);
  }
  for(const s of [-1,1]){
    const shoulder = signed([[23.3,46.7],[33.79,46.21],[39.52,39.3],[39.18,28.4],
      [36.08,29.85],[34.1,35.3],[30.7,39.1],[25.1,43.1]],s);
    plate(gold,shoulder,.15,1.91,.48);
    band(gleam,shoulder,[[.51,1.93],[.65,2.07],[.82,1.92]]);
    stud(s*33.77,40.1,1.89,2.32,bronze,false,18);
    stud(s*33.77,40.1,2.38,1.93,gleam,false,12);
    stud(s*33.77,40.1,2.98,1.31,amber,false,8);
    stud(s*27.1,44.44,1.95,.44);
    stud(s*37.32,32.62,1.94,.44);
    star(22.8*s,34.65,2.3);
    star(30.37*s,19.8,1.58);
    star(27.26*s,.6,1.95);
    star(18.8*s,-20.2,1.65);
    star(10*s,-31.6,1.13);
  }
  const shoe = mirror([[0,-55.27],[8.78,-47.09],[8.44,-44.05],[5.32,-44.21],[0,-38.68]]);
  plate(gold,shoe,-.07,1.85,.53);
  band(gleam,shoe,[[.55,1.86],[.77,2.02],[.98,1.84]]);
  stone(0,-46,1.91,3.17,5.22,1.72);

  // Flamelike mane locks are carved between independent cubic rails. Each rib is
  // convex with a slightly offset keel, steep shadow side and incised return.
  function plume(m,s,left,right,lift,groove=false,steps=12) {
    const section = groove ?
      [[0,0,.14],[.055,.3,.4],[.19,.67,.89],[.41,.98,1.28],[.49,1,1.2],[.70,.76,.81],[.755,.56,.29],[.81,.64,1.13],[.94,.35,.67],[1,0,.16]] :
      [[0,0,.4],[.065,.32,.68],[.26,.80,1.03],[.44,1,1.14],[.57,.96,1.04],[.82,.60,.9],[.96,.24,.64],[1,0,.45]];
    const rows = [];
    for(let i=0;i<=steps;i++){
      const t=i/steps, a=cubic(left,t), b=cubic(right,t);
      const rise=lift*pow(Math.max(.001,sin(t*PI)),.59);
      rows.push(section.map(([u,h,v])=>{
        const [x,y,z]=lerp(a,b,u);
        return [s*x,y,z+h*rise,v*(.64+.36*sin(t*PI))];
      }));
    }
    const mrow=rows[Math.floor(steps/2)];
    const flip=polygonArea([mrow[0],mrow[7],rows[Math.floor(steps/2)+1][0]])<0;
    patch(m,rows,false,flip);
    if(groove && lift>3.5){
      const knife=[];
      for(let i=1;i<steps;i++){
        const t=i/steps, h=sin(t*PI), row=rows[i];
        const line = u=>{
          const [x,y,z]=lerp(row[2],row[3],u);
          return [x,y,z+.019,1.12];
        };
        knife.push([line(.78-h*.68),line(.78-h*.43)]);
      }
      patch(gold,knife,false,flip);
    }
    // The cavity side of each relief is closed down to the backing.
    for(const edge of [0,section.length-1]) {
      const border=rows.map(r=>r[edge]);
      patch(m,[border,border.map(([x,y,z])=>[x*.99,y,.055,.22])],false,edge===0?flip:!flip);
    }
  }
  const lion = mirror([[0,30.6],[9,29.9],[14,26.8],[20.3,25.6],[20.6,19.5],
    [24.4,14],[22.1,11],[23.2,6.35],[22.8,1],[20.67,-3],[21.1,-7.65],
    [17.2,-9.1],[15.53,-15.4],[10.4,-18.75],[7.8,-23.7],[4.8,-25.65],[0,-30.7]]);
  bulb(bronze,[0,6,5.6],lion.map(([x,y])=>[x*.89,y*.92]),.035,[[1,0,.56],[.965,.26,.84],[.88,.48,.97],[.7,.74,1],[.42,.90,1],[0,1,1]]);
  // Beard spike, followed by the long outer leaves of the mane.
  plume(amber,1,[[0,-6,4],[-9,-13,3],[-4.2,-27,1],[0,-34.4,.15]],
    [[0,-6,4],[9,-13,3],[4.2,-27,1],[0,-34.4,.15]],4.6,true,16);
  for(const s of [-1,1]){
    plume(amber,s,[[8.3,24,2.3],[16,35,1.8],[21.4,24.2,1.4],[25.25,25.3,.07]],
      [[8.3,24,2.3],[9.5,18,2.5],[19,18,1],[25.25,25.3,.07]],3.7,true);
    plume(amber,s,[[11,22,3],[18,26,2.7],[25.8,22.9,1.5],[26.85,14.2,.12]],
      [[11,22,3],[17,10.9,2.5],[23.1,19.9,2],[26.85,14.2,.12]],3.3,true);
    plume(gold,s,[[11.3,20,3.6],[25.4,19.2,2.5],[22.7,9.8,1.3],[27.1,7.08,.18]],
      [[11.3,20,3.6],[11.6,9.3,2.4],[19,5.1,1],[27.1,7.08,.18]],3.6,true);
    plume(amber,s,[[11.6,14.35,3.6],[27,11.6,1.8],[20.3,2.7,1.5],[25.8,-2.1,.12]],
      [[11.6,14.35,3.6],[11.8,5,3.5],[17.7,-.95,1.2],[25.8,-2.1,.12]],4.5,true);
    plume(gold,s,[[11,10.8,3.7],[23,5.9,2.65],[18.96,-6,1.9],[23,-9.3,.14]],
      [[11,10.8,3.7],[9,1,4],[13,-9.33,.84],[23,-9.3,.14]],3.9,true,15);
    plume(amber,s,[[7.4,4.2,4],[21,1.2,2.75],[14.8,-12.6,1.16],[19.1,-16.87,.19]],
      [[7.4,4.2,4],[9.1,-3.7,4],[9.83,-13.51,1],[19.1,-16.87,.19]],4.4,true,15);
    plume(gold,s,[[6.32,-1.3,4.4],[17.3,-4,2.3],[10.7,-19.6,1.42],[14.4,-21.7,.12]],
      [[6.32,-1.3,4.4],[3.8,-11,3.9],[6,-18.95,1.3],[14.4,-21.7,.12]],4.25,true,15);
    plume(amber,s,[[2.98,-6.58,4.8],[13.8,-10.4,3.3],[6.4,-22.5,1.7],[8.2,-27.55,.16]],
      [[2.98,-6.58,4.8],[4.5,-12.3,4.4],[.8,-19.6,2.6],[8.2,-27.55,.16]],4.2,true,15);
    // Shorter raised locks make a second, tighter ruff around the face.
    plume(gold,s,[[7.5,22.8,4.3],[18,23.2,4.3],[15.1,14.5,4.7],[22.8,13.5,2.66]],
      [[7.5,22.8,4.3],[9.6,16.15,5.7],[15.48,10.2,3.77],[22.8,13.5,2.66]],3.2);
    plume(amber,s,[[11.5,17.7,4.7],[17,16.9,5.2],[15.8,8.5,4.4],[21.9,6.2,2.7]],
      [[11.5,17.7,4.7],[9.6,12,5],[14.8,6.1,3.6],[21.9,6.2,2.7]],3.65,true);
    plume(gold,s,[[8.6,11.9,5.9],[14.75,13.6,5.7],[14.65,3.61,5.5],[19.5,.06,3.2]],
      [[8.6,11.9,5.9],[8.5,5.7,5.3],[12,1.2,4.1],[19.5,.06,3.2]],3.6,true);
    plume(amber,s,[[8.6,8.7,6.6],[13.95,8.4,6],[13.7,-3.3,5],[16.7,-6.16,3.4]],
      [[8.6,8.7,6.6],[6.66,1.84,7.01],[10.3,-4.63,5],[16.7,-6.16,3.4]],3.51,true);
    plume(gold,s,[[6,1.9,6.6],[12.6,.96,6.03],[10.9,-7.86,4.33],[12.26,-12.37,3.36]],
      [[6,1.9,6.6],[5.9,-6,6],[7.2,-9.1,4.4],[12.26,-12.37,3.36]],3.26);
    plume(gold,s,[[1.3,-8.6,6.2],[8.6,-6.94,5],[5,-15.93,5.07],[7.4,-19,3.7]],
      [[1.3,-8.6,6.2],[-.5,-11.3,6],[2.4,-16.1,4.6],[7.4,-19,3.7]],3.26);
  }
  plume(wheat,1,[[0,-7.3,5.6],[-6.7,-9.26,6],[-3,-19,4.33],[0,-23.83,3.23]],
    [[0,-7.3,5.6],[6.7,-9.26,6],[3,-19,4.33],[0,-23.83,3.23]],3.9,true);

  // Jaw, deep garnet mouth and the projecting teeth.
  const jaw = mirror([[0,4.2],[5.4,3.8],[8.5,1.33],[8.1,-3.5],[6.74,-9.17],[5,-12],[2.1,-13.3],[0,-13.7]]);
  bulb(amber,[0,-5.0,10.44],jaw,6.3,cab);
  const mouth=mirror([[0,2.3],[5.66,2.23],[7.55,.2],[7.24,-2.4],[5.38,-8.88],[4.15,-10.27],[0,-11]]);
  bulb(black,[0,-4.3,10.97],mouth,8.1,[[1,0,.5],[.94,.55,.73],[.84,.84,.72],[.6,.97,.85],[0,1,1]]);
  const velvet = mirror([[0,-5.99],[1.68,-5.5],[3.19,-6.1],[4.19,-8.1],[2.56,-9.79],[0,-10.26]]);
  bulb(tongue,[0,-7.93,11.75],velvet,10.63,dome);
  stroke(russet,[[0,-5.8,10.84],[0,-6.44,11.64],[0,-7,11.8],[0,-7.87,11.81]],.115,7);
  const fang=(s,path,r,up=false)=>{
    const sections=curve(path,11).map(([x,y,z],i)=>{
      const t=i/11, size=r*pow(1-t,.68)*(1+.47*sin(PI*t));
      return loop(0,0,size,size*.82,12).map(([a,b])=>[s*x+a,y,z+b,.76+t*.46]);
    });
    patch(ivory,sections,true,!up);
  };
  for(const s of [-1,1]){
    fang(s,[[5.68,.02,11.73],[5.76,-3.32,12.97],[5.26,-5.37,12.15],[3.61,-7.03,11.82]],1.18);
    fang(s,[[3.67,-10.08,10.7],[4.12,-9.23,11.08],[4.61,-8.2,11.76],[4.81,-6.8,11.69]],.86,true);
    plume(wheat,s,[[.02,-13.2,8.52],[6,-13.61,8.37],[6.35,-9.57,8.21],[7.17,-6.58,8.12]],
      [[.02,-13.2,8.52],[.4,-9.26,11.43],[4.28,-11.62,10.83],[7.17,-6.58,8.12]],1.94);
  }
  bulb(wheat,[0,-11.64,11.19],mirror([[0,-10.49],[2.18,-10.52],[3.11,-10.34],[2.43,-12.32],[0,-14.22]]),9.51,cab);

  // Ears, temples and chiselled cheekbones.
  const skull=mirror([[0,26.65],[6.05,26.64],[11.85,23.75],[14.15,19.04],[13.88,13.6],[12.98,8.07],[9.4,2.9],[5.8,-1],[0,-2.6]]);
  bulb(amber,[0,11,10.09],skull,3.92,dome);
  for(const s of [-1,1]){
    const ear=signed([[10.5,23.27],[12.75,26.8],[15.22,27.79],[18.29,27.51],
      [20.04,26.26],[20.52,24.35],[19.77,21.42],[17.48,19.47],[13.6,18.32]],s);
    bulb(gold,[s*15.36,23.36,7.39],ear,2.25,cab);
    const earWell=signed([[12.55,23.1],[15.45,26.03],[17.75,25.98],[18.68,24.51],
      [17.47,21.68],[15.37,20.5]],s);
    bulb(bronze,[s*15.75,23.37,7.72],earWell,5.78,cab);
    stroke(wheat,signed([[12.79,22.3,7.08],[17.04,28.24,7.54],[19.72,24.81,6.71],[17.85,22.07,6.56]],s),.55);
    plume(gold,s,[[8.7,8.4,7.38],[10.64,10.65,7.77],[13.77,14.4,7.23],[15.7,15.91,5.91]],
      [[8.7,8.4,7.38],[11.65,4.67,7.91],[14.96,11.49,6.66],[15.7,15.91,5.91]],2.16);
    plume(wheat,s,[[4.25,7.05,9.2],[9.79,9.49,9.4],[10.69,10.23,8.91],[13.57,12.39,7.57]],
      [[4.25,7.05,9.2],[9.47,-1.73,8.24],[11.68,4.31,7.65],[13.57,12.39,7.57]],1.9);
    plume(gold,s,[[1.22,12.13,8.76],[2.45,21.67,7.63],[7.45,21.56,6.27],[10.05,25.9,4.2]],
      [[1.22,12.13,8.76],[5.7,15.62,8.92],[12.78,17.65,6.07],[10.05,25.9,4.2]],2.4,true);
    plume(wheat,s,[[.15,13.4,9.79],[-.2,19.32,8.62],[.87,23.08,7.26],[5.74,25.96,5.62]],
      [[.15,13.4,9.79],[1.79,17.22,10.57],[5.96,19.84,7.48],[5.74,25.96,5.62]],1.86);
    const socket=signed([[1.85,12.78,9.75],[4.33,13.51,9.55],[10.45,15.67,7.9],[13.36,16.54,6.99],
      [11.42,12.55,7.75],[8.7,9.22,8.47],[6.22,8.63,9.19],[4.53,8.94,9.38],[2.18,7.8,9.53]],s);
    bulb(black,[s*6.62,11.68,11.12],socket,8.6,cab);
    stroke(gold,signed([[3.38,9.97,10.92],[6.44,7.88,10.83],[9.12,9.87,10.46],[11.93,14.08,8.91]],s),.42,13);
    const jewelEye=signed([[3.71,11.72,10.63],[6.31,12.83,10.66],[10.2,13.96,9.64],[8.37,11.28,10.21],
      [7.13,10.24,10.49],[5.83,10.16,10.61],[4.57,10.71,10.68]],s);
    bulb(eye,[s*6.37,11.77,11.76],jewelEye,10.56,dome);
    bulb(black,[s*6.24,11.68,11.95],loop(s*6.24,11.68,.44,1.16,10),11.54,cab);
    stud(s*6.07-.16,12.19,11.94,.21,ivory,false,8);
    plume(wheat,s,[[1,11.73,10.21],[1.3,17.8,10.11],[11.92,17.59,7.64],[14.32,21.58,5.43]],
      [[1,11.73,10.21],[4.14,11.16,11.34],[12.39,12.13,9.32],[14.32,21.58,5.43]],2.72,true,15);
    plume(gold,s,[[1.1,11,10.43],[1.98,15.18,10.36],[9.13,14.34,9.36],[12.84,16.73,8.43]],
      [[1.1,11,10.43],[3.78,10.78,11.78],[8.82,14.02,10.91],[12.84,16.73,8.43]],1.13);
    stroke(russet,signed([[3.46,8.12,10.47],[5,8.77,10.52],[6.91,7.58,10.18],[9.64,8.49,9.64]],s),.19);
  }

  // Nasal bridge, paired whisker pads, philtrum and dark bronze nose.
  const bridge=mirror([[0,16.8,9.89],[1.12,14.43,10.02],[2.08,11.11,10.8],[2.52,8.45,10.47],[4.2,6.07,10.22],[3.72,4.56,10.86],[0,3.41,11.3]]);
  bulb(gold,[0,7.61,12.67],bridge,10.03,[[1,0,.58],[.78,.49,.84],[.45,.76,1.09],[.25,.94,1.13],[0,1,1.15]]);
  for(const s of [-1,1]){
    const pad=signed([[0,3.28,12.22],[3.47,6.2,10.72],[6.13,5.79,10.02],[8.68,3.48,8.75],
      [9.05,.19,8.55],[7.94,-1.96,9.04],[6.42,-2.84,11.28],[3.98,-2.29,11.57],[1.42,-1.28,11.87],[0,.27,12.18]],s);
    bulb(wheat,[s*3.92,1.33,14.63],pad,9.32,dome);
    for (const [x,y,z,r] of [[3.21,1.43,14.65,.21],[4.86,1.6,14.55,.23],[4.04,.37,14.46,.19],
        [6.16,.5,13.98,.18],[5.56,-.36,13.95,.145]]) stud(s*x,y,z,r,bronze,false,8);
    stroke(bronze,signed([[.05,.86,13.21],[1.01,-1.59,13.11],[4.58,-2.75,12.22],[7.62,-2.58,10.91]],s),.31);
  }
  const nose=mirror([[0,6.55,12.42],[3.63,6.61,11.56],[4.75,5.94,11.62],[4.15,4.01,12.66],[1.26,2.6,13.62],[0,1.75,13.64]]);
  bulb(black,[0,4.67,15.26],nose,12.45,cab);
  const noseTop=mirror([[0,6.48,13.01],[3.27,6.35,12.65],[3.9,5.71,13.11],[1.57,5.02,14.89],[0,4.04,15.32]]);
  bulb(bronze,[0,5.39,15.34],noseTop,14.18,cab);
  for(const s of [-1,1]){
    stroke(black,signed([[.9,3.95,15.28],[2.73,5.66,15.52],[3.69,5.25,14.03],[3.4,4.41,13.99]],s),.43);
  }
  tube(black,[[0,2.4,14.1],[0,1.61,13.81],[0,.83,13.46],[0,.25,12.54]],t=>.28-.09*t);

  // Five-point coronet; the large jewel is carried by a raised central leaf.
  const crown=mirror([[0,44.56],[4.02,37.57],[2.81,35.31],[3.71,33.85],[5.41,34.32],
    [7.82,40.24],[9.28,35.36],[8.62,32.92],[9.95,32.12],[11.72,33.43],
    [12.62,36.85],[16.06,39.18],[12.49,24.22],[0,25.94]]);
  plate(amber,crown,.13,5.96,.56);
  band(gleam,crown,[[.45,5.91],[.65,6.18],[.95,5.95]]);
  for (const s of [-1,1]) {
    plume(gold,s,[[3.73,27.25,6.02],[4.87,31.69,6.34],[7.14,35.46,6.06],[7.82,39.32,6]],
      [[3.73,27.25,6.02],[9.29,27.58,6.45],[8.09,35.73,6.27],[7.82,39.32,6]],1.63);
    plume(gold,s,[[8.08,26.5,6.02],[10.62,30.86,6.25],[13.7,33.74,6.24],[15.06,37.29,6.03]],
      [[8.08,26.5,6.02],[14.27,26.82,6.19],[13.98,34.07,6.12],[15.06,37.29,6.03]],1.47);
    stud(15.9*s,39.12,5.59,1.2,gleam);
    stud(7.82*s,40.05,5.55,1.07,gleam);
  }
  const coronet=mirror([[0,29.4],[6.98,28.96],[13.57,27.48],[12.47,22.78],[5.91,24.28],[0,24.67]]);
  plate(gold,coronet,4.52,8.54,.43);
  for(const s of [-1,1]){
    plate(russet,signed([[1.4,28.48],[7.47,28.11],[12.54,26.83],[11.91,24.27],[6.84,25.19],[1.4,25.81]],s),8.44,8.67,.08);
    for(let i=0;i<3;i++) stud(s*(5.93+i*2.46),26.98-.43*i,8.69,i===1?.88:.5,gleam);
  }
  const leaf=mirror([[0,43.94],[3.63,37.37],[2.36,35.42],[4.79,31.26],[5.48,27.12],[0,22.61]]);
  plate(gold,leaf,5.85,9.07,.55);
  band(gleam,leaf,[[.46,9.03],[.64,9.26],[.84,9.06]]);
  stone(0,30.29,9.23,4.06,6.67,2.27);
  stud(0,38.33,9.05,1.05,gleam);

  // Back: bound walnut, reinforced crossbars, stitched leather pad, grip and guige.
  function rearBar(y,w){
    const p=mirror([[0,y+3.02],[w-4,y+2.42],[w,y+3.34],[w,y-3.34],[w-4,y-2.42],[0,y-3.02]]);
    band(bronze,p,[[0,-3.48],[0,-4.46,.69],[.34,-4.85],[.86,-4.85],[.95,-4.7]],true);
    const rows = [];
    for(const [dy,z,v] of [[-1,-4.6,.59],[-.81,-4.94,.82],[.81,-4.94,1],[1,-4.6,.64]]){
      rows.push(Array.from({length:25},(_,i)=>{
        const x=w*(i-12)/12;
        return [x,y+(2.55-Math.abs(x/w)*.42)*dy,z,v];
      }));
    }
    patch(cordovan,rows,false,true);
    for(const s of [-1,1]){
      tube(gold,rows[s===-1?1:2],.14,6);
      for(const offset of [.38,.82]){
        const x=s*offset*w;
        stud(x,y,-4.99,1.32,bronze,true);
        stud(x,y,-5.27,1.03,gold,true);
      }
    }
    plate(gold,diamond(0,y,4.8,3.46),-4.7,-5.65,.41,true);
    stud(0,y,-5.59,1.12,gleam,true);
  }
  rearBar(31.45,36.06);
  rearBar(-22.54,24.56);
  const padOutline=mirror([[0,20.4],[13,20.4],[17.45,17.8],[18.3,13.9],[18.3,-8.6],[16.28,-12.42],[11.7,-14.1],[0,-14.1]]);
  bulb(leather,[0,3,-6.02],padOutline,-3.42,[[1,0,.5],[.985,.29,.8],[.94,.44,1],[.86,.6,1],[.64,.83,1],[.32,.95,1],[0,1,1]],true);
  bulb(cordovan,[0,3,-6.61],inset(padOutline,1.3),-4.69,[[1,0,.5],[.96,.29,.74],[.85,.57,1],[.6,.78,1],[.3,.92,1],[0,1,1]],true);
  const sew = inset(padOutline,.69);
  for(let i=0;i<sew.length;i++){
    const a=sew[i], b=sew[(i+1)%sew.length];
    const count=Math.max(1,Math.round(hypot(b[0]-a[0],b[1]-a[1])/1.42));
    for(let j=0;j<count;j++){
      tube(thread,[[...lerp(a,b,(j+.11)/count),-4.77],[...lerp(a,b,(j+.73)/count),-4.77]],.084,5);
    }
  }
  for(const x of [-10.9,10.9]){
    const handle=x>0;
    for(const d of [-1,1]) {
      const y=3.2+d*(handle?10.51:12.21);
      const tab=loop(x,y,handle?4.32:5.04,4.81,12,PI/12);
      plate(bronze,tab,-4.45,-6.88,.51,true);
      band(gold,tab,[[.35,-6.82],[.59,-7.05],[.99,-6.89]],true);
      for(const s of [-1,1]){
        stud(x+s*(handle?2.39:2.96),y+d*.83,-6.82,.65,gleam,true);
      }
      if(handle){
        const p=curve([[x,y,-6.62],[x,y,-10.48],[x,y-d*1.35,-14.91],[x,y-d*4.01,-14.91]],12);
        tube(gold,p,t=>1.52+.47*cos(t*PI),14);
        tube(gleam,[p[0],p[1],p[2]],2.06,14);
      }
    }
  }
  tube(leather,[[10.9,-3.84,-14.91],[10.9,10.24,-14.91]],1.53,18);
  for(let i=0;i<10;i++){
    const y0=-3.31+i*1.3;
    const rows = [[0,1.50,.61],[.08,1.72,.8],[.44,1.77,1.1],[.94,1.70,1],[1.21,1.49,.69]].map(([h,r,v])=>
      loop(0,0,r,r,16).map(([a,b])=>[10.9+a,y0+h+.23*a,-14.91+b,v]));
    patch(hide,rows,true);
  }
  for(const direction of [-1,1]){
    const y=3.2+direction*6.36;
    tube(gold,[[10.9,y-.87,-14.91],[10.9,y-.59,-14.91],[10.9,y+.59,-14.91],[10.9,y+.87,-14.91]],t=>1.72+.33*sin(t*PI),16);
    tube(gleam,[[10.9,y-.15,-14.91],[10.9,y+.15,-14.91]],2.1,16);
  }
  // Curved strap with a full return, rolled edges, punched holes and brass buckle.
  function strap(path,width,m){
    const pts=path.map(([y,z],i)=>{
      const [ya,za]=path[Math.max(0,i-1)],[yb,zb]=path[Math.min(path.length-1,i+1)];
      const len=hypot(yb-ya,zb-za);
      return (dx,dz)=>[-10.9+dx,y+(zb-za)*dz/len,z-(yb-ya)*dz/len];
    });
    const hw=width/2;
    const section=[[-hw,.02,.51],[-hw+.24,.31,.91],[-hw+.6,.37,1.1],[0,.43,.92],[hw-.6,.37,1.1],[hw-.24,.31,.91],[hw,.02,.51],[hw-.12,-.39,.71],[-hw+.12,-.39,.74]];
    patch(m,pts.map(p=>section.map(([x,z,v])=>[...p(x,z),v])),true,true);
    for(const s of [-1,1]){
      const stitch=pts.map(p=>p((hw-.56)*s,.38));
      tube(leather,pts.map(p=>p((hw-.09)*s,.18)),.145,5);
      for(let i=1;i<stitch.length;i++){
        const a=stitch[i-1], b=stitch[i];
        const n=Math.max(1,Math.round(hypot(...a.map((v,i)=>v-b[i]))/1.25));
        for(let j=0;j<n;j++) tube(thread,[lerp(a,b,(j+.09)/n),lerp(a,b,(j+.77)/n)],.081,5);
      }
    }
  }
  strap([...curve([[-10.61,-6.31],[-10.57,-15.26],[-6.72,-17.64],[-3.8,-17.64]],12),[9.89,-17.64],
    ...curve([[9.89,-17.64],[14.63,-17.64],[16.27,-12.64],[16.6,-6.28]],12).slice(1)],6.04,cordovan);
  strap([[-5.16,-17.99],[-4.22,-18.55],[.1,-18.58],[3.26,-18.34],[5.65,-17.66]],4.94,hide);
  for(const [y,dir] of [[-10.61,-1],[16.6,1]]){
    tube(bronze,[[-14.6,y,-7.21],[-14.07,y,-8.31],[-7.73,y,-8.31],[-7.2,y,-7.21]],.67,10);
    tube(gold,[[-14.01,y,-8.37],[-7.79,y,-8.37]],.54,10);
    for(const s of [-1,1]){
      stud(-10.9+s*3.17,y,-7.1,.81,gold,true);
      stud(-10.9+s*2.03,y+dir*1.62,-6.94,.47,gleam,true);
    }
  }
  const stamp=mirror([[0,8.1],[1.84,4.67],[2.61,4.52],[4.96,6.84],[3.54,1.69],[0,1.99]]).map(([x,y])=>[x+1.5,y]);
  plate(leather,stamp,-6.36,-6.74,.17,true);
  band(hide,stamp,[[.16,-6.74],[.27,-6.83],[.38,-6.73]],true);
  plate(hide,diamond(1.5,4.38,.98,1.58),-6.65,-6.86,.11,true);
  tube(leather,[[-1.87,.87,-6.51],[1.5,1.19,-6.67],[4.87,.87,-6.51]],.28,7);
  const buckle=loop(-10.9,4.42,4.24,3.71,32).map(([x,y])=>[-10.9+Math.sign(x+10.9)*pow(Math.abs((x+10.9)/4.24),.45)*4.22,
    4.42+Math.sign(y-4.42)*pow(Math.abs((y-4.42)/3.71),.45)*3.71,-18.91]);
  tube(gold,[...buckle,buckle[0]],.54,10);
  tube(gleam,[[-10.9,.78,-18.93],[-10.9,3.44,-19.61],[-10.9,6.57,-19.68],[-10.9,8.04,-19.29]],.33,9);
  for(const y of [-3.6,-1.56,9.82]){
    stud(-10.9,y,y<0?-18.9:-17.98,.48,bronze,true);
    stud(-10.9,y,y<0?-19.06:-18.13,.34,black,true);
  }
  tube(bronze,[[-13.45,-5.05,-18.53],[-8.35,-5.05,-18.53]],.38,8);

  for (const [material,buffers] of parts) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(buffers.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(buffers.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(buffers.u,2));
    g.setIndex(buffers.i);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g,material);
    mesh.name=material.name;
    mesh.castShadow=mesh.receiveShadow=true;
    shield.add(mesh);
  }
  shield.scale.setScalar(.01);
  shield.rotation.z=-.085;
  return shield;
}
