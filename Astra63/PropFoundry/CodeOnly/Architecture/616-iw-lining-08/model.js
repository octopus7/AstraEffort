import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Internal ceiling corner. Snap (0,0,0) to the wall junction at ceiling level.
// Both arms run 2 m to flush cuts at -X and -Z. Drop 0.495 m, projection 0.378 m.
export const view=[-1.04,-.87,-1.27];

export function createProp(){
  const root=new THREE.Group();root.name='Cast plaster cornice | inside corner';
  const pi=Math.PI,S=Math.sin,C=Math.cos,A=Math.abs,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const pot=new Map();
  function plasterMap(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=c.height=384;
    const ctx=c.getContext('2d'),im=ctx.createImageData(384,384);
    let seed=616;
    const noise=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    for(let y=0,k=0;y<384;y++)for(let x=0;x<384;x++,k+=4){
      const a=x*pi/192,b=y*pi/192;
      const plaster=241+7*S(3*a+2*C(2*b))+3*S(b*7+a)+4*C(6*b-5*a)+14*(noise()-.5);
      const fleck=noise()<.016?noise()*39:0;
      im.data[k]=plaster-fleck;im.data[k+1]=plaster-fleck;im.data[k+2]=plaster-fleck;im.data[k+3]=255;
    }
    ctx.putImageData(im,0,0);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
  }
  const tex=plasterMap();
  function paint(name,color,metalness=0,roughness=.83){
    const m=new THREE.MeshStandardMaterial({name,color,metalness,roughness,map:tex,vertexColors:true,side:THREE.DoubleSide});
    pot.set(m,[]);return m;
  }
  const lime=paint('Warm limestone plaster',0xefdcbc),light=paint('Raised ivory gesso',0xffefd4);
  const dark=paint('Ochre wash in plaster quirks',0x967655),sand=paint('Honey tinted undercuts',0xccac82);
  const blue=paint('Bottle green distemper',0x295659),gold=paint('Aged water gilding',0xc69a4e,.46,.51);
  function store(m,g,value=1){
    const geo=g.index?g.toNonIndexed():g;
    const pos=geo.attributes.position,colors=[];
    if(!geo.attributes.color){
      for(let i=0;i<pos.count;i++){
        const sample=pos.getX(i)+pos.getZ(i),f=value*(.98+.024*S(10*sample+pos.getY(i))+.016*C(28*sample));
        colors.push(f,f,f);
      }
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    pot.get(m).push(geo);
  }
  // The same stepped profile is swept round a true 45 degree mitre.
  const P=[[0,0,lime],[.358,0,lime],[.371,.004,light],[.378,.013,light],[.378,.021,light],
    [.373,.028,light],[.36,.034,lime],[.356,.036,dark],[.356,.041,dark],
    [.365,.041,light],[.365,.061,lime],[.362,.065,sand],[.354,.068,gold],
    [.354,.078,gold],[.349,.081,dark],[.326,.081,sand],[.278,.081,dark],
    [.275,.087,blue],[.275,.142,blue],[.294,.142,sand],[.302,.144,light],
    [.307,.149,light],[.307,.158,lime],[.302,.164,sand],[.283,.166,gold],
    [.282,.172,gold],[.275,.177,dark],[.264,.178,sand]];
  for(let j=0;j<=15;j++){
    const r=j*pi/30;
    P.push([.264-.133*S(r),.181+.128*(1-C(r)),j===0?sand:lime]);
  }
  P.push([.141,.309,gold],[.145,.312,gold],[.145,.319,gold],[.14,.322,dark],
    [.132,.322,dark],[.132,.326,lime],[.14,.33,light],[.142,.336,light],[.139,.342,lime],
    [.127,.346,sand],[.096,.346,blue],[.096,.426,blue],[.116,.426,gold],
    [.119,.429,gold],[.119,.435,gold],[.116,.439,sand],[.106,.44,dark],[.106,.444,sand],
    [.113,.448,light],[.115,.454,lime],[.111,.461,lime],[.101,.466,lime],[.084,.47,sand],
    [.078,.475,lime],[.078,.486,lime],[.071,.493,sand],[.065,.495,sand],[0,.495,lime]);
  function geometry(pts,uv,index){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(index);
    geo.computeVertexNormals();return geo;
  }
  const polygon=P.map(([d,h])=>new THREE.Vector2(d,h));
  const faces=THREE.ShapeUtils.triangulateShape(polygon,[]);
  for(const side of [0,1]){
    function xyz(x,h,d){return side?[-d,-h,-x]:[-x,-h,-d]}
    let path=0;
    for(let j=0;j<P.length;j++){
      const [a,b,m]=P[j],[d,e]=P[(j+1)%P.length],next=path+Math.hypot(d-a,e-b);
      const uv=[2,path,a,path,d,next,2,next].map(t=>t*2);
      const pts=[...xyz(2,b,a),...xyz(a,b,a),...xyz(d,e,d),...xyz(2,e,d)];
      const index=side?[0,2,1,0,3,2]:[0,1,2,0,2,3];
      store(m,geometry(pts,uv,index),j>26&&j<44?.82+.18*Math.sin((j-27)*pi/17):1);
      path=next;
    }
    const cap=geometry(P.flatMap(([d,h])=>xyz(2,h,d)),P.flatMap(([d,h])=>[d*2,h*2]),
      faces.flatMap(f=>side?f:[f[2],f[1],f[0]]));
    store(lime,cap);
    function block(x,h,d,w,height,depth,m,r=.004,l=1){
      const g=new RoundedBoxGeometry(side?depth:w,height,side?w:depth,1,r);
      store(m,g.translate(...xyz(x,h,d)),l);
    }
    // The corner dentil is shared. All the others keep an eighth-metre pitch.
    for(let j=3;j<16;j++){
      const x=(j+.5)*.125;
      block(x,.112,.301,.078,.061,.064,lime,.005,.96+.028*C(j*1.35));
      block(x,.088,.306,.089,.013,.067,light,.002);
      block(x,.138,.302,.068,.008,.052,sand,.002);
    }
    if(side===0)block(.304,.111,.304,.063,.061,.063,lime,.005);
    // Ovolo frieze. Each cast egg has a recessed shell and a gilded tongue.
    for(let j=1;j<16;j++){
      const x=(j+.5)*.125;
      const pts=[],uv=[],idx=[];
      for(let k=0;k<=8;k++)for(let a=0;a<=12;a++){
        const t=(.002+.996*k/8)*pi,q=a/12*pi;
        const rad=.033*S(t)*(.99+.18*C(t));
        pts.push(...xyz(x+rad*C(q),.386-.035*C(t),.095+.90*rad*S(q)));
        uv.push(a/12,k/8);
        const i=k*13+a;
        if(a<12&&k<8)idx.push(i,i+1,i+14,i,i+14,i+13);
      }
      store(light,geometry(pts,uv,idx),.97+.025*C(j+side));
      const shell=[];
      for(let a=0;a<=12;a++){
        const q=(a/12-.5)*pi;
        shell.push(V(...xyz(x+.044*S(q),.361+.064*C(q),.104+.004*C(q))));
      }
      store(gold,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(shell),12,.0041,5,false));
      const dart=x-.0625;
      const verts=[[0,.351,.098],[.013,.363,.102],[.009,.381,.101],[0,.414,.099],
        [-.009,.381,.101],[-.013,.363,.102],[0,.371,.119]];
      const points=verts.flatMap(([dx,h,d])=>xyz(dart+dx,h,d));
      const tri=[];for(let k=0;k<6;k++)tri.push(k,(k+1)%6,6);
      store(gold,geometry(points,verts.flatMap(([dx,h])=>[dx*18+.5,(h-.35)*14]),tri));
    }
    // Short plaster leaves with a distinct arris, pressed into the cove.
    for(let k=1;k<8;k++){
      const x=(k+.5)*.25;
      for(const wing of [-1,0,1]){
        const pts=[],uv=[],idx=[];
        for(let j=0;j<=7;j++)for(let i=0;i<=4;i++){
          const t=j/7,u=i/2-1;
          const r=1.49-t*(wing===0?1.25:.88);
          const offset=wing*.072*t**1.36+u*(.023-.004*A(wing))*(.018+.982*S(t*pi)**.63);
          const relief=.0007+.015*S(t*pi)**.8*(1-.75*A(u));
          const d=.264-(.133-relief)*S(r),h=.181+.128*(1-C(r))+relief*C(r);
          pts.push(...xyz(x+offset,h,d));uv.push(i/4,t);
          const q=j*5+i;
          if(j<7&&i<4)idx.push(q,q+5,q+1,q+1,q+5,q+6);
        }
        store(light,geometry(pts,uv,idx));
      }
    }
  }
  // One draw per finish, with UVs retained for light and texture baking.
  for(const [m,pieces] of pot){
    const g=mergeGeometries(pieces,false);
    for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error('Invalid cornice vertex');
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
