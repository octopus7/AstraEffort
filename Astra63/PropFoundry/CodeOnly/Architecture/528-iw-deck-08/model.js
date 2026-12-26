import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[1.042,.491,1];

// Inter-floor edge finish. 4 m along X, cut square at +/-2, depth .68 m.
// Use the finished floor as y=0. The receiving channel faces -Z; beam centres
// are 1 m apart, half a metre from each end of the bay. The street is +Z.
export function createProp(){
  // Batch permanent parts by finish to keep draw calls low.
  const prop=new THREE.Group(), parts=new Map();
  const V=(...p)=>new THREE.Vector3(...p), tau=Math.PI*2;
  const mat=(name,color,metalness=.33,roughness=.48)=>{
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness});
    parts.set(m,{p:[],n:[],uv:[]});
    return m;
  };
  function put(g,m,center=[0,0,0],q) {
    if(q)g.applyQuaternion(q);
    g.translate(...center);
    const {p,n,uv}=parts.get(m),a=g.attributes,index=g.index;
    for(let i=0;i<(index?.count??a.position.count);i++){
      const j=index?index.getX(i):i;
      p.push(a.position.getX(j),a.position.getY(j),a.position.getZ(j));
      n.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j));
      uv.push(a.uv?.getX(j)??0,a.uv?.getY(j)??0);
    }
    g.dispose();
  }
  function finish(){
    for (const [m,{p,n,uv}] of parts){
      if(!p.length)continue;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }
  const axis=(a,b)=>new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(...b).sub(V(...a)).normalize());
  const mid=(a,b)=>a.map((v,k)=>(v+b[k])*.5);
  const len=(a,b)=>V(...a).distanceTo(V(...b));
  const box=(c,s,m,r=0,q)=>put(r?new RoundedBoxGeometry(...s,1,r):new THREE.BoxGeometry(...s),m,c,q);
  const beam=(a,b,w,d,m,r=0)=>box(mid(a,b),[w,len(a,b),d],m,r,axis(a,b));
  const rod=(a,b,r,m,seg=12,end=r)=>put(new THREE.CylinderGeometry(end,r,len(a,b),seg),m,mid(a,b),axis(a,b));
  const rot=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));

  prop.name='Foundry joist end finish • four metre bay';
  const enamel=mat('Dark teal ironwork',0x255052,.42,.42);
  const highlights=mat('Rubbed green enamel',0x46726d,.43,.39);
  const iron=mat('Blackened wrought iron',0x333e44,.59,.53);
  const oxide=mat('Red lead bedding coat',0x9c4832,.39,.53);
  const brass=mat('Tarnished bronze washers',0xb67a39,.61,.43);
  const gold=mat('Worn brass fasteners',0xe1ad64,.59,.34);
  const lip=mat('Warm almond coach lining',0xf2cf93,.18,.5);
  const board=mat('Oiled oak nosing',0xd99952,.04,.57);
  const darkOak=mat('Shellacked oak edging',0xb47740,.04,.57);
  const cut=mat('Sawn pitch pine end grain',0xe9aa65,.025,.73);
  const heart=mat('Sapwood end grain',0xd99a5c,.04,.69);
  const seat=mat('Deep cast sockets',0x25373b,.4,.61);

  // In the end cuts the pith is off-centre and the checks run with the grain.
  if(typeof document!=='undefined'){
    let seed=52807;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function wood(end,offset){
      const c=document.createElement('canvas'); c.width=512;c.height=end?512:128;
      const ctx=c.getContext('2d');
      ctx.fillStyle='#f4e9d9';ctx.fillRect(0,0,512,c.height);
      if(end){
        ctx.translate(offset,264+44*rand());
        for(let j=0;j<40;j++){
          const r=7+j*12,thin=rand();
          ctx.lineWidth=thin<.6?3:6;
          ctx.strokeStyle=thin<.6?'rgba(117,74,46,.37)':'rgba(107,59,32,.26)';
          ctx.beginPath();
          for(let i=0;i<90;i++){
            const a=tau*i/90;
            const w=r*(.997+.034*Math.cos(a*4)+.012*Math.cos(a*7+j*.23))+rand()*2;
            ctx.lineTo(w*Math.cos(a)*1.16,w*Math.sin(a));
          }
          ctx.closePath();ctx.stroke();
        }
        for(let i=0;i<8;i++){
          const a=tau*rand();
          ctx.rotate(a);ctx.fillStyle='rgba(93,54,36,.6)';
          ctx.beginPath();ctx.moveTo(98+rand()*128,0);ctx.lineTo(350,6);
          ctx.lineTo(410,11);ctx.lineTo(362,-2);ctx.closePath();ctx.fill();
        }
      }else{
        for(let i=0;i<183;i++){
          const x=620*rand()-116,y=128*rand(),w=61+rand()*318;
          ctx.lineWidth=.55+rand()**4*4;
          ctx.strokeStyle=i%3?'rgba(103,64,37,.16)':'rgba(255,255,224,.54)';
          ctx.beginPath();ctx.moveTo(x,y);
          ctx.bezierCurveTo(x+.32*w,y-6,x+.66*w,y+5,x+w,y+rand()*2);
          ctx.stroke();
        }
      }
      const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
      map.anisotropy=4;
      return map;
    }
    board.map=darkOak.map=wood(false);
    cut.map=wood(true,149);heart.map=wood(true,317);
  }

  // Continuous profiles have no end bevel. All courses meet the next bay flush.
  function run(poly,m){
    const path=new THREE.Shape(poly.map(([z,y])=>new THREE.Vector2(-z,y)));
    const g=new THREE.ExtrudeGeometry(path,{depth:4,bevelEnabled:false});
    put(g,m,[-2,0,0],rot(0,tau/4));
  }
  function trim(y,z,h,d,m,c=.008){
    const a=z-d/2,b=z+d/2,l=y-h/2,k=y+h/2;
    run([[a,l],[b-c,l],[b,l+c],[b,k-c],[b-c,k],[a,k]],m);
  }
  const bolt=(x,y,a,b,r,m,n=6,end=r)=>rod([x,y,a],[x,y,b],r,m,n,end);
  function plate(x,y,z,w,h,d,corner,m){
    const a=w/2,b=h/2,c=corner;
    const outline=[[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]];
    const path=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(path,{depth:d,bevelThickness:.004,bevelSize:.004,bevelSegments:1});
    put(g,m,[x,y,z]);
  }
  // Back of the iron channel is open. Its two seats accept floor joists.
  run([[-.34,-.086],[-.34,-.149],[-.044,-.149],[-.015,-.179],[-.015,-.48],
       [-.044,-.509],[-.34,-.509],[-.34,-.571],[.052,-.571],[.052,-.086]],enamel);
  trim(-.332,.055,.351,.017,seat,.003);
  trim(-.118,.025,.068,.325,iron);
  trim(-.124,.131,.084,.12,highlights);
  trim(-.107,.19,.026,.027,lip,.004);
  trim(-.555,-.071,.086,.486,iron);
  run([[-.072,-.561],[.184,-.561],[.184,-.594],[.166,-.612],[.134,-.612],
    [.119,-.642],[.091,-.659],[-.072,-.659]],enamel);
  trim(-.595,.18,.031,.04,highlights,.005);
  trim(-.641,.104,.018,.046,brass,.003);
  trim(-.328,-.013,.27,.019,oxide,.004);
  trim(-.074,-.053,.035,.56,oxide,.004);

  for(let i=0;i<4;i++){
    const x=i-1.5;
    for(let j=0;j<2;j++){
      const z=j?.09:-.196;
      box([x,-.036,z],[.998,.072,.285],(i+j)%3?board:darkOak,.005);
      for(const dx of [-.417,.417]){
        rod([x+dx,-.014,z],[x+dx,-.0005,z],.022,iron,12);
        rod([x+dx,-.003,z],[x+dx,0,z],.014,brass,8);
      }
    }
    // A bolted rear angle on each side of a joist pocket.
    for(const s of [-1,1]){
      const u=x+s*.189;
      box([u,-.331,-.169],[.034,.36,.291],iron,.005);
      box([u+s*.051,-.331,-.044],[.118,.352,.037],oxide,.006);
      for(const y of [-.217,-.445]){
        bolt(u+s*.064,y,-.061,-.096,.027,brass);
        rod([u,y,-.206],[u+s*.039,y,-.206],.032,highlights,8);
      }
    }
    box([x,-.327,-.022],[.304,.308,.027],seat,.009);
    plate(x,-.347,.061,.443,.457,.051,.053,iron);
    plate(x,-.347,.11,.415,.433,.052,.053,highlights);
    plate(x,-.347,.162,.376,.398,.073,.035,enamel);
    plate(x,-.343,.231,.34,.357,.019,.031,oxide);
    box([x,-.344,.251],[.312,.332,.034],i%2?heart:cut,.013);
    box([x,-.346,.274],[.125,.125,.022],iron,.007,rot(0,0,tau/8));
    bolt(x,-.346,.284,.302,.059,brass,14);
    bolt(x,-.346,.302,.333,.045,gold,6,.041);
    bolt(x,-.346,.333,.34,.025,iron,12);
    for(const s of [-1,1]){
      for(const y of [-.211,-.48]){
        bolt(x+s*.125,y,.256,.273,.022,iron,10);
        bolt(x+s*.125,y,.272,.29,.016,gold,8,.014);
      }
    }
    // Lower cast shoe: paired curved ribs carry the bearing out from the web.
    box([x,-.573,.113],[.4,.075,.282],enamel,.014);
    box([x,-.592,.242],[.408,.038,.056],highlights,.007);
    box([x,-.684,-.042],[.329,.294,.068],iron,.014);
    box([x,-.818,-.02],[.338,.064,.097],enamel,.012);
    for(const s of [-1,1]){
      const u=x+s*.103;
      const path=new THREE.Shape();
      path.moveTo(-.025,-.596);path.lineTo(.248,-.596);path.lineTo(.248,-.637);
      path.bezierCurveTo(.131,-.654,.094,-.711,.054,-.819);
      path.lineTo(-.025,-.819);path.closePath();
      const rib=new THREE.ExtrudeGeometry(path,{depth:.045,bevelSize:.005,bevelThickness:.005,bevelSegments:1,curveSegments:7});
      put(rib,enamel,[u+.0225,0,0],rot(0,-tau/4));
      bolt(u,-.819,.023,.046,.021,gold);
      bolt(u,-.739,-.07,-.094,.024,oxide);
    }
  }
  // Recessed side panels. At each joint two half panels form a whole bay.
  for(let i=-2;i<=2;i++){
    const half=Math.abs(i)===2;
    const x=half?i*.936:i;
    const w=half?.253:.508;
    box([x,-.333,.071],[w,.31,.024],enamel,.008);
    box([x,-.333,.081],[w-.017,.217,.023],highlights,.009);
    box([x,-.333,.096],[w-.044,.171,.016],enamel,.007);
    for(const s of [-1,1]){
      if(half&&i*s>0)continue;
      const u=i+s*.183;
      bolt(u,-.333,.098,.115,.034,iron,12);
      bolt(u,-.333,.115,.127,.023,gold,6,.02);
      for(const y of [-.189,-.477])bolt(u,y,.077,.092,.016,brass,8);
    }
  }
  return finish();
}
