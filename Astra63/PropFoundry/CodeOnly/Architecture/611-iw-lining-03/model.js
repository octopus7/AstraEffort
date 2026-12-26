import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Four 1 m fields. X -2..2, Y 0..3 m, Z ±.118 m at crown and plinth.
// Place on the finished floor at y=0. Both ends meet flush on a 4 m grid.
// Half-stiles join to a single full stile when the next bay is placed.
export const view = [.38,.20,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Clerks’ office | glazed partition, four lights';
  let seed=611;
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  function map(w,h,fn){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    fn(c.getContext('2d'),w,h);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;
    return tex;
  }
  const timber=map(384,768,(p,w,h)=>{
    p.fillStyle='#f6f1eb';p.fillRect(0,0,w,h);
    for(let i=0;i<670;i++){
      const x=w*rand(),y=h*rand()-260,length=40+rand()*470;
      p.beginPath();p.lineWidth=i<100?6*rand()+2:.6+rand()*1.8;
      p.strokeStyle=rand()<.4?'#ffffffe0':i<100?'#663e2615':'#60391e2c';
      for(let a=y;a<y+length;a+=6)p.lineTo(x+5*Math.sin(x*.021+a*.011)+1.8*Math.sin(a*.032+x*.07),a);
      p.stroke();
    }
    for(let j=0;j<1200;j++){
      p.fillStyle=j%3?'#864a301c':'#ffffffac';
      p.fillRect(rand()*w,rand()*h,rand()*2,.5+rand()*6);
    }
  });
  // A hand-etched border on the face of rolled glass. The four lights sample
  // different parts of the same sheet, so the reflections continue over stiles.
  const sheet=map(2048,768,(p,w,h)=>{
    const g=p.createLinearGradient(0,0,0,h);
    for(const [t,c] of [[0,'#679097'],[.07,'#a7c7c6'],[.36,'#abc9c5'],[.73,'#87aeaf'],[.96,'#75979b'],[1,'#557981']])g.addColorStop(t,c);
    p.fillStyle=g;p.fillRect(0,0,w,h);
    const shine=p.createLinearGradient(0,0,w,.8*h);
    for(const [t,a] of [[0,0],[.13,.1],[.135,.36],[.18,.34],[.185,.03],[.193,.05],[.196,.28],[.217,.28],[.221,.03],[.43,.05],[.49,.25],[.64,0],[.71,.01],[.72,.19],[.788,.17],[.793,.01],[1,.06]])shine.addColorStop(t,'rgba(255,255,233,'+a+')');
    p.fillStyle=shine;p.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=8){
      p.fillStyle='#29414512';p.fillRect(x,0,1.3,h);
      p.fillStyle='#f2f9e621';p.fillRect(x+2,0,2,h);
    }
    for(let i=0;i<7200;i++){
      p.fillStyle=rand()>.5?'#fefff928':'#36525511';
      p.fillRect(w*rand(),h*rand(),.5+rand()*1.5,rand()*8);
    }
    for(let j=0;j<4;j++){
      p.save();p.translate(j*512,0);
      const shade=p.createLinearGradient(0,0,512,0);
      for(const [t,c] of [[0,'#173336ab'],[.08,'#40584d00'],[.92,'#40584d00'],[1,'#223e38a3']])shade.addColorStop(t,c);
      p.fillStyle=shade;p.fillRect(0,0,512,h);
      p.strokeStyle='#f5f4dbe0';
      for(const inset of [42,53]){
        const a=inset,b=512-a,d=h-a,r=inset===42?32:21;
        p.lineWidth=inset===42?3.1:1.9;
        p.beginPath();p.moveTo(a+r,a);p.lineTo(b-r,a);
        p.arc(b,a,r,Math.PI,Math.PI/2,true);p.lineTo(b,d-r);
        p.arc(b,d,r,-Math.PI/2,-Math.PI,true);p.lineTo(a+r,d);
        p.arc(a,d,r,0,-Math.PI/2,true);p.lineTo(a,a+r);p.arc(a,a,r,Math.PI/2,0,true);
        p.closePath();p.stroke();
      }
      for(const x of [53,459])for(const y of [53,h-53]){
        p.fillStyle='#f5f2daeb';p.beginPath();p.arc(x,y,4.7,0,Math.PI*2);p.fill();
      }
      p.restore();
    }
  });
  function material(name,col,m,r,texture=null,other={}){
    return new THREE.MeshStandardMaterial({name,color:col,vertexColors:true,metalness:m,roughness:r,map:texture,...other});
  }
  const paint=material('Brushed petrol green paint',0xffffff,.11,.48,timber);
  const oak=material('Waxed quarter-sawn oak',0xffffff,.06,.42,timber);
  const metal=material('Antique brass hardware',0xffffff,.67,.31);
  const caulk=material('Dark glazing putty',0xffffff,0,.8);
  const etched=material('Etched and fluted office glass',sheet?0xffffff:0x94b6ba,.11,.23,sheet,{
    transparent:true,opacity:.74,side:THREE.DoubleSide,depthWrite:false
  });
  const upper=material('Clear fanlight glass',sheet?0xb8cccc:0x95b9c0,.09,.17,sheet,{
    transparent:true,opacity:.50,side:THREE.DoubleSide,depthWrite:false
  });
  const batches=new Map();
  function batch(g,m,color){
    if(g.index)g=g.toNonIndexed();
    const {position,uv}=g.attributes;
    const a=new Float32Array(3*position.count),t=new THREE.Color(color);
    for(let i=0;i<position.count;i++){
      t.toArray(a,i*3);
      if(m===paint||m===oak){
        const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
        uv.setXY(i,x*1.9+z*1.6,y*.68+z);
      }
    }
    g.setAttribute('color',new THREE.BufferAttribute(a,3));
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function block(x,y,z,w,h,d,r,m,c){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    g.translate(x,y,z);
    batch(g,m,c);
    if(w>h*1.5&&(m===oak||m===paint)){
      const {uv,position}=batches.get(m).at(-1).attributes;
      for(let i=0;i<uv.count;i++)uv.setXY(i,position.getY(i)*2+position.getZ(i),position.getX(i)*.48);
    }
  }
  // Continuous mitred mouldings. Profile runs from outside to inside.
  function mould(x,y,w,h,profile,m,s){
    const pos=[],uv=[],tints=[];
    for(let i=0;i<profile.length-1;i++){
      const corners=[];
      for(const [offset,d,c] of profile.slice(i,i+2)){
        const a=w*.5-offset,b=h*.5-offset;
        corners.push([[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[x+u,y+v,d*s,new THREE.Color(c)]));
      }
      for(let k=0;k<4;k++){
        const j=(k+1)%4;
        const [out,inside]=corners;
        const row=[out[k],out[j],inside[j],out[k],inside[j],inside[k]];
        for(const [u,v,z,c] of s===1?row:row.reverse()){
          pos.push(u,v,z);
          if(k%2===0)uv.push(v*2+z,u*.5);
          else uv.push(u*2+z,v*.62);
          tints.push(c.r,c.g,c.b);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    for(const [key,arr,n] of [['position',pos,3],['uv',uv,2],['color',tints,3]])g.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
    g.computeVertexNormals();
    if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g);
  }
  function rosette(x,y,z,r,s){
    const g=new THREE.LatheGeometry([[r,0],[r,.003],[r*.7,.006],[0,.008]].map(v=>new THREE.Vector2(...v)),12);
    g.rotateX(s*Math.PI/2);g.translate(x,y,s*z);batch(g,metal,0xdbab63);
  }
  const teal=0x255052,shadow=0x173638,gold=0xc99048;
  const rail=(y,h,d,m,c,r=.004)=>block(0,y,0,4,h,d,r,m,c);
  rail(.023,.046,.236,paint,0x1c3536);
  rail(.082,.085,.212,paint,teal);
  rail(.13,.024,.22,oak,0x91512e);
  rail(.147,.012,.205,oak,0xd59651);
  rail(.176,.052,.157,paint,teal);
  rail(1.005,.071,.157,paint,teal);
  rail(1.051,.025,.172,oak,0x854226);
  rail(1.076,.031,.201,oak,0xb16b36);
  rail(1.097,.014,.228,oak,0x824622);
  rail(1.118,.034,.236,oak,0xca8646,.007);
  rail(1.155,.041,.157,paint,teal);
  rail(2.454,.074,.155,paint,teal);
  rail(2.899,.065,.156,paint,teal);
  rail(2.928,.026,.172,oak,0x824826);
  rail(2.95,.021,.196,oak,0xc67a41);
  rail(2.969,.019,.206,paint,shadow);
  rail(2.988,.024,.236,paint,0x396567);
  for(const s of [-1,1]){
    block(0,2.456,s*.081,4,.012,.007,.002,metal,gold);
    block(0,.053,s*.107,4,.011,.005,.002,metal,0xab783b);
  }
  for(let j=-2;j<=2;j++){
    const end=Math.abs(j)===2,w=end?.06:.12,x=end?j-Math.sign(j)*.03:j;
    block(x,.585,0,w,.781,.156,.004,paint,teal);
    block(x,2.025,0,w,1.742,.143,.004,paint,teal);
    for(const s of [-1,1]){
      for(const offset of [-.043,.043]){
        if(Math.abs(j+offset)>=2)continue;
        block(j+offset,1.796,.076*s,.015,1.213,.019,.003,oak,0xb6753f);
        block(j+offset,.584,.079*s,.014,.744,.01,.002,paint,0x45716c);
      }
      if(end)continue;
      for(const y of [1.224,2.37]){
        block(x,y,.081*s,.082,.074,.019,.006,oak,0x8a4c2c);
        block(x,y,.092*s,.059,.052,.008,.003,oak,0xc18245);
        rosette(x,y,.096,.012,s);
      }
      for(const a of [-.014,.014]){
        block(x+a,1.797,.072*s,.008,1.03,.005,.002,paint,shadow);
      }
      rosette(x,.252,.078,.009,s);rosette(x,.922,.078,.009,s);
    }
  }
  for(let j=0;j<4;j++){
    const x=j-1.5;
    block(x,.586,0,.888,.78,.071,.003,paint,j%2?0x386663:0x376363);
    const glass=new THREE.PlaneGeometry(.879,1.25);
    glass.translate(x,1.796,0);
    const uv=glass.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,(j+uv.getX(i))*.25);
    batch(glass,etched,0xffffff);
    block(x,2.679,0,.04,.383,.111,.005,oak,0xa56735);
    for(const dx of [-.23,.23]){
      const lite=new THREE.PlaneGeometry(.424,.379);lite.translate(x+dx,2.679,0);
      const t=lite.attributes.uv;
      for(let i=0;i<t.count;i++)t.setXY(i,(j+.17+(dx<0?0:.33)+.33*t.getX(i))*.25,.56+.28*t.getY(i));
      batch(lite,upper,0xffffff);
    }
    for(const s of [-1,1]){
      mould(x,.586,.887,.78,[
        [0,.074,shadow],[.008,.083,0x477675],[.019,.085,0x4a7977],[.026,.074,0x254e4c],
        [.04,.054,shadow],[.068,.055,0x386361],[.077,.042,shadow],[.092,.039,0x193633],
        [.125,.061,0x4b7a73],[.131,.063,0x39685f],[.134,.034,0x355e5d]
      ],paint,s);
      block(x,.586,.046*s,.624,.521,.033,.005,paint,j%2?0x406f6c:0x3a6966);
      mould(x,.586,.807,.699,[[0,.055,0x9d632e],[.005,.058,0xd4a263],[.012,.056,0x995626],[.014,.053,0x734c29]],oak,s);
      mould(x,1.796,.885,1.25,[
        [0,.068,0x512f21],[.007,.071,0xc18146],[.015,.07,0xd48e4e],[.025,.047,0x9a592f],
        [.03,.034,0xb47639],[.035,.031,0x80502c],[.038,.01,0x563524]
      ],oak,s);
      mould(x,1.796,.811,1.176,[[0,.019,0x43352c],[.007,.013,0x493d34],[.011,0,0x32322c]],caulk,s);
      for(const dx of [-.23,.23])mould(x+dx,2.679,.424,.383,[
        [0,.054,shadow],[.008,.052,0x416d6d],[.019,.024,teal],[.024,0,shadow]
      ],paint,s);
    }
  }
  for(const [m,parts] of batches){
    const geo=mergeGeometries(parts,false);
    const obj=new THREE.Mesh(geo,m);obj.name=m.name;
    root.add(obj);
    for(const part of parts)part.dispose();
  }
  return root;
}
