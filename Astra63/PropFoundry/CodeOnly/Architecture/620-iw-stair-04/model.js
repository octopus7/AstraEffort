import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.93,.135,1];

// Wall handrail for one half-storey. Run 2 m on X, rise 1.5 m toward +X.
// Origin is the wall face (Z=0) at the flight's midpoint in plan, Y=lower landing.
// Grip centre 0.90 m over the pitch line, 0.174 m out from wall. Ends cut flush
// at X=-1 and X=+1. Continue at (+2,+1.5,0) for another straight flight.
export function createProp(){
  const root=new THREE.Group();
  root.name='Oak handrail with three scroll wall brackets';
  const pi=Math.PI,Y=new THREE.Vector3(0,1,0);
  const normal=new THREE.Vector3(0,0,1),side=new THREE.Vector3(1,0,0);
  const vector=p=>new THREE.Vector3(...p);
  const paint=(name,color,metalness,roughness,extra={})=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  const oak=paint('Burnished quarter sawn oak',0xa25427,.04,.38,{vertexColors:true});
  const brass=paint('Polished golden brass',0xe7b054,.72,.27);
  const antique=paint('Antique brass rebates',0x9c5828,.6,.43);
  const bronze=paint('Red bronze saddles',0xbe7437,.63,.32);
  const cast=paint('Bottle green enamel on cast iron',0x214d4a,.37,.35);
  const highlight=paint('Sea green edge paint',0x387165,.28,.35);
  const iron=paint('Blackened iron fixings',0x243439,.53,.43);
  const recess=paint('Oiled screw recess',0x372826,.22,.59);
  const screw=paint('Worn nickel brass screw heads',0xdbb679,.64,.31);

  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=1536;c.height=256;
    let seed=738419;
    const ctx=c.getContext('2d'),data=ctx.createImageData(c.width,c.height);
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
      seed=seed*48271%2147483647;
      const dy=(y-56)/18,dx=(x-378)/125,kn=8*Math.exp(-dx*dx-dy*dy);
      const v=y+3*Math.sin(.007*x+.019*y)+1.6*Math.cos(.015*x-.065*y)+kn;
      const lum=11*Math.sin(v*.19)+9*Math.cos(v*.53+Math.sin(.01*x))+6*Math.sin(v*2.08)+4*Math.cos(.017*x+.7*v)-18*Math.max(0,Math.cos(v*.73+.3))**10;
      const q=lum+6*(seed/2147483647-.5);
      data.data.set([175+q,88+q*.73,38+q*.43,255],4*(y*c.width+x));
    }
    ctx.putImageData(data,0,0);
    oak.map=new THREE.CanvasTexture(c);oak.map.colorSpace=THREE.SRGBColorSpace;
    oak.map.anisotropy=4;oak.color.set(0xffffff);
  }

  // Static parts are consolidated by finish after placement.
  const batches=new Map();
  function add(geo,mat,p=[0,0,0],rotation=null){
    if(rotation)geo.applyQuaternion(rotation);
    geo.translate(...p);
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(geo.index?geo.toNonIndexed():geo);
  }
  function block(mat,p,size,b=.002,a=0){
    const geo=b?new RoundedBoxGeometry(...size,1,b):new THREE.BoxGeometry(...size);
    geo.rotateZ(a);add(geo,mat,p);
  }
  function cyl(mat,p,r,h,d=Y,n=16){
    const quat=new THREE.Quaternion().setFromUnitVectors(Y,d);
    add(new THREE.CylinderGeometry(r,r,h,n),mat,p,quat);
  }
  function lathe(mat,p,s,d=Y,n=20){
    add(new THREE.LatheGeometry(s.map(a=>new THREE.Vector2(...a)),n),mat,p,new THREE.Quaternion().setFromUnitVectors(Y,d));
  }
  function tube(mat,p,r,n=18,k=7){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(vector)),n,r,k),mat);
  }
  const rise=1.65,depth=.174,angle=Math.atan2(.6,.8);
  // Moulded hand-grip cross section. B is normal to the pitch in the XY plane.
  const half=[[.051,0],[.05,.013],[.047,.025],[.041,.036],[.033,.044],[.024,.049],[.013,.052],[.003,.052],[-.006,.049],[-.013,.043],[-.017,.038],[-.022,.036],[-.025,.037],[-.027,.042],[-.032,.044],[-.037,.043],[-.04,.041],[-.041,.033],[-.044,.03],[-.045,0]];
  const section=half.concat(half.slice(0,-1).reverse().map(([b,z])=>[b,-z]));
  const point=(t,b,z)=>[.8*t-.6*b,rise+.6*t+.8*b,depth+z];
  function geometry(p,uv,idx,col){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.setIndex(idx);g.computeVertexNormals();return g;
  }
  // End ferrules are cut vertically, the scarf joint normal to the pitch.
  function sweep(mat,rows){
    const p=[],idx=[],uv=[],c=[],n=section.length;
    rows.forEach(([u,m,cut],i)=>{
      section.forEach(([b,z],j)=>{
        const t=u+cut*.75*b*m;
        p.push(...point(t,b*m,z*m));
        uv.push(mat===oak?(u+1.25)/2.5:i/(rows.length-1),j/(n-1));
        if(mat===oak){
          const k=b<-.039?.32:b<-.036?.57:b<-.026?.79:b<-.021?.56:b<-.015?.62:b<-.01?.77:1.02;
          c.push(k,k,k);
        }
        if(i&&j){
          const a=i*n+j;
          idx.push(a-n-1,a-n,a-1,a-n,a,a-1);
        }
      });
    });
    const g=geometry(p,uv,idx,mat===oak?c:null);
    const nn=g.getAttribute('normal');
    for(let i=0;i<rows.length;i++){
      const a=i*n,b=a+n-1;
      const avg=new THREE.Vector3().fromBufferAttribute(nn,a).add(new THREE.Vector3().fromBufferAttribute(nn,b)).normalize();
      nn.setXYZ(a,avg.x,avg.y,avg.z);nn.setXYZ(b,avg.x,avg.y,avg.z);
    }
    add(g,mat);
  }
  sweep(oak,[[-1.203,1,1],[-1.039,1,0],[0,1,0],[1.039,1,0],[1.203,1,1]]);
  for(const s of [-1,1]){
    function ferrule(m,v){
      const r=v.map(([u,a])=>[s*u,a,1]);sweep(m,s>0?r:r.reverse());
    }
    ferrule(bronze,[[1.194,1.002],[1.198,1.042],[1.201,1.046],[1.204,1.017],[1.25,1.017]]);
    ferrule(brass,[[1.205,1.018],[1.209,1.044],[1.236,1.044],[1.24,1.019]]);
    ferrule(brass,[[1.242,1.018],[1.245,1.049],[1.248,1.047],[1.25,1.017]]);
    const p=[s,rise+s*.75,depth],uv=[.5,.5],idx=[];
    section.forEach(([b,z],j)=>{
      p.push(s,rise+s*.75+1.25*b*.78,depth+z*.78);
      uv.push(z*8.8+.5,b*8.8+.5);
      if(j)idx.push(...(s>0?[0,j,j+1]:[0,j+1,j]));
    });
    add(geometry(p,uv,idx),bronze);
    function cutBand(m,a,b){
      const rows=[[1.25,a],[1.25,b]];
      sweep(m,(s<0?rows:rows.reverse()).map(([u,r])=>[s*u,r,1]));
    }
    cutBand(brass,.78,.828);
    cutBand(antique,.828,.907);
    cutBand(brass,.907,1.017);
    for(const offs of [.087,.098]){
      const t=1.25-offs;
      ferrule(antique,[[t-.003,1.001],[t,1.008],[t+.003,1.001]]);
    }
  }
  sweep(bronze,[[-.031,1],[-.029,1.025],[-.027,1.029],[.027,1.029],[.029,1.025],[.031,1]].map(([u,m])=>[u,m,0]));
  for(const s of [-1,1]){
    const t=s*.022;
    sweep(brass,[[t-.003,1.03,0],[t,1.054,0],[t+.003,1.03,0]]);
  }
  sweep(brass,[[-.015,1.031,0],[-.014,1.043,0],[.014,1.043,0],[.015,1.031,0]]);

  // Pressed, stepped quatrefoil mounting plate with properly seated slotted screws.
  function plate(x,y){
    function escutcheon(m,scale,z,h,b){
      const sh=new THREE.Shape();
      sh.moveTo(0,.132*scale);
      for(const s of [1,-1]){
        const k=s*scale;
        sh.bezierCurveTo(.034*k,.132*k,.044*k,.113*k,.044*k,.091*k);
        sh.bezierCurveTo(.044*k,.069*k,.048*k,.052*k,.065*k,.036*k);
        sh.bezierCurveTo(.087*k,.017*k,.087*k,-.017*k,.065*k,-.036*k);
        sh.bezierCurveTo(.048*k,-.052*k,.044*k,-.069*k,.044*k,-.091*k);
        sh.bezierCurveTo(.044*k,-.113*k,.034*k,-.132*k,0,-.132*k);
      }
      sh.closePath();
      const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:4});
      const uv=g.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3+.5,uv.getY(i)*3+.5);
      add(g,m,[x,y,z]);
    }
    escutcheon(iron,1,.004,.007,.002);
    escutcheon(cast,.867,.00145,.002,.0009);
    escutcheon(bronze,.948,.012,.002,.001);
    escutcheon(cast,.902,.015,.008,.002);
    for(const [dx,dy,a] of [[0,.093,.72],[0,-.093,-.26],[-.052,0,.2],[.052,0,1.1]]){
      const r=dx===0?.015:.012;
      cyl(antique,[x+dx,y+dy,.024],r,.004,normal,14);
      cyl(screw,[x+dx,y+dy,.027],r*.75,.004,normal,12);
      block(recess,[x+dx,y+dy,.0292],[r*1.04,.0025,.001],0,a);
      cyl(iron,[x+dx,y+dy,.00045],r*.63,.0009,normal,12);
    }
    block(highlight,[x,y,.03],[.053,.115,.017],.006);
    block(cast,[x,y,.038],[.04,.107,.017],.006);
  }

  // Pierced cast-iron corbel, with a small scroll on each exposed cheek.
  for(const x of [-.83,0,.83]){
    const y=rise+.75*x;
    plate(x,y-.216);
    const sh=new THREE.Shape();
    sh.moveTo(-.16,-.157);
    sh.bezierCurveTo(-.189,-.157,-.191,-.139,-.18,-.127);
    sh.lineTo(-.047,-.127);
    sh.lineTo(-.027,-.139);
    sh.lineTo(-.027,-.283);
    sh.lineTo(-.052,-.266);
    sh.bezierCurveTo(-.062,-.212,-.094,-.196,-.16,-.157);
    sh.closePath();
    const voidShape=new THREE.Path();
    voidShape.moveTo(-.047,-.151);
    voidShape.lineTo(-.047,-.211);
    voidShape.bezierCurveTo(-.057,-.187,-.104,-.166,-.122,-.151);
    voidShape.closePath();sh.holes.push(voidShape);
    const g=new THREE.ExtrudeGeometry(sh,{depth:.026,bevelThickness:.002,bevelSize:.002,bevelSegments:1,curveSegments:5});
    const uv=g.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,1+uv.getX(i)*4,1.2+uv.getY(i)*4);
    g.rotateY(pi/2);add(g,cast,[x-.013,y,0]);
    for(const s of [-1,1]){
      const face=x+s*.015;
      tube(highlight,[[face,y-.256,.039],[face,y-.217,.057],[face,y-.19,.083],[face,y-.167,.13],[face,y-.152,.144]],.0042,12,6);
      tube(antique,[[face,y-.153,.048],[face,y-.152,.107],[face,y-.164,.104],[face,y-.179,.079],[face,y-.174,.064],[face,y-.163,.073]],.0026,14,5);
      cyl(brass,[face,y-.164,.075],.006,.006,side,10);
      tube(brass,[[face,y-.138,.045],[face,y-.138,.115],[face,y-.138,.162]],.0019,5,5);
    }
    lathe(cast,[x,y,depth],[[0,-.168],[.014,-.168],[.02,-.161],[.023,-.15],[.021,-.121],[.014,-.115],[.014,-.09],[0,-.09]],Y,16);
    cyl(brass,[x,y-.154,depth],.023,.005,Y,18);
    cyl(brass,[x,y-.117,depth],.021,.005,Y,18);
    cyl(bronze,[x,y-.096,depth],.017,.023,Y,16);
    block(iron,[x,y-.083,depth],[.05,.038,.037],.004,angle);
    block(bronze,[x,y-.07,depth],[.144,.017,.067],.005,angle);
    block(brass,[x,y-.059,depth],[.15,.006,.071],.0025,angle);
    for(const s of [-1,1]){
      cyl(brass,[x,y-.084,depth+s*.021],.012,.006,normal,14);
      block(recess,[x,y-.084,depth+s*.024],[.014,.002,.001],0,-angle);
      cyl(iron,[x+s*.044,y-.081+s*.033,depth],.008,.007,new THREE.Vector3(-.6,.8,0),10);
    }
  }
  for(const [m,parts] of batches){
    const g=mergeGeometries(parts);
    const o=new THREE.Mesh(g,m);o.name=m.name;root.add(o);
  }
  return root;
}
