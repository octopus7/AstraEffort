import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 거리 등주. Pivot at the foot of the column. The arm projects along +X.
// Pedestrian clearance below the lantern is 2.06 m, total height 3.81 m.
export const view=[.42,.21,1];
const V=(...p)=>new THREE.Vector3(...p);
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos;
const radial=(t,r,y,x=0)=>V(x+r*sin(t),y,r*cos(t));
const mix=(a,b,t)=>a+(b-a)*t;
const center=1.24;
export function createProp(){
  const root=new THREE.Group();root.name='거리 등주';
  const collection=new Map();
  function material(name,color,roughness,metalness,emissive=0){
    const mat=new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true,emissive});
    collection.set(mat,[]);return mat;
  }
  const iron=material('Blued cast iron',0x293843,.51,.57);
  const enamel=material('Bottle green street enamel',0x28605d,.4,.43);
  const teal=material('Verdigris on rolled copper',0x41857c,.59,.36);
  const bronze=material('Red bronze fittings',0x985331,.47,.57);
  const gold=material('Worn brass edging',0xe4a451,.37,.67);
  const recess=material('Burner vents',0x171a20,.79,.19);
  const glow=material('Amber flashed lantern glass',0xffffff,.32,.05,0xfd6d12);
  glow.emissiveIntensity=.52;
  const add=(g,m,k=1)=>{
    if(!g.attributes.color){
      const c=new Float32Array(g.attributes.position.count*3);c.fill(k);
      g.setAttribute('color',new THREE.BufferAttribute(c,3));
    }
    collection.get(m).push(g.index?g.toNonIndexed():g);
  };
  function grid(m,U,W,vertex,wrap=false){
    const pts=[],uv=[],ix=[],cs=[];
    for(let j=0;j<=W;j++)for(let i=0;i<=U;i++){
      const [p,c]=vertex(i,j,i/U,j/W);
      pts.push(...p);uv.push(i/U,j/W);
      if(typeof c==='number')cs.push(c,c,c);else cs.push(...c);
      if(i&&j){
        const d=(U+1)*j+i,a=d-U-2;
        ix.push(a,a+1,d,a,d,d-1);
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [key,data,dim] of [['position',pts,3],['color',cs,3],['uv',uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,dim));
    g.setIndex(ix);g.computeVertexNormals();
    if(wrap){
      const N=g.attributes.normal;
      for(let j=0;j<=W;j++){
        const i=j*(U+1),k=i+U;
        const n=V().fromBufferAttribute(N,i).add(V().fromBufferAttribute(N,k)).normalize();
        N.setXYZ(i,...n);N.setXYZ(k,...n);
      }
    }
    add(g,m);
  }
  // Turned sections. A pair of vertices close to each polygon corner
  // gives the planes of the castings a narrow rolled highlight.
  function turn(m,rows,count=12,x=0,offset=Math.PI/count){
    grid(m,count*3,rows.length-1,(i,j)=>{
      const sector=Math.floor(i/3), f=[0,.073,.927][i%3];
      const [y,r,k=1]=rows[j],a=offset+tau*sector/count,b=a+tau/count;
      const p=radial(a,r,y,x).lerp(radial(b,r,y,x),f);
      const l=k*(1+.043*sin(5.1*a+4.6*y)+.036*cos(2*a-y*5.3));
      return [p,l];
    },true);
  }
  const hex=(m,rows)=>turn(m,rows,6,center);
  function wire(m,points,r,steps=12,sides=6,closed=false,k=1){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,closed),steps,r,sides,closed),m,k);
  }
  function cap(m,p,r,ys=1,segments=10,k=1){
    add(new THREE.SphereGeometry(r,segments,6).scale(1,ys,1).translate(...p),m,k);
  }
  function washer(y,r,h,m,count=12,x=0){
    turn(m,[[y-h/2,r*.78,.6],[y-h/2,r*.92,.76],[y-h*.29,r,1],[y+h*.28,r,1.08],
      [y+h*.5,r*.94,1.24],[y+h*.5,r*.78,.79]],count,x);
  }
  // Octagonal pavement flange, four iron hold-down bolts, and a fluted boot.
  turn(iron,[[0,0],[0,.274],[.009,.284],[.039,.284],[.054,.277],[.061,.255],
    [.061,.21,.83],[.069,.195],[.091,.188],[.108,.182]],8);
  for(let i=0;i<4;i++){
    const p=radial(i*Math.PI*.5,.218,.072);
    add(new THREE.CylinderGeometry(.023,.026,.027,6).translate(...p),bronze);
    cap(gold,p.clone().add(V(0,.017,0)),.017,.51,8,.85);
  }
  turn(enamel,[[.055,.165,.45],[.083,.189],[.104,.204],[.128,.207],[.147,.194],
    [.167,.169],[.207,.156],[.23,.152],[.701,.133,.86],[.751,.133],[.806,.147],
    [.839,.15],[.878,.133],[.915,.105],[.98,.092]],10);
  washer(.13,.211,.026,bronze,10);
  washer(.208,.163,.026,gold,10);
  washer(.737,.151,.029,iron,10);
  washer(.765,.157,.037,gold,10);
  for(let i=0;i<10;i++){
    const t=tau*i/10;
    wire(teal,[[.133,.217],[.152,.252],[.148,.338],[.132,.65],[.126,.702],[.113,.734]]
      .map(([r,y])=>radial(t,r,y)),.0135,8,6);
  }
  turn(enamel,[[.875,.111,.53],[.926,.116,1],[.96,.105],[1,.09],[1.07,.081,.87],
    [1.37,.078],[1.91,.071,1.2],[2.45,.067],[2.78,.07],[3.23,.073],[3.49,.077]],12);
  washer(.943,.128,.056,iron);
  washer(.987,.108,.038,gold);
  washer(1.072,.091,.017,bronze);
  washer(2.509,.077,.017,gold);
  washer(2.686,.102,.169,iron);
  washer(2.619,.104,.027,bronze);
  washer(2.752,.104,.03,gold);
  washer(3.345,.11,.207,iron);
  washer(3.26,.115,.03,bronze);
  washer(3.439,.12,.034,gold);
  turn(enamel,[[3.447,.079,.64],[3.484,.121],[3.515,.135],[3.534,.113],[3.556,.066],
    [3.578,.058],[3.6,.084],[3.647,.102],[3.698,.091],[3.758,.036],[3.785,.005],[3.785,0]]);
  washer(3.523,.139,.021,bronze);
  washer(3.58,.08,.026,gold);
  // A continuous forged arm with rounded rectangular section, including
  // its turned-up end. One smaller scarf brace supports the cantilever.
  function strap(m,profile,depth,steps,inlay){
    const curve=new THREE.CatmullRomCurve3(profile.map(([x,y,h])=>V(x,y,h)));
    const section=[[-.76,-1],[.76,-1],[1,-.69],[1,.69],[.76,1],[-.76,1],[-1,.69],[-1,-.69]];
    const frames=[];
    for(let j=0;j<=steps;j++){
      const t=j/steps,p=curve.getPoint(t),d=curve.getTangent(t);
      frames.push([p,V(-d.y,d.x,0).normalize()]);
    }
    grid(m,8,steps,(i,j)=>{
      const [[x,y,h],n]=frames[j], [q,z]=section[i%8];
      return [V(x,y,z*depth).addScaledVector(n,h*q),.83+.17*q];
    },true);
    if(inlay)for(const s of [-1,1]){
      wire(inlay,frames.map(([p,n])=>V(p.x,p.y,s*depth).addScaledVector(n,p.z*.46)),.0067,steps,5);
    }
  }
  strap(iron,[[-.043,3.35,.067],[.137,3.35,.07],[.38,3.46,.061],[.733,3.598,.052],
    [1.05,3.636,.055],[1.34,3.635,.052],[1.512,3.67,.04],[1.582,3.764,.023],[1.553,3.8,.014]],.046,38,gold);
  cap(bronze,V(1.555,3.792,0),.032,.92);
  strap(enamel,[[.036,2.679,.053],[.176,2.716,.052],[.287,2.87,.047],
    [.416,3.179,.043],[.549,3.39,.036],[.683,3.534,.043],[.801,3.594,.039]],.039,24,bronze);
  // The return of the smith's scroll meets the inside of the brace.
  wire(iron,[[.454,3.256],[.32,3.353],[.195,3.322],[.142,3.226],[.176,3.131],
    [.265,3.119],[.304,3.18],[.275,3.222],[.243,3.206]].map(([x,y])=>V(x,y,0)),.022,28,8);
  cap(gold,V(.244,3.206,0),.028);
  for(let s of [-1,1])for(const [x,y,r] of [[.106,3.355,.037],[.126,2.703,.026],[.713,3.575,.028]]){
    cap(bronze,V(x,y,s*.043),r,.96,8);cap(gold,V(x,y,s*.066),r*.53,1,8);
  }
  // Swivelling hanger and two interlocked eyes.
  for(const [up,turn] of [[3.513,0],[3.428,Math.PI*.5]]){
    add(new THREE.TorusGeometry(.067,.014,7,18).rotateY(turn).translate(center,up,0),bronze);
  }
  turn(gold,[[3.532,.026],[3.573,.047],[3.585,.063],[3.697,.063],[3.716,.044],[3.718,0]],10,center);
  // Six softly varying panes. Bright lower cores and amber edge pooling.
  const corner=(i,h,raise=0)=>radial((i+.5)*tau/6,mix(.249,.357,h)+raise,mix(2.316,2.923,h),center);
  const pane=(i,u,h,off=0)=>corner(i,h,off).lerp(corner(i+1,h,off),u);
  for(let i=0;i<6;i++){
    grid(glow,8,10,(a,b,u,h)=>{
      const light=Math.max(0,4*u*(1-u))**.58 * Math.max(0,4*h*(1-h))**.45*(1.16-.32*h);
      const c=new THREE.Color(0xc95413).lerp(new THREE.Color(0xffce54),Math.min(1,light*1.53));
      c.lerp(new THREE.Color(0xfff7bc),Math.max(0,(light-.51)*1.78));
      return [pane(i,u,h),c];
    });
    wire(iron,[corner(i,-.025,.006),corner(i,.43,.006),corner(i,1.03,.006)],.022,3,8);
    wire(bronze,[pane(i,0,.61,.011),pane(i,.09,.776,.011),pane(i,.28,.857,.011),
      pane(i,.5,.878,.011),pane(i,.72,.857,.011),pane(i,.91,.776,.011),pane(i,1,.61,.011)],.012,13,6);
    cap(gold,corner(i,.091,.017),.024,1.12,8);
    cap(gold,corner(i,.918,.017),.025,1.08,8);
  }
  // Drip cup, hexagonal ridge cap, and vented crown.
  hex(iron,[[2.162,0],[2.162,.069],[2.185,.088],[2.231,.142],[2.27,.255],
    [2.297,.282],[2.33,.277],[2.34,.248],[2.34,0]]);
  hex(enamel,[[2.18,.078,.64],[2.23,.194,1],[2.249,.239],[2.266,.25],[2.28,.248]]);
  washer(2.294,.29,.032,gold,6,center);
  turn(bronze,[[2.06,0],[2.074,.041],[2.105,.065],[2.14,.071],[2.16,.062],
    [2.181,.104],[2.194,.108],[2.2,0]],10,center);
  washer(2.184,.114,.02,gold,10,center);
  hex(iron,[[2.87,0],[2.87,.366],[2.886,.379],[2.916,.386],[2.927,.458],[2.951,.462],[2.957,0]]);
  washer(2.904,.398,.037,bronze,6,center);
  hex(teal,[[2.934,.443,.65],[2.954,.462,.84],[2.979,.445],[3.003,.388,1.14],
    [3.05,.293],[3.119,.202,.87],[3.169,.161,.78],[3.17,0]]);
  washer(2.963,.475,.03,gold,6,center);
  for(let i=0;i<6;i++){
    const t=tau*(i+.5)/6;
    wire(enamel,[[.455,2.964],[.392,3.005],[.297,3.052],[.207,3.123],[.155,3.163]]
      .map(([r,y])=>radial(t,r,y,center)),.013,9,6);
  }
  turn(recess,[[3.138,.161],[3.263,.146]],12,center);
  washer(3.154,.194,.03,bronze,12,center);
  for(let i=0;i<12;i++){
    const t=tau*i/12;
    wire(enamel,[radial(t,.165,3.15,center),radial(t,.155,3.259,center)],.018,2,6);
  }
  turn(enamel,[[3.237,0],[3.238,.18],[3.251,.204],[3.27,.206],[3.289,.173],
    [3.313,.129],[3.334,.098],[3.348,.064],[3.36,0]],12,center);
  washer(3.279,.204,.017,gold,12,center);
  turn(bronze,[[3.331,.07],[3.359,.061],[3.38,.047],[3.39,0]],10,center);
  for(const [m,gs] of collection){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}

