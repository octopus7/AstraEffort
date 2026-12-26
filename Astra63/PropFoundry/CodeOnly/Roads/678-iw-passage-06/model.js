import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Pedestrian subway along Z. Datum at footings, walk surface y=0.145 m.
// Spring line 1.645 m above footings, nominal arch opening 2.32 x 2.66 m.
// Track runs flush from x=-2 to +2, gauge 1.435 m. Sleeper datum 3.520,
// railhead 3.720. Projecting wing walls terminate at z=+/-2.54 m.
export const view=[.395,.47,1];
export function createProp(){
  const root=new THREE.Group();
  root.name='Railway pedestrian subway';
  const group=name=>{const g=new THREE.Group();g.name=name;root.add(g);return g;};
  const vault=group('Bonded brick barrel and cut stone portals');
  const walk=group('Pedestrian paving drainage and handrails');
  const track=group('Standard gauge track and iron guards');
  const mat=(name,color,metalness=.025,roughness=.78)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const mortar=mat('Weathered warm lime mortar',0xa89681),
        bricks=[mat('Port red common brick',0xa7543c),mat('Stock russet brick',0xae5a40),mat('Clay orange brick',0xbb6647),mat('Kiln burnt headers',0x8e4735),mat('Muted fireclay brick',0x9d533e)],
        lining=[mat('Soot stained vault brick',0x804639),mat('Damp tunnel brick',0x724136),mat('Earthen barrel lining',0x905341)],
        granite=mat('Warm granite',0x998f80),buff=mat('Dressed sandstone',0xc4ae8e),
        pale=mat('Pale cut limestone',0xe1caa4),stone=mat('Aged sandstone',0xb8a082),
        darkstone=mat('Wet footing stones',0x70685d),
        paving=[mat('Old paving flags',0x918d81),mat('Granite walkway',0x827f76),mat('Dry pavement',0xaca28e)],
        teal=mat('Dark teal rail paint',0x255052,.26,.53),
        edge=mat('Sea green worn edge',0x397470,.24,.51),
        steel=mat('Galvanized steel shoes',0x75858a,.48,.44),
        iron=mat('Wrought iron',0x35434a,.48,.53),
        rust=mat('Iron oxide on rail webs',0x8f5138,.36,.56),
        brass=mat('Mellow bronze hardware',0xd9a156,.53,.39),
        rail=mat('Polished running surfaces',0xafbbb9,.59,.33),
        wood=mat('Creosoted oak ties',0x724832),wood2=mat('Sun bleached sleepers',0x8f6248),
        ballast=mat('Basalt track bed',0x545b5f),
        drain=mat('Drain channel shadows',0x283230,.12,.72);
  const all=new Map(),pi=Math.PI,sides=[-1,1],V=THREE.Vector3;
  let seed=678;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  function put(group,m,g,x=0,y=0,z=0){
    if(!all.has(group))all.set(group,new Map());
    const b=all.get(group);
    if(!b.has(m))b.set(m,[]);
    g.translate(x,y,z);
    b.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(group,m,x,y,z,w,h,d,b=0,a=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    if(a)g.rotateX(a);
    put(group,m,g,x,y,z);
  }
  function cyl(group,m,x,y,z,r,l,axis='y',n=12){
    const g=new THREE.CylinderGeometry(r,r,l,n);
    if(axis==='x')g.rotateZ(pi/2);
    if(axis==='z')g.rotateX(pi/2);
    put(group,m,g,x,y,z);
  }
  function prism(path,d,b=0){
    const shape=new THREE.Shape(path.map(p=>new THREE.Vector2(...p)));
    return new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,bevelSegments:1,bevelSize:b,bevelThickness:b}).translate(0,0,b-d/2);
  }
  // The opening continues through the entire extrusion, including the underside.
  const R=1.16,H=1.50,D=1.79,N=30;
  const path=[[R,0],[1.989,0],[1.989,3.25],[-1.989,3.25],[-1.989,0]];
  for(let i=N;i>=0;i--)path.push([R*Math.cos(pi*i/N),H+R*Math.sin(pi*i/N)]);
  put(vault,mortar,prism(path,2*D));
  // Each brick is a four-sided arris around a flat, recessed-joint face.
  // The interior lands on the same thirty chords as the masonry barrel.
  const brickMeshes=new Map();
  function brick(m,x,y,z,u,v,n,w,h,reveal=.012){
    if(w<.016)return;
    if(!brickMeshes.has(m))brickMeshes.set(m,{p:[],uv:[],i:[]});
    const {p,uv,i}=brickMeshes.get(m),offset=p.length/3;
    const base=new V(x,y,z);
    for(const edge of [0,1]){
      const inset=edge*.005;
      for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const q=base.clone().addScaledVector(u,a*(w/2-inset)).addScaledVector(v,b*(h/2-inset)).addScaledVector(n,edge?reveal:-.001);
        p.push(q.x,q.y,q.z);
        uv.push((a+1)/2-inset*a/w,(b+1)/2-inset*b/h);
      }
    }
    for(let k=0;k<4;k++){
      const j=offset+k,r=offset+(k+1)%4;
      i.push(j,r,j+4,r,r+4,j+4);
    }
    i.push(offset+4,offset+5,offset+6,offset+4,offset+6,offset+7);
  }
  function bond(min,max,row,fn){
    for(let j=-10;j<10;j++){
      let a=j*.25+.125*(row%2),b=a+.25;
      a=Math.max(a,min);b=Math.min(b,max);
      if(b-a>.024)fn((a+b)/2,b-a-.009);
    }
  }
  const Y=new V(0,1,0),Z=new V(0,0,1);
  const stock=()=>bricks[pick([0,0,0,0,1,1,2,3,4,4])];
  for(const s of sides){
    const X=new V(s,0,0),F=new V(0,0,s);
    for(let row=2;row<26;row++){
      const y=(row+.5)*.125;
      const limit=Math.sqrt(Math.max(0,1.365**2-Math.max(0,y-H)**2));
      const intervals=limit>0?[[-2,-limit],[limit,2]]:[[-2,2]];
      for(const [l,r] of intervals)bond(l,r,row,(x,w)=>brick(stock(),x,y,s*D,X,Y,F,w,.116));
      bond(-D,D,row,(z,w)=>brick(stock(),s*1.989,y,z,new V(0,0,-s),Y,X,w,.116,.011));
      if(row<12)bond(-D,D,row,(z,w)=>brick(pick(lining),s*R,y,z,F,Y,new V(-s,0,0),w,.116));
    }
    box(vault,granite,s*1.576,.124,0,.832,.248,3.607,.009);
    box(vault,darkstone,s*1.578,.055,0,.844,.11,3.625,.008);
    box(vault,buff,s*1.577,.262,0,.84,.052,3.616,.006);
  }
  for(let k=0;k<N;k++){
    const a=pi*(k+.5)/N,c=Math.cos(a),s=Math.sin(a),d=R*Math.cos(pi/(2*N));
    const tangent=new V(-s,c,0),normal=new V(-c,-s,0);
    bond(-D,D,k,(z,w)=>brick(pick(lining),d*c,H+d*s,z,Z,tangent,normal,w,2*R*Math.sin(pi/(2*N))-.008));
  }
  for(const [m,{p,uv,i}] of brickMeshes){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(i);
    const f=g.toNonIndexed();f.computeVertexNormals();put(vault,m,f);
  }
  // Projected voussoirs, stepped imposts and heavier central keystone.
  function wedge(r,t,a,b){
    const pts=[];
    for(const [d,u] of [[r,a],[t,a],[t,(a+b)/2],[t,b],[r,b],[r,(a+b)/2]])pts.push([d*Math.cos(u),H+d*Math.sin(u)]);
    return pts;
  }
  for(const s of sides){
    for(let i=0;i<17;i++){
      const a=i*pi/17,b=(i+1)*pi/17;
      const key=i===8;
      put(vault,key?pale:pick([buff,buff,stone]),prism(wedge(key?1.092:1.135,key?1.532:1.434,a+.009,b-.009),key?.281:.219,.006),0,0,s*1.812);
      put(vault,granite,prism(wedge(1.435,1.482,a+.008,b-.008),.147,.004),0,0,s*1.814);
    }
    for(const e of sides){
      for(let k=0;k<5;k++){
        const x=1.294+(k%2)*.032;
        box(vault,k%2?stone:buff,e*x,.146+k*.292,1.818*s,(x-1.135)*2,.283,.222,.012);
      }
      box(vault,pale,e*1.302,1.458,s*1.815,.394,.112,.301,.011);
      box(vault,granite,e*1.31,1.358,s*1.811,.359,.058,.259,.008);
      box(vault,darkstone,e*1.32,.103,s*1.817,.409,.206,.267,.012);
      // Battered stone wings guard the pedestrian entrance and support the corners.
      const slope=-s*.421;
      const side=[[1.787,0],[2.494,0],[2.494,.855],[1.787,1.173]];
      put(vault,granite,prism(side,.36,.007).rotateY(-s*pi/2),e*1.785,0,0);
      for(let k=0;k<3;k++){
        box(vault,pick([buff,stone,granite]),e*1.785,.152+k*.274,s*2.157,.401,.265,.718,.013);
      }
      box(vault,stone,e*1.785,1.025,s*2.164,.404,.135,.817,.012,-slope);
      box(vault,buff,e*1.778,1.099,s*2.164,.442,.083,.843,.011,-slope);
      box(vault,darkstone,e*1.783,.087,s*2.145,.43,.174,.77,.013);
      box(vault,granite,e*1.358,.046,s*2.211,.443,.166,.648,.01);
      box(vault,stone,e*1.358,.135,s*2.207,.448,.069,.65,.007);
      // Cast tie plates anchor the barrel springing into the side masonry.
      cyl(vault,iron,e*1.718,2.465,s*1.821,.112,.05,'z',8);
      cyl(vault,steel,e*1.718,2.465,s*1.851,.073,.021,'z',8);
      cyl(vault,brass,e*1.718,2.465,s*1.87,.037,.025,'z',6);
      for(const t of sides){
        box(vault,teal,e*1.718,2.465+s*t*.137,s*1.829,.05,.107,.053,.007);
        cyl(vault,steel,e*1.718,2.465+s*t*.154,s*1.861,.017,.021,'z',6);
      }
    }
    // Corbelled masonry course and capped cornice under the ironwork.
    for(let k=0;k<16;k++)box(vault,k%3?bricks[0]:bricks[2],-1.875+k*.25,3.091,s*1.837,.145,.154,.121,.007);
    box(vault,granite,0,3.185,s*1.811,4,.082,.244,.009);
    box(vault,buff,0,3.239,s*1.819,4,.044,.255,.008);
    for(let k=0;k<8;k++)box(vault,k%2?buff:stone,-1.75+k*.5,3.311,s*1.718,.494,.128,.522,.011);
  }
  // Through paving has a recessed drainage line at each side of the path.
  box(walk,darkstone,0,-.083,0,2.365,.123,5.08,.009);
  for(const e of sides)box(vault,darkstone,e*1.588,-.071,0,.823,.148,5.061,.009);
  for(let i=0;i<12;i++){
    const z=(i-5.5)*(5.08/12);
    for(let j=0;j<4;j++)box(walk,pick(paving),(j-1.5)*.49,-.037,z,.484,.074,.416,.005);
    for(const e of sides){
      box(walk,drain,e*1.057,-.04,z,.151,.066,.417);
      for(let k=0;k<4;k++)box(walk,iron,e*1.057,-.009,z+(k-1.5)*.099,.149,.018,.037);
    }
  }
  for(const e of sides){
    cyl(walk,teal,e*1.013,.91,0,.028,3.944,'z');
    for(const z of [-1.812,-.602,.602,1.812]){
      cyl(walk,iron,e*1.133,.839,z,.074,.053,'x');
      cyl(walk,steel,e*1.069,.839,z,.025,.141,'x');
      cyl(walk,teal,e*1.013,.871,z,.025,.091);
      cyl(walk,brass,e*1.013,.911,z,.034,.047,'z');
    }
  }
  // Open steel balustrades leave the running rails visible in silhouette.
  box(track,ballast,0,3.311,0,4,.128,2.928,.004);
  // Crushed basalt in the cribs; keep the sleeper seats clear.
  for(let k=0;k<8;k++)for(let j=0;j<19;j++){
    const x=(k-3.5)*4/7;
    const z=(j-9)*.149;
    for(const q of sides){
      if((k===0&&q===-1)||(k===7&&q===1))continue;
      const chip=new THREE.OctahedronGeometry(1);
      chip.scale(.058+rand()*.015,.022+rand()*.026,.061+rand()*.022).rotateY(rand()*pi);
      put(track,pick([darkstone,ballast,ballast,granite]),chip,x+.082*q,3.378,z+(rand()-.5)*.06);
    }
  }
  for(const s of sides){
    const z=s*1.708;
    box(track,teal,0,4.206,z,4,.061,.081,.012);
    box(track,edge,0,4.238,z,4,.025,.087,.007);
    box(track,teal,0,3.552,z,4,.047,.046,.006);
    box(track,teal,0,4.013,z,4,.032,.043,.004);
    for(let i=0;i<5;i++){
      const x=(i-2)*.945;
      box(track,iron,x,3.404,z,.197,.063,.212,.011);
      box(track,teal,x,3.49,z,.121,.142,.121,.008);
      box(track,teal,x,3.879,z,.069,.687,.069,.006);
      box(track,edge,x,4.159,z,.106,.06,.106,.005);
      box(track,brass,x,3.561,z,.106,.021,.106,.004);
      for(const dx of [-.069,.069])cyl(track,steel,x+dx,3.444,z+s*.069,.015,.022,'y',6);
      if(i<4){
        for(const sign of sides){
          const crossbar=new THREE.BoxGeometry(1.023,.033,.029).rotateZ(sign*.468);
          put(track,teal,crossbar,x+.4725,3.782,z+sign*.015);
        }
        cyl(track,brass,x+.4725,3.782,z,.034,.084,'z',8);
      }
    }
  }
  for(let k=0;k<7;k++){
    let x=(k-3)*4/7;
    box(track,k%3?wood:wood2,x,3.42,0,.245,.09,2.52,.011);
    for(const e of sides){
      const z=e*.7175;
      box(track,iron,x,3.47,z,.202,.021,.293,.004);
      for(const v of sides){
        box(track,steel,x,3.494,z+v*.089,.078,.038,.064,.003);
        cyl(track,iron,x,3.517,z+v*.096,.021,.024,'y',6);
      }
    }
  }
  for(const e of sides){
    const z=e*.7175;
    box(track,rust,0,3.49,z,4,.022,.138,.004);
    box(track,rust,0,3.524,z,4,.058,.029);
    box(track,rail,0,3.56,z,4,.03,.068,.005);
  }
  for(const [group,b] of all)for(const [m,geos] of b){
    const mesh=new THREE.Mesh(mergeGeometries(geos).translate(0,.145,0),m);mesh.name=m.name;group.add(mesh);
  }
  return root;
}
