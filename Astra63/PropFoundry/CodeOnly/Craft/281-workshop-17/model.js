import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[-1.08,2.48,1];

function pattern(kind){
  const c=document.createElement('canvas'); c.width=c.height=512;
  const g=c.getContext('2d');
  g.fillStyle=kind==='grain'?'#f8ebd7':'#dfe5ea';
  g.fillRect(0,0,512,512);
  if(kind==='grain'){
    let seed=418;
    const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    for(let i=0;i<630;i++){
      const x=rnd()*512,y=rnd()*820-260,h=15+360*rnd(),f=rnd()*6.28;
      g.beginPath();
      g.strokeStyle=i%3?'#5b2e16':'#fffbe8'; g.globalAlpha=.04+.16*rnd();
      g.lineWidth=rnd()**2*3.5+.5;
      for(let j=0;j<h;j+=4){
        const u=x+3*Math.sin((y+j)*.027+f)+6*Math.sin((y+j)*.008+x*.09);
        if(!j)g.moveTo(u,y+j);else g.lineTo(u,y+j);
      }
      g.stroke();
    }
  }else{
    // One visible bevel per tooth, plus a shallower second pass on double-cut files.
    function strokes(slope,step,alpha){
      g.globalAlpha=alpha;
      for(let x=-512;x<=1024;x+=step){
        for(const [offset,width,col] of [[-4,5,'#ffffff'],[1,7,'#515d69'],[5,3,'#9ca8b2']]){
          g.lineWidth=width; g.strokeStyle=col; g.beginPath();
          g.moveTo(x+offset,0);g.lineTo(x+offset+slope*512,512);g.stroke();
        }
      }
    }
    strokes(.5,32,1);
    if(kind==='double')strokes(-.75,32,.72);
  }
  const tex=new THREE.CanvasTexture(c);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  return tex;
}

