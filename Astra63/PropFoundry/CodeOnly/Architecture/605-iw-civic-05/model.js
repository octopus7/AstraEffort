import * as THREE from 'three';

// Civic entrance bay, 4 m wide and 4 m high. Join the brick wall at
// z = -1.000 m (0.35 m thick). Semicircle projects to z = +1.175 m.
// Roundel and glazing project to z = +/-1.207. Street datum y = 0.
// The landing is y = 0.25, door clear 1.2 x 2.3 m.
export const view=[.318,.294,1];

export function createProp() {
  const group=new THREE.Group(), bins=new Map();
  const pi=Math.PI, sin=Math.sin, cos=Math.cos;
  let seed=6051888;
  const random=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const color=(hex,gain=1)=>new THREE.Color(hex).multiplyScalar(gain);
  const pick=(a,v=.08)=>color(a[Math.floor(a.length*random())],1+v*(random()-.5));
  function finish(name,roughness,metalness=0,map=null) {
    return new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map});
  }
  let parent=group;
  function part(name,x,y,z,f) {
    const previous=parent, obj=new THREE.Group();
    obj.name=name;
    obj.position.set(x,y,z);
    previous.add(obj);
    parent=obj; f(obj); parent=previous;
    return obj;
  }

  // Build triangle batches per finish, retaining separate local pivots.
  function face(m,c,points,gain=1,ns=null,st=null) {
    if(!bins.has(parent)) bins.set(parent,new Map());
    const list=bins.get(parent);
    if(!list.has(m)) list.set(m,{p:[],n:[],uv:[],rgb:[]});
    const d=list.get(m);
    const [a,b,e]=points;
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    const u=e[0]-a[0],v=e[1]-a[1],w=e[2]-a[2];
    const n=[y*w-z*v,z*u-x*w,x*v-y*u], length=Math.hypot(...n);
    if(length<1e-11) return;
    for(let i=0;i<3;i++) n[i]/=length;
    const axis=n.map(Math.abs), major=axis.indexOf(Math.max(...axis));
    function write(i) {
      const p=points[i];
      d.p.push(...p); d.n.push(...(ns?ns[i]:n));
      if(st) d.uv.push(...st[i]);
      else d.uv.push(p[major===0?2:0],p[major===1?2:1]);
      d.rgb.push(c.r*gain,c.g*gain,c.b*gain);
    }
    for(let i=2;i<points.length;i++) {write(0);write(i-1);write(i);}
  }
  function join(m,c,from,to,gain=1) {
    for(let i=0;i<from.length;i++) {
      const j=(i+1)%from.length;
      face(m,c,[from[i],from[j],to[j],to[i]],gain);
    }
  }
  const id=p=>p;
  function box(m,c,x,y,z,width,height,depth,b=0,frame=id) {
    const w=width/2,h=height/2,d=depth/2;
    const ring=(l,i)=>[[x-w+i,y-h+i,l],[x+w-i,y-h+i,l],[x+w-i,y+h-i,l],[x-w+i,y+h-i,l]].map(frame);
    const a=ring(z-d,b),q=ring(z+d,b);
    face(m,c,[...a].reverse());face(m,c,q);
    if(!b) join(m,c,a,q);
    else {
      const l=ring(z-d+b,0),r=ring(z+d-b,0);
      join(m,c,a,l,1.055);join(m,c,l,r);join(m,c,r,q,1.055);
    }
  }
  const top=([x,y,z])=>[x,z,-y];
  function slab(m,c,x,y,z,w,h,d,b=0,f=id) {
    box(m,c,x,-z,y,w,d,h,b,p=>f(top(p)));
  }
  function circle(m,c,x,y,z,r,d,n=16,f=id) {
    const ring=l=>Array.from({length:n},(_,j)=>f([x+r*cos(j*2*pi/n),y+r*sin(j*2*pi/n),l]));
    const a=ring(z-d/2),b=ring(z+d/2);
    face(m,c,[...a].reverse());face(m,c,b);join(m,c,a,b);
  }
  // Profile pairs are [elevation, radius]. A third or fourth value sets
  // the material or the tint of the strip that arrives at that course.
  function turn(m,c,profile,count,begin=-pi,end=pi,frame=id,shaded=true) {
    for(let step=1;step<profile.length;step++) {
      const [lo,a]=profile[step-1], [hi,b,mat=m,col=c]=profile[step];
      const len=Math.hypot(hi-lo,b-a), slope=(hi-lo)/len, dr=(a-b)/len;
      const p=(angle,r,h)=>frame([r*sin(angle),h,r*cos(angle)]);
      const norm=t=>[slope*sin(t),dr,slope*cos(t)];
      for(let i=0;i<count;i++) {
        const t=begin+(end-begin)*i/count,s=begin+(end-begin)*(i+1)/count;
        let pts=[p(t,a,lo),p(s,a,lo),p(s,b,hi),p(t,b,hi)];
        let ns=[norm(t),norm(s),norm(s),norm(t)];
        const st=(angle,r,h)=>Math.abs(hi-lo)<Math.abs(b-a)?
          [r*sin(angle),r*cos(angle)]:[(angle-begin)*Math.max(a,b),h];
        let uv=[st(t,a,lo),st(s,a,lo),st(s,b,hi),st(t,b,hi)];
        if(a===0||b===0) {
          const k=a===0?1:3;
          pts.splice(k,1);ns.splice(k,1);uv.splice(k,1);
        }
        face(mat,col,pts,1,shaded?ns:null,uv);
      }
    }
  }
  function build() {
    for(const [node,list] of bins) for(const [m,d] of list) {
      const geo=new THREE.BufferGeometry();
      for(const [label,array,sz] of [['position',d.p,3],['normal',d.n,3],['uv',d.uv,2],['color',d.rgb,3]])
        geo.setAttribute(label,new THREE.Float32BufferAttribute(array,sz));
      const mesh=new THREE.Mesh(geo,m);
      mesh.name=m.name;node.add(mesh);
    }
    return group;
  }

  group.name='Harbour exchange • round column portico';
  const front=-.825;
  function brickMap() {
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=c.height=512;
    const g=c.getContext('2d');
    g.fillStyle='#b8a896';g.fillRect(0,0,512,512);
    const tones=['#a7543c','#a7543c','#a4553c','#a25742','#a9523d','#994e3a','#b35f44'];
    for(let row=0;row<8;row++) for(let j=0;j<4;j++) {
      const x=j*128-(row%2)*64,y=row*64;
      const red=tones[Math.floor(random()*tones.length)];
      for(const a of x<0?[x,x+512]:[x]) {
        g.fillStyle='#7d4939';g.fillRect(a+2,y+3,124,60);
        g.fillStyle='#bf7255';g.fillRect(a+2,y+2,123,58);
        g.fillStyle=red;g.fillRect(a+4,y+5,121,55);
      }
    }
    const im=g.getImageData(0,0,512,512);
    for(let i=0;i<im.data.length;i+=4) {
      const tone=17*(random()-.5)+2*sin(i*.031);
      for(let j=0;j<3;j++) im.data[i+j]+=tone;
    }
    g.putImageData(im,0,0);
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
    return map;
  }
  const bond=brickMap();
  const wall=finish('Red stock brick in warm lime mortar',.94,0,bond);
  const granite=finish('Flame dressed harbour granite',.87);
  const stone=finish('Honed limestone and carved capitals',.8);
  const roof=finish('Standing seam copper with sea-green patina',.52,.43);
  const trim=finish('Dark teal oil-painted oak',.45,.18);
  const metal=finish('Aged yellow brass',.35,.68);
  const glass=finish('Blue-green leaded cathedral glass',.24,.23);
  const white=color(bond?'#ffffff':'#a7543c'), buff=color('#c9ab83'), pale=color('#e6d1aa'), base=color('#998f80');
  const step=color('#b4aa96'), rail=color('#255052'), panel=color('#366863'), inset=color('#183d40');
  const verdigris=color('#38736c'), shade=color('#265552'), brass=color('#d49b49'), bronze=color('#915730');
  const blue=color('#527d80'), light=color('#81a29a');
  const limestones=['#d6c3a4','#d8c29f','#cbb596','#d7bd96','#d1b99b'];
  const xy=(x,y,t)=>([u,v,z])=>[x+u*cos(t)-v*sin(t),y+u*sin(t)+v*cos(t),z];
  const radial=(t,r=0)=>([x,y,z])=>[x*cos(t)+(z+r)*sin(t),y,front-x*sin(t)+(z+r)*cos(t)];
  const place=(x,z)=>([u,y,v])=>[x+u,y,z+v];
  const half=(m,c,profile,n=48)=>turn(m,c,profile,n,-pi/2,pi/2,place(0,front));

  // The back plane includes both reveals, a dressed threshold, and an
  // unbroken wall over the lintel. Each door has a jamb-mounted pivot.
  for(const side of [-1,1]) {
    box(wall,white,side*1.3,1.397,-1,1.4,2.306,.35);
    for(const [y,h,d,col] of [[.092,.184,.379,base],[.213,.063,.404,step]])
      slab(granite,col,side*1.3,y,-.977,1.4,h,d,.012);
    for(let j=0;j<7;j++)
      box(stone,pick(limestones),side*.694,.25+(j+.5)*2.3/7,-.983,.186,2.3/7-.003,.38,.009);
    box(trim,rail,side*.611,1.403,-.894,.07,2.316,.171,.008);
    part(side<0?'West oak leaf':'East oak leaf',side*.598,.25,-.926,()=>{
      const x=-side*.297;
      box(trim,rail,x,1.145,0,.594,2.29,.072,.007);
      for(const f of [-1,1]) {
        for(const [h,w,k] of [[.42,.445,.607],[1.452,.449,1.18]]) {
          box(trim,inset,x,h,f*.035,w,k,.022,.007);
          box(trim,panel,x,h,f*.046,w-.032,k-.04,.017,.005);
          if(h<.7) {
            box(trim,rail,x,h,f*.055,w-.075,k-.084,.012,.004);
            box(trim,panel,x,h,f*.063,w-.114,k-.127,.021,.007);
          } else {
            for(let row=0;row<3;row++) for(const dir of [-1,1])
              box(glass,row===2?light:blue,x+dir*.096,h+(row-1)*.354,f*.055,.173,.334,.009,.003);
          }
        }
        box(metal,bronze,x,.078,f*.04,.515,.088,.013,.003);
        const grip=-side*.511;
        box(metal,brass,grip,.958,f*.051,.057,.298,.034,.008);
        for(const y of [.885,1.043])
          circle(metal,bronze,grip,y,f*.085,.018,.082,10);
        box(metal,brass,grip,.964,f*.13,.031,.204,.041,.009);
        for(const h of [.24,1.17,2.095])
          box(metal,bronze,-side*.024,h,f*.036,.068,.112,.02,.005);
      }
    });
  }
  box(wall,white,0,3.185,-1,4,1.27,.35);
  box(granite,base,0,.125,-1,1.2,.25,.35,.007);
  for(const [y,h,d,col] of [[3.248,.082,.411,buff],[3.742,.067,.378,base],[3.91,.18,.418,step]])
    slab(stone,col,0,y,front+.002-d/2+.054,y<3.8?3.994:4,h,d,.01);
  // Semicircular transom with radiating, narrow brass glazing bars.
  for(const side of [-1,1]) {
    const z=side===1?front+.014:-1.175;
    const disc=(m,c,r,y,d)=>{
      const pts=Array.from({length:25},(_,i)=>[r*cos(i*pi/24),2.55+r*sin(i*pi/24),z+y*side+(side<0?d:0)]);
      const rear=pts.map(([x,v,t])=>[x,v,t-d]);
      face(m,c,pts);face(m,c,rear.slice().reverse());join(m,c,rear,pts);
    };
    disc(stone,pale,.701,side===1?.038:.009,.044);
    disc(trim,rail,.634,side===1?.047:.013,.051);
    disc(glass,blue,.574,side===1?.052:.018,.061);
    for(let i=1;i<8;i++) {
      const t=pi*i/8;
      box(metal,brass,.3,0,side===1?front+.077:-1.196,.56,.017,.012,.003,xy(0,2.55,t));
    }
    disc(metal,brass,.139,side===1?.077:.028,.042);
    disc(trim,rail,.098,side===1?.079:.032,.029);
  }
  box(trim,rail,0,2.541,front+.032,1.437,.099,.104,.012);
  box(trim,rail,0,2.541,-1.183,1.437,.096,.036,.008);
  box(metal,brass,0,2.582,front+.084,1.267,.012,.015,.002);

  // Concentric steps. The joints on the nosings return onto the treads.
  half(granite,base,[[0,0],[0,1.956],[.018,1.979],[.078,1.979],[.095,2],[.114,2],[.125,1.99],[.125,0]]);
  half(granite,step,[[.122,0],[.122,1.798],[.19,1.798],[.2,1.84],[.236,1.84],[.25,1.824],[.25,0]]);
  for(let i=1;i<16;i++) {
    const t=-pi/2+pi*i/16;
    box(granite,base,0,.25,1.431,.007,.003,.77,0,radial(t));
    box(granite,color('#716959'),0,.125,1.894,.007,.003,.186,0,radial(t));
  }
  half(granite,base,[[.25,1.068],[.253,1.068],[.253,1.018],[.25,1.018]],40);

  // Four entasis shafts on a circular plan. Each flute has a narrow fillet
  // at its lip and catches a little reflected light inside the hollow.
  for(const angle of [-76,-33,33,76]) {
    const t=angle*pi/180,r=1.566,ft=radial(t,r), pivot=place(r*sin(t),front+r*cos(t));
    const c=pick(limestones,.044);
    for(const [y,h,w,k] of [[.318,.136,.403,base],[.423,.082,.373,buff],[3.141,.069,.381,buff],[3.193,.054,.414,pale]])
      slab(stone,k,0,y,0,w,h,w,.012,ft);
    turn(stone,c,[[.461,.159],[.477,.18],[.498,.18],[.514,.17],[.524,.145],
      [.543,.135],[.565,.135],[.578,.154],[.596,.154],[.611,.137],
      [.626,.137,metal,brass],[.643,.132]],24,-pi,pi,pivot);
    let last;
    for(const [h,w,cut] of [[.641,.131,0],[.702,.134,.012],[1.19,.135,.013],[2.773,.113,.011],[2.849,.114,0]]) {
      const ring=[];
      for(let j=0;j<16;j++) for(const [p,depth] of [[0,0],[.17,.59],[.412,1],[.66,.59],[.828,0]]) {
        const q=(j+p)*pi/8;
        ring.push(pivot([(w-cut*depth)*sin(q),h,(w-cut*depth)*cos(q)]));
      }
      if(last) join(stone,c,last,ring);
      last=ring;
    }
    turn(stone,c,[[2.847,.115],[2.865,.135],[2.887,.135],[2.896,.113],[2.949,.115],
        [2.959,.13],[2.979,.13,metal,brass],[2.99,.139],[3.031,.166],[3.073,.176],
        [3.09,.177],[3.11,.17]],24,-pi,pi,pivot);
  }
  // Layered entablature, projecting dentils and patinated central roundel.
  half(stone,pale,[[3.211,0],[3.211,1.82],[3.23,1.856],[3.277,1.856],[3.293,1.822],
    [3.314,1.816,metal,brass],[3.45,1.816,roof,shade],[3.473,1.84],[3.51,1.876],
    [3.532,1.934],[3.573,1.934],[3.602,1.897],[3.602,0]]);
  for(let j=0;j<32;j++) {
    const t=-pi/2+(j+.5)*pi/32;
    box(stone,pick(limestones),0,3.482,1.859,.099,.085,.102,.008,radial(t));
  }
  for(let i=1;i<12;i++) {
    const t=-pi/2+i*pi/12;
    if(i!==6) box(metal,brass,0,3.38,1.819,.033,.105,.021,.006,radial(t));
  }
  const crest=front+1.928;
  circle(roof,shade,0,3.386,crest-.04,.191,.158,32);
  circle(metal,brass,0,3.386,crest+.049,.168,.033,32);
  circle(roof,verdigris,0,3.386,crest+.067,.136,.02,32);
  for(let i=0;i<8;i++) box(metal,brass,.075,0,crest+.084,.071,.025,.023,.005,xy(0,3.386,i*pi/4));
  circle(metal,brass,0,3.386,crest+.087,.043,.034,16);

  // Low spun-copper canopy. Raised seams follow the curved ribs up
  // to a half round cap at the wall flashing.
  const copper=['#3b8278','#43887c','#458e83','#478d81','#427e76'];
  for(let j=0;j<16;j++) {
    const a=-pi/2+j*pi/16,b=a+pi/16;
    turn(roof,pick(copper),[[3.592,1.954],[3.647,1.954],[3.735,1.61],[3.812,1.24],
       [3.87,.81],[3.908,.247],[3.908,0]],4,a,b,place(0,front));
    if(j>0) turn(roof,shade,[[3.61,1.966],[3.655,1.966],[3.749,1.614],[3.826,1.24],
       [3.884,.81],[3.92,.22]],1,a-.006,a+.006,place(0,front));
  }
  half(roof,verdigris,[[3.598,1.841],[3.592,1.958],[3.631,1.966],[3.646,1.962]],64);
  half(roof,shade,[[3.91,.276],[3.94,.276],[3.962,.242],[3.962,0]],24);
  return build();
}
