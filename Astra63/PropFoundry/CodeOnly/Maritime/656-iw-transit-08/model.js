import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.72,.708,1];

// The two sets of stanchions lie in staggered planes when stowed. Their pivots
// stay local to their own leaf, so the complete gangway can be moved as a unit.
export function setState(root,active){
  for(const name of ['Quay','Ferry']){
    for(const side of [-1,1]){
      const frame=root.getObjectByName(name+(side===1?' outer railing':' inner railing'));
      frame.rotation.x=active?-side*Math.PI/2:0;
    }
  }
  root.getObjectByName('Ferry leaf').rotation.z=active?Math.PI:0;
}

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
  function attach(parent,pivot){
    for (const [m,{p,n,uv}] of parts){
      if(!p.length)continue;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      mesh.position.set(...pivot).negate();
      parent.add(mesh);
      p.length=n.length=uv.length=0;
    }

  }
  const axis=(a,b)=>new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(...b).sub(V(...a)).normalize());
  const mid=(a,b)=>a.map((v,k)=>(v+b[k])*.5);
  const len=(a,b)=>V(...a).distanceTo(V(...b));
  const box=(c,s,m,r=0,q)=>put(r?new RoundedBoxGeometry(...s,1,r):new THREE.BoxGeometry(...s),m,c,q);
  const beam=(a,b,w,d,m,r=0)=>box(mid(a,b),[w,len(a,b),d],m,r,axis(a,b));
  const rod=(a,b,r,m,seg=12,end=r)=>put(new THREE.CylinderGeometry(end,r,len(a,b),seg),m,mid(a,b),axis(a,b));
  const rot=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));

  prop.name='Two-leaf passenger ferry gangway';
  const paint=mat('Deep marine enamel',0x1f5c5b,.38,.43);
  const rim=mat('Salt worn green',0x477f77,.44,.47);
  const iron=mat('Blue steel channel',0x32434b,.58,.49);
  const tread=mat('Galvanized landing plates',0x889993,.57,.53);
  const red=mat('Red oxide hinge casting',0xa13d2b,.38,.51);
  const brass=mat('Antique brass',0xb97b38,.62,.38);
  const gold=mat('Polished bronze',0xe2ab59,.69,.36);
  const cream=mat('Warm white rail enamel',0xf3e4c5,.22,.38);
  const rope=mat('Laid hemp line',0xdeb880,.02,.8);
  const scarlet=mat('Vermilion life ring canvas',0xdb3e25,.02,.69);
  const white=mat('Bleached canvas',0xfff0d5,.02,.71);
  const oak=mat('Salt bleached ash',0xe0aa6c,.03,.67);
  const honey=mat('Honed oak',0xcf904f,.02,.64);
  const teak=mat('Varnished teak',0xaa5b2d,.03,.42);
  const board=mat('Worn oak board',0xc88956,.03,.68);

  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=512;c.height=128;
    const ctx=c.getContext('2d');
    let seed=6654;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    ctx.fillStyle='#f1e7d1';ctx.fillRect(0,0,512,128);
    for(let i=0;i<189;i++){
      const x=646*random()-158,y=128*random(),dx=20+random()*270,dy=9*random()-4.5;
      ctx.lineWidth=.6+3*random()**5;
      ctx.strokeStyle=i%3?'rgba(122,67,28,.15)':'rgba(255,254,227,.66)';
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+.3*dx,y-dy,x+.65*dx,y+dy,x+dx,y+random()*3);ctx.stroke();
    }
    for(let j=0;j<2;j++){
      const stain=ctx.createLinearGradient(j*512,0,j?386:126,0);
      stain.addColorStop(0,'rgba(87,62,47,.36)');stain.addColorStop(1,'rgba(85,58,50,0)');
      ctx.fillStyle=stain;ctx.fillRect(0,0,512,128);
    }
    const grain=new THREE.CanvasTexture(c);
    grain.colorSpace=THREE.SRGBColorSpace;grain.anisotropy=4;
    teak.map=oak.map=honey.map=board.map=grain;
  }

  function plate(points,z,d,m,bevel=.004){
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelThickness:bevel,bevelSize:bevel,
      bevelEnabled:bevel>0,bevelSegments:1});
    put(g,m,[0,0,z-d/2]);
  }
  const tube=(points,r,m,n=12,k=7)=>{
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    put(new THREE.TubeGeometry(curve,n,r,k),m);
  };
  const cross=(x,y,a,b,r,m,k=12,end=r)=>rod([x,y,a],[x,y,b],r,m,k,end);
  const post=(x,z,y,h,r,m,k=10,end=r)=>rod([x,y,z],[x,h,z],r,m,k,end);
  const hinge=.646;
  const railBase=high=>high?.438:.332;
  const stations=[.286,1.009,1.732,2.455];

  // Cork buoy in four sewn canvas bands. The grab line passes through canvas keepers.
  function lifeRing(x,z,side){
    const y=.845;
    for(let i=0;i<4;i++){
      const a=i*tau/4+tau/8;
      put(new THREE.TorusGeometry(.245,.065,10,7,1.222),scarlet,[x,y,z],rot(0,0,a+.1744));
      put(new THREE.TorusGeometry(.245,.067,10,3,.352),white,[x,y,z],rot(0,0,a-.176));
      const pt=(t,r,d=0)=>[x+r*Math.cos(t),y+r*Math.sin(t),z+side*d];
      box(pt(a,.311),[.058,.045,.058],white,.008,rot(0,0,a));
      tube([pt(a,.323),pt(a+.43,.347,.016),pt(a+.814,.358,.016),pt(a+1.13,.339,.015),pt(a+tau/4,.323)],.011,rope,10,6);
    }
    for(const u of [-.365,.365]){
      const a=x+u;
      rod([a,y+.028,z-side*.11],[x+u*.714,y+.028,z],.019,brass,8);
    }
  }

  for(const s of [-1,1]){
    const quay=s<0,name=quay?'Quay':'Ferry';
    const leaf=new THREE.Group();leaf.name=name+' leaf';
    const pivot=[0,quay?0:hinge,0];
    leaf.position.set(...pivot);
    prop.add(leaf);
    const outer=quay?1:-1;
    // Twin flanged channels, floor bearers, and diagonal straps below the boards.
    for(const side of [-1,1]){
      const z=side*.752;
      box([s*1.294,.128,z],[2.552,.179,.105],paint,.009);
      box([s*1.294,.214,z],[2.561,.039,.159],rim,.007);
      box([s*1.294,.043,z],[2.558,.034,.158],iron,.006);
      box([s*1.352,.169,side*.805],[2.29,.017,.011],cream);
      for(let j=0;j<9;j++){
        const x=s*(.389+j*.251);
        cross(x,.099,side*.8,side*.82,.019,brass,6);
      }
      // Independent clevises keep the centre of the deck clear.
      const pts=[[.005,.073],[.355,.074],[.379,.201],[.236,.296],[.098,.689],[.051,.752],
                 [-.05,.752],[-.105,.69],[-.107,.6],[-.024,.391],[.005,.327]];
      const zp=(quay?.84:.919)*side;
      plate(pts.map(([x,y])=>[s*x,y]),zp,.067,red,.005);
      box([s*.197,.16,zp],[.335,.139,.116],red,.016);
      if(!quay)box([s*.214,.155,side*.839],[.235,.151,.111],paint,.009);
      for(const x of [.089,.303]){
        const a=zp+.056*side;
        cross(x*s,.159,a,a+side*.032,.036,gold,6,.032);
      }
      if(quay){
        cross(0,hinge,side*.783,side*.987,.064,iron,18);
        cross(0,hinge,side*.952,side*.997,.096,brass,20);
        cross(0,hinge,side*.99,side*1.018,.076,gold,16,.062);
        cross(0,hinge,side*1.01,side*1.041,.038,iron,6);
      }
      // Landward toe pads and free-running ship-side rollers.
      if(quay){
        box([-2.436,.045,z],[.282,.09,.184],iron,.016);
        box([-2.436,.024,z],[.32,.048,.194],red,.009);
      }else{
        cross(2.484,.106,z-.106,z+.106,.106,iron,18);
        cross(2.484,.106,z-.112,z+.112,.073,tread,18);
        cross(2.484,.106,z-.139,z+.139,.035,brass,8);
      }
    }
    for(const x of [.111,.823,1.67,2.489]){
      box([x*s,.157,0],[.103,.086,1.477],iron,.009);
    }
    for(const side of [-1,1]){
      const y=.083+.016*side;
      beam([.158*s,y,.689*side],[2.462*s,y,-.689*side],.058,.039,iron);
      box([1.291*s,.181,.495*side],[2.492,.04,.08],teak,.004);
      for(const u of [.158,2.462]){
        const x=u*s,z=.676*side;
        box([x,.108,z],[.137,.109,.144],paint,.008);
        post(x,z,.037,.071,.041,brass,6);
      }
    }
    box([1.31*s,.086,0],[.213,.102,.192],paint,.009);
    post(1.31*s,0,.019,.045,.048,brass,6);
    // Grain follows the deck width. Small battens are for traction on wet planks.
    for(let i=0;i<13;i++){
      const x=(i+.5)*.196*s;
      const tone=[oak,honey,oak,board,honey,oak][(i+(quay?0:3))%6];
      box([x,.222,0],[1.39,.052,.19],tone,.006,rot(0,tau/4));
      if(i%3===1)box([x,.256,0],[1.322,.023,.05],teak,.005,rot(0,tau/4));
      for(const side of [-1,1]){
        post(x,side*.591,.245,.252,.016,iron,6);
      }
    }
    box([.039*s,.251,0],[.076,.018,1.421],tread,.003);
    const toe=[[2.534,.217],[2.551,.251],[2.594,.245],[3.122,.039],[3.151,.003],[3.034,.003],[2.534,.183]];
    plate(toe.map(([x,y])=>[x*s,y]),0,1.44,tread,.003);
    for(let j=0;j<5;j++){
      const u=j*.094;
      box([s*(2.645+u),.23-u*.39,0],[.028,.014,1.372],j===4?brass:iron,0,rot(0,0,-s*.37));
    }
    for(const side of [-1,1]){
      plate([[2.48,.251],[2.567,.302],[3.118,.054],[3.125,.015],[2.556,.177]].map(([x,y])=>[x*s,y]),.719*side,.041,paint);
      for(const xp of stations){
        const x=s*xp,z=side*.758,high=side===outer;
        const y=railBase(high);
        box([x,.247,z],[.126,.082,.134],iron,.009);
        box([x,(.264+y)/2,z],[.09,y-.23,.082],paint,.008);
        rod([x-.079,y,z],[x+.079,y,z],.051,brass,10);
      }
    }
    attach(leaf,pivot);

    // Rails have genuine longitudinal hinges. The outer pair carry removable buoys.
    for(const side of [-1,1]){
      const high=side===outer,base=railBase(high),z=.758*side;
      const rail=new THREE.Group();
      rail.name=name+(side===1?' outer railing':' inner railing');
      const axisPoint=[0,base,z];
      rail.position.set(0,base-pivot[1],z);leaf.add(rail);
      for(const xp of stations){
        const x=xp*s;
        post(x,z,base,1.263,.032,cream);
        post(x,z,base,base+.085,.047,paint);
        post(x,z,base+.076,base+.101,.05,gold);
        post(x,z,1.176,1.279,.045,paint);
        post(x,z,.811,.885,.043,brass);
        post(x,z,.551,.597,.04,brass);
      }
      for(let j=1;j<stations.length;j++){
        const a=s*stations[j-1],b=s*stations[j];
        for(const y of [.575,.854]){
          tube([[a,y,z],[(a+b)*.5,y-.053,z],[b,y,z]],.016,rope,8,6);
        }
      }
      // A rolled bearing at each end keeps the polished handhold free of sharp corners.
      rod([s*.099,1.271,z],[s*2.533,1.271,z],.046,cream,12);
      box([s*1.316,1.312,z],[2.478,.06,.096],teak,.022);
      for(const u of [.116,2.513]){
        rod([s*(u-.034),1.283,z],[s*(u+.034),1.283,z],.057,gold,10);
      }
      tube([[s*2.379,1.26,z],[s*2.548,1.24,z],[s*2.586,1.162,z],[s*2.555,1.077,z],[s*2.455,1.034,z]],.029,cream,12,8);
      if(high)lifeRing(s*1.371,z+side*.124,side);
      attach(rail,axisPoint);
    }
  }
  return prop;
}