export function createProp(){
  const bundle=new THREE.Group();
  const PI=Math.PI,grain=pattern('grain'),single=pattern('single'),double=pattern('double');
  const mat=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const hardwood=[
    mat('Shellacked cherry',0xb6542d,.41,0,grain),
    mat('Smoked beech',0x935034,.53,0,grain),
    mat('Old honey ash',0xd88e47,.42,0,grain),
    mat('Forest green stained ash',0x306259,.45,0,grain),
    mat('Golden maple',0xe2a25d,.44,0,grain)
  ];
  const hot=mat('Fire darkened tangs',0x50565b,.49,.53);
  const dark=mat('Tempered grooves',0x303b43,.5,.55);
  const flank=mat('Honed steel arrises',0xb1b9bf,.27,.68);
  const cut=[
    mat('Bastard cut steel',0x8593a0,.45,.66,double),
    mat('Oil tempered single cut',0x697d8d,.41,.65,single),
    mat('Fine cut steel',0x9daab4,.44,.66,single),
    mat('Blackened crosscut',0x788992,.43,.64,double),
    mat('Rasped steel',0x8b969b,.4,.63,double)
  ];
  const brass=mat('Aged brass sockets',0xc6893e,.36,.72);
  const gold=mat('Polished brass piping',0xe8b461,.29,.74);
  const bronze=mat('Oxidised bronze',0x956833,.42,.63);
  const leather=mat('Waxed saddle leather',0x8a4027,.63);
  const piping=mat('Burnished leather edge',0xc0713c,.57);
  const inside=mat('Strap lining',0x512a20,.81);
  const hole=mat('Punched leather',0x382422,.78);
  function put(parent,geo,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o;
  }
  function lathe(p,m,profile,n=24){
    const geo=new THREE.LatheGeometry(profile.map(([x,r])=>new THREE.Vector2(r,x)),n);
    geo.rotateZ(-PI/2);
    return put(p,geo,m);
  }
  function handle(p,i,len,r){
    const grip=hardwood[i],metal=i===1||i===4?flank:brass;
    const neck=i%2?.66:.59;
    const shape=[[0,0],[.006,.24],[.022,.53],[.047,.73],[.082,.87],[.14,.96],[.22,1],
      [.31,.99],[.45,.925],[.57,.84],[.7,neck+.095],[.8,neck],[.87,neck-.018],
      [.92,neck+.016],[.965,.706],[.992,.715],[1,.7],[1,0]];
    const stem=len-18;
    lathe(p,grip,shape.map(([t,v])=>[t*stem-len,v*r]));
    // Dark lathe-cut rings at the butt and shoulder.
    for(const [t,w,v] of [[.14,1.5,.966],[.162,.7,.986],[.962,1.8,.711]]){
      const x=stem*t-len;
      lathe(p,inside,[[x-w*.5,v*r-.17],[x-w*.5,v*r],[x+w*.5,v*r+.21],[x+w*.5,v*r-.1]]);
    }
    const s=r*.706;
    lathe(p,metal,[[-19.8,0],[-19.8,s-.3],[-19,s+.4],[-17,s+.4],[-16,s],[-3,s-.55],
      [-1.4,s-.7],[0,s-1.9],[0,0]]);
    lathe(p,bronze,[[-16,s+.12],[-14.75,s+.063],[-14.65,s-.12]]);
    lathe(p,i===4?brass:gold,[[-5,s-.42],[-4.65,s+.1],[-2.7,s+.04],[-2.5,s-.7]]);
    lathe(p,dark,[[-1,0],[-1,s-2],[.55,s-2],[1,s-2.5],[1,0]],16);
  }
  // Each row sweeps an actual file section along its tapered shank.
  // Section coordinates follow the perimeter in the YZ plane.
  function section(kind,w,h){
    if(kind==='round')return Array.from({length:20},(_,i)=>[Math.cos(PI*i/10)*h*.5,Math.sin(PI*i/10)*w*.5]);
    if(kind==='half')return Array.from({length:15},(_,i)=>[Math.sin(PI*i/14)*h-h*.38,-Math.cos(PI*i/14)*w*.5]);
    if(kind==='three')return [[-h*.34,-w*.46],[-h*.28,-w*.49],[h*.59,-w*.027],[h*.59,w*.027],[-h*.28,w*.49],[-h*.34,w*.46]];
    const a=w/2,b=h/2,v=.78;
    return [[b,-a+v],[b,a-v],[b-v,a],[-b+v,a],[-b,a-v],[-b,-a+v],[-b+v,-a],[b-v,-a]];
  }
  function blade(p,i,kind,length,w,h,point,pitch){
    const sectionPts=section(kind,w,h),count=sectionPts.length;
    function skin(m,rings,which=()=>true,cap=false){
      const geo=new THREE.BufferGeometry(),pos=[],uv=[],idx=[];
      let arc=0;
      for(let j=0;j<count;j++){
        const a=sectionPts[j],b=sectionPts[(j+1)%count],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
        if(which(j)){
          const k=pos.length/3;
          for(let t=0;t<rings.length;t++){
            const [x,sy,sz]=rings[t];
            pos.push(x,a[0]*sy,a[1]*sz,x,b[0]*sy,b[1]*sz);
            uv.push(x/pitch,arc/pitch,x/pitch,(arc+len)/pitch);
            if(t){
              const q=k+t*2;
              idx.push(q-2,q-1,q+1,q-2,q+1,q);
            }
          }
          if(cap){
            const q=pos.length/3;
            pos.push(length,0,0); uv.push(0,0);idx.push(q-2,q-1,q);
          }
        }
        arc+=len;
      }
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.setIndex(idx);geo.computeVertexNormals();put(p,geo,m);
    }
    const chamfer=j=>kind==='flat'?j%2===1:kind==='three'?j%2===0:false;
    const tip=point,thickness=kind==='flat'?.64:point;
    const tangY=Math.min(1,6.9/h),tangZ=Math.min(1,7.2/w);
    skin(hot,[[-3,tangY,tangZ],[8,tangY,tangZ],[20,.98,.93],[24,1,1]]);
    skin(flank,[[24,1,1],[30,1,1]]);
    const body=[[30,1,1],[length*.52,1,1],[length*.68,.986,.976],[length*.84,(1+thickness)*.5,(1+tip)*.5],[length-2,thickness,tip]];
    skin(cut[i],body,j=>!chamfer(j));
    if(kind==='three'||kind==='flat')skin(flank,body,chamfer);
    skin(flank,[[length-2,thickness,tip],[length-.55,thickness*.968,tip*.979],[length,thickness*.83,tip*.9]],undefined,true);
  }
  // Offsets leave the staggered ferrules visible, with two handles cradled on the lower three.
  const tools=[
    ['flat', -67,11.55, 31,-.032,-.013,122,14.2,247,25,8,.58,33],
    ['three',-71,11.3, 0,-.023,.009,108,13.3,272,20,15,.34,29],
    ['flat', -63,11.78,-31,-.033,.017,117,14.25,207,22,7,.46,26],
    ['round',-73,32.5,-15,-.083,.006,102,12.2,220,13.5,13.5,.135,28],
    ['half', -59,32.5,15,-.084,-.003,124,14.1,249,25,12,.22,32]
  ];
  for(let i=0;i<tools.length;i++){
    const [kind,x,y,z,pitch,yaw,len,r,l,w,h,tip,tooth]=tools[i];
    const piece=new THREE.Group();piece.position.set(x,y,z);piece.rotation.order='YXZ';
    piece.rotation.y=yaw;piece.rotation.z=pitch;bundle.add(piece);
    handle(piece,i,len,r);blade(piece,i,kind,l,w,h,tip,tooth);
  }
  function cord(m,points,r,closed=false){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed);
    put(bundle,new THREE.TubeGeometry(curve,points.length*3,r,8,closed),m);
  }
  // A fitted strap follows the six outer contact points rather than a circular band.
  const cx=-16;
  const belt=new THREE.Shape();
  belt.moveTo(-43,3.2);belt.lineTo(42,3.2);belt.quadraticCurveTo(47,3.2,47,8);
  belt.lineTo(47,13);belt.quadraticCurveTo(47,16,43,19);
  belt.lineTo(25,34);belt.quadraticCurveTo(21,37.5,15,37.5);
  belt.lineTo(-16,37.5);belt.quadraticCurveTo(-21,37.5,-25,33);
  belt.lineTo(-45,17);belt.quadraticCurveTo(-48,15,-48,12);
  belt.lineTo(-48,8);belt.quadraticCurveTo(-48,3.2,-43,3.2);
  const inner=new THREE.Path();
  inner.moveTo(-42,6);inner.lineTo(41,6);inner.quadraticCurveTo(44,6,44,9);
  inner.lineTo(44,13);inner.lineTo(23,31);inner.quadraticCurveTo(19,34.8,15,34.8);
  inner.lineTo(-16,34.8);inner.quadraticCurveTo(-20,34.8,-23,31);
  inner.lineTo(-45,13);inner.lineTo(-45,9);inner.quadraticCurveTo(-45,6,-42,6);
  const path=belt.getPoints(4);
  belt.holes.push(inner);
  const band=new THREE.ExtrudeGeometry(belt,{depth:22,bevelSegments:2,bevelThickness:.66,bevelSize:.52,curveSegments:6});
  band.rotateY(-PI/2);put(bundle,band,leather,cx+11);
  for(const x of [cx-9,cx+9]){
    cord(piping,path.slice(0,-1).map(pt=>[x,pt.y,pt.x]),.87,true);
  }
  // Folded tongue, keeper and rounded rectangular buckle.
  function box(m,x,y,z,w,h,d,r){
    return put(bundle,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  }
  box(inside,cx,38.4,-3,20,2.3,39,.94);
  box(leather,cx,39.4,-3,19.7,2,38,.85);
  const loop=[[-11,-18],[-14,-15],[-14,-1],[-11,2],[11,2],[14,-1],[14,-15],[11,-18]];
  cord(gold,loop.map(([x,z])=>[x+cx,41,z]),1.9,true);
  box(bronze,cx,41,-16,21,4,4,1.85);
  box(gold,cx,42.4,-6,2.55,2.7,18,1.15).rotation.x=.072;
  for(const z of [-7,8,15]){
    put(bundle,new THREE.CylinderGeometry(1.53,1.53,.6,10),hole,cx,40.5,z);
  }
  const tongue=box(leather,cx,34.9,25.4,19.7,2.6,24,1.25);
  tongue.rotation.x=.655;
  const keeper=box(brass,cx,33.65,30,24,4.1,5,1.2);keeper.rotation.x=.655;
  for(const x of [-7,7]){
    const rivet=put(bundle,new THREE.SphereGeometry(1.7,10,6),gold,cx+x,25.5,-36.5);
    rivet.scale.y=.83;
  }
  const bounds=new THREE.Box3().setFromObject(bundle,true),ctr=bounds.getCenter(new THREE.Vector3());
  // Millimetres to metres. Contact at the lowest wooden grip or steel tip.
  bundle.scale.setScalar(.001);
  bundle.position.set(-ctr.x*.001,-bounds.min.y*.001,-ctr.z*.001);
  return bundle;
}
