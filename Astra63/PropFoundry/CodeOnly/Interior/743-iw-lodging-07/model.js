import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.51,.245,1];
const tau=2*Math.PI;
const V=(...a)=>new THREE.Vector3(...a);
function paint(name,w,h,fn){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  fn(canvas.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(canvas);
  t.name=name;
  t.anisotropy=4;
  t.colorSpace=THREE.SRGBColorSpace;
  return t;
}

function oakGrain(){
  const t=paint('Waxed oak rays and small pin knots',1024,512,(c,w,h)=>{
    let seed=382;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    c.fillStyle='#eed7b2';c.fillRect(0,0,w,h);
    for(let i=0;i<1530;i++){
      const y=rnd()*h,x=rnd()*(w+135)-135,len=22+rnd()**2*360;
      c.lineWidth=.5+rnd()**3*3;
      c.strokeStyle=i%3?'rgba(109,51,22,.2)':'rgba(255,248,206,.56)';
      c.beginPath();
      for(let u=x;u<x+len;u+=9)c.lineTo(u,y+2*Math.sin(y*.25+u*.019)+4*Math.sin(y*.022-u*.013));
      c.stroke();
    }
    for(const [x,y] of [[174,252],[768,158],[542,433]]){
      for(let k=0;k<5;k++){
        c.fillStyle='rgba(99,56,29,.21)';
        c.beginPath();c.ellipse(x,y,18-3*k,6-k,0,0,tau);c.fill();
      }
    }
  });
  if(t)t.wrapS=t.wrapT=THREE.RepeatWrapping;
  return t;
}

// One painted sheet of six fired porcelain numbers and the baths emblem.
function porcelain(){
  return paint('Public baths blue transfer on ivory porcelain',1024,1024,c=>{
    c.fillStyle='#fff1d0';c.fillRect(0,0,1024,1024);
    for(let i=0;i<7;i++){
      c.save();c.translate(256+512*(i%2),128+256*Math.floor(i/2));
      c.beginPath();c.ellipse(0,0,227,108,0,0,tau);
      c.strokeStyle='#21645e'; c.lineWidth=6;c.stroke();
      c.fillStyle='#183e3d';
      if(i!==6){
        c.textAlign='center'; c.textBaseline='middle';
        c.font='bold 198px Georgia, serif';
        c.fillText(String(i+17),0,10);
      }else{
        c.lineWidth=12;
        c.lineCap='round';c.strokeStyle='#205653';
        c.beginPath();c.ellipse(0,27,118,32,0,-1.03,Math.PI+1.03);c.stroke();
        for(const x of [-53,0,53]){
          c.beginPath();c.moveTo(x,20);
          c.bezierCurveTo(x+28,-12,x-31,-30,x,-67);c.stroke();
        }
        c.beginPath();c.moveTo(-69,75);c.quadraticCurveTo(0,93,69,75);c.stroke();
      }
      c.restore();
    }
  });
}

const activeDoor='Upper centre door | 18';
export function setState(root,active){
  const hinge=root.getObjectByName(activeDoor);
  hinge.rotation.y=active?-Math.PI*.56:0;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Six compartment municipal bathhouse locker';
  function surface(name,color,roughness,metalness=0,map=null){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness,map});
    m.name=name;
    return m;
  }
  const grain=oakGrain();
  const oak=surface('Varnished amber oak',0xc78d54,.52,0,grain);
  const honey=surface('Honey oak field',0xd9a364,.59,0,grain);
  const returnOak=surface('Dark quartered oak',0xad693a,.63,0,grain);
  const cedar=surface('Oiled cedar lining',0xa96d42,.76,0,grain);
  const cord=surface('Oxblood cotton wrist loop',0xa43a23,.75);
  const deep=surface('Deep green japanned iron',0x1d4743,.5,.24);
  const enamel=surface('Bottle green enamel',0x2b645c,.41,.25);
  const bright=surface('Pale worn enamel edges',0x538378,.5,.23);
  const brass=surface('Patinated brass hinges',0xb67532,.44,.68);
  const gold=surface('Hand polished brass',0xeab35e,.32,.74);
  const keyhole=surface('Oxidised iron lock',0x283330,.63,.5);
  const china=surface('Numbered ivory ceramic',0xffffff,.34,0,porcelain());
  let counter=0;
  function put(parent,geo,mat,x,y,z){
    const m=new THREE.Mesh(geo,mat);
    m.position.set(x,y,z);
    parent.add(m); return m;
  }
  function box(parent,mat,x,y,z,w,h,d,b=.0035){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    if(mat.map===grain){
      const pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
      const off=(++counter*.413)%1;
      for(let i=0;i<pos.count;i++){
        const u=pos.getX(i),v=pos.getY(i),q=pos.getZ(i);
        const end=Math.abs(n.getZ(i))>.7?u:q;
        if(h>=w&&h>=d)uv.setXY(i,v*.91+off,end*2.42+off);
        else if(w>d)uv.setXY(i,u*.98+off,(Math.abs(n.getY(i))>.7?q:v)*1.94+off);
        else uv.setXY(i,q*.95+off,(Math.abs(n.getY(i))>.7?u:v)*2.2+off);
      }
    }
    return put(parent,g,mat,x,y,z);
  }
  function disc(parent,mat,x,y,z,rx,ry,depth,n=16){
    const m=put(parent,new THREE.CylinderGeometry(rx*.95,rx,depth,n),mat,x,y,z);
    m.rotation.x=Math.PI/2;
    m.scale.z=ry/rx;
    return m;
  }
  function badge(parent,x,y,z,w,h,index){
    disc(parent,brass,x,y,z,w*.543,h*.59,.011,24);
    disc(parent,gold,x,y,z+.005,w*.514,h*.54,.005,24);
    const g=new THREE.CircleGeometry(1,32);
    g.scale(w/2,h/2,1);
    const uv=g.attributes.uv;
    for(let k=0;k<uv.count;k++){
      uv.setXY(k,(uv.getX(k)+index%2)/2,(uv.getY(k)+3-Math.floor(index/2))/4);
    }
    put(parent,g,china,x,y,z+.0085);
  }
  function tube(parent,mat,pts,r,n=8,k=6){
    const path=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
    put(parent,new THREE.TubeGeometry(path,n,r,k),mat,0,0,0);
  }
  // Merge each rigid assembly separately so all six hinge axes remain usable.
  function batch(parent){
    const mats=new Map();
    for(const p of [...parent.children]){
      if(!p.isMesh)continue;
      p.updateMatrix();
      const g=p.geometry.index?p.geometry.toNonIndexed():p.geometry;
      g.applyMatrix4(p.matrix);
      if(!mats.has(p.material))mats.set(p.material,[]);
      mats.get(p.material).push(g);
      parent.remove(p);
    }
    for(const [mat,gs] of mats){
      const m=put(parent,mergeGeometries(gs),mat,0,0,0);
      m.name=mat.name;
    }
  }

  // The whole sill is lifted clear of the wet floor on four capped feet.
  for(const x of [-.741,.741])for(const z of [-.203,.203]){
    box(root,deep,x,.072,z,.092,.125,.087,.009);
    box(root,brass,x,.015,z,.099,.03,.095,.006);
    box(root,enamel,x,.107,z,.113,.042,.108,.005);
  }
  box(root,deep,0,.134,0,1.61,.053,.528,.009);
  box(root,enamel,0,.168,0,1.629,.045,.548,.007);
  box(root,brass,0,.187,.265,1.592,.006,.011,.002);
  box(root,cedar,0,.923,-.236,1.535,1.482,.037,0);
  for(let i=0;i<13;i++){
    box(root,i%3?returnOak:cedar,(i-6)*.118,.93,-.258,.116,1.485,.015,.0022);
  }
  for(const y of [.237,.936,1.614])box(root,deep,0,y,-.27,1.559,.046,.018);
  for(const s of [-1,1]){
    const x=s*.777;
    box(root,deep,x,.924,-.23,.06,1.502,.069,.004);
    box(root,enamel,x,.924,.224,.06,1.502,.073,.004);
    for(let k=0;k<4;k++){
      box(root,k%2?oak:returnOak,x-s*.008,.924,-.1515+k*.102,.03,1.479,.101,.003);
    }
    for(const y of [.214,.924,1.635]){
      box(root,deep,x+s*.003,y,0,.052,.056,.403,.004);
    }
    box(root,bright,x+s*.021,.924,.223,.011,1.455,.017,.003);
  }
  box(root,cedar,0,.924,0,1.541,.045,.47);
  box(root,deep,0,.924,.244,1.507,.047,.032);
  box(root,bright,0,.938,.259,1.493,.008,.005,.0015);
  for(const x of [-.258,.258]){
    box(root,cedar,x,.924,0,.04,1.468,.446,0);
    box(root,enamel,x,.924,.241,.046,1.468,.037,.003);
  }
  box(root,deep,0,1.683,0,1.617,.058,.535,.006);
  box(root,brass,0,1.715,0,1.637,.01,.549,.003);
  box(root,enamel,0,1.737,0,1.675,.038,.573,.008);

  // Low curved crest with a glazed hot-bath device.
  const s=new THREE.Shape();
  s.moveTo(-.701,0);s.lineTo(-.701,.023);
  s.bezierCurveTo(-.41,.03,-.275,.038,-.171,.111);
  s.bezierCurveTo(-.092,.169,.092,.169,.171,.111);
  s.bezierCurveTo(.275,.038,.41,.03,.701,.023);
  s.lineTo(.701,0);s.closePath();
  const crest=new THREE.ExtrudeGeometry(s,{depth:.037,curveSegments:10,
    bevelThickness:.003,bevelSize:.004,bevelSegments:1});
  put(root,crest,enamel,0,1.758,.171);
  badge(root,0,1.826,.214,.217,.11,6);
  for(const side of [-1,1]){
    disc(root,gold,.173*side,1.803,.213,.009,.009,.009,10);
    box(root,brass,.347*side,1.78,.21,.246,.006,.005,.002);
  }

  for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    const id=row*3+col,cx=(col-1)*.516,cy=row?.5475:1.302;
    // Lining, boot shelf and a pair of rounded coat pegs.
    for(let i=0;i<4;i++){
      box(root,i%2?oak:cedar,cx,cy-.21,-.017+(i-1.5)*.092,.462,.018,.089,0);
    }
    box(root,returnOak,cx,cy-.225,.166,.465,.034,.021,.0025);
    box(root,returnOak,cx,cy+.16,-.202,.44,.07,.023,0);
    for(const dx of [-.107,.107]){
      const x=cx+dx;
      disc(root,brass,x,cy+.16,-.184,.024,.024,.014,12);
      tube(root,gold,[[x,cy+.16,-.181],[x,cy+.14,-.142],
        [x,cy+.15,-.108],[x,cy+.173,-.097]],.009,7,6);
      put(root,new THREE.SphereGeometry(.013,7,4),brass,x,cy+.176,-.096);
    }
    const door=new THREE.Group();
    door.name=id===1?activeDoor:'Hinged locker door | '+(id+17);
    door.position.set(cx-.235,cy,.272);
    root.add(door);
    const x=.235;
    // Stiles and rails enclose a sunk beadboard field and an open louvre.
    for(const a of [-1,1]){
      box(door,oak,x+a*.203,0,-.025,.055,.697,.041,.004);
      box(door,oak,x,a*.321,-.025,.352,.055,.041,.004);
    }
    box(door,oak,x,.123,-.025,.352,.034,.041,.003);
    for(let i=0;i<4;i++){
      box(door,i===2?oak:honey,x+(i-1.5)*.0879,-.093,-.029,.087,.404,.021,.0027);
    }
    for(const dx of [-.172,.172])box(door,returnOak,x+dx,-.093,-.013,.009,.401,.011,0);
    for(const h of [.102,-.289])box(door,returnOak,x,h,-.013,.343,.009,.011,0);
    for(let k=0;k<5;k++){
      box(door,k%2?oak:returnOak,x,.156+k*.0296,-.025,.352,.014,.039,.0027)
        .rotation.x=.55;
    }
    badge(door,x,.028,-.009,.137,.073,id);
    for(const y of [-.225,.225]){
      box(door,brass,.021,y,-.002,.043,.054,.008,.003);
      box(root,brass,cx-.245,cy+y,.262,.024,.054,.009,0);
      for(let j=-1;j<=1;j++){
        const parent=j===0?door:root;
        const p=j===0?[0,y,0]:[door.position.x,cy+y+j*.024,.272];
        put(parent,new THREE.CylinderGeometry(.009,.009,.023,9),j?brass:gold,...p);
      }
      for(const h of [-.014,.014])disc(door,gold,.027,y+h,.003,.004,.004,.004,7);
    }
    // Brass drop pull above the warded key escutcheon.
    const hx=x+.195;
    box(door,brass,hx,-.075,-.0005,.044,.111,.011,.005);
    disc(door,brass,hx,-.125,.004,.022,.024,.009);
    disc(door,keyhole,hx,-.12,.009,.007,.007,.003,10);
    box(door,keyhole,hx,-.13,.01,.007,.017,.003,.001);
    disc(door,gold,hx,-.038,.011,.018,.018,.021);
    const ring=put(door,new THREE.TorusGeometry(.022,.0048,6,16),gold,hx,-.058,.025);
    ring.scale.y=1.24;
    ring.rotation.x=-.16;
    if(id===1){
      // The available locker has its key in place, with a matching bathing tally.
      disc(door,gold,hx,-.122,.031,.005,.005,.045,9);
      const bow=put(door,new THREE.TorusGeometry(.016,.0038,6,14),gold,hx,-.122,.066);
      bow.rotation.y=Math.PI/2;
      tube(door,cord,[[hx,-.135,.067],[hx-.025,-.177,.07],[hx-.035,-.253,.062],
        [hx-.008,-.277,.057],[hx+.026,-.262,.063],[hx+.024,-.202,.07],
        [hx+.004,-.139,.068],[hx,-.131,.063],[hx-.004,-.141,.059]],.004,31,6);
      put(door,new THREE.CylinderGeometry(.007,.008,.018,10),brass,hx,-.151,.068);
      badge(door,hx-.012,-.269,.068,.054,.032,1);
    }
    batch(door);
  }
  batch(root);
  return root;
}
