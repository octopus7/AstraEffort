import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.13,1,.61];

export function createProp(){
  // Dimensions below are bench dimensions in millimetres. Batches and pivots are converted together.
  const root=new THREE.Group();
  root.name='Porters ring of brass warded keys';
  const {PI,sin,cos,abs}=Math,TAU=2*PI,V=(...a)=>new THREE.Vector3(...a);
  const axis=V(0,1,0),batches=new Map();
  const mat=(name,color,roughness=.4,metalness=.68)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const mellow=mat('Old yellow brass',0xd99d43,.43,.69),gold=mat('Polished wards',0xf0bb60,.35,.67),
    bright=mat('Burnished edge',0xffd784,.31,.68),rose=mat('Red brass',0xbf7337,.48,.61),
    copper=mat('Copper rings',0x98532c,.47,.66),pit=mat('Darkened recesses',0x694127,.65,.48),
    iron=mat('Blued steel ring',0x3d535a,.46,.72),silver=mat('Wear on iron',0x8e9d9d,.38,.77),
    forest=mat('Bottle green leather',0x275955,.75,.04),edge=mat('Rolled calfskin',0x87421f,.68,.07),
    wax=mat('Waxed flax stitching',0xe9b674,.72,.03),black=mat('Inner barrel',0x2a2a24,.8,.17),
    enamel=mat('Verdigris inlay',0x236661,.52,.42);
  const hoopRadius=30,hoopY=6.6;
  function group(name,angle=0,d=0,y=0){
    const g=new THREE.Group();g.name=name;
    g.position.set(d*sin(angle)*.001,y*.001,d*cos(angle)*.001);
    g.rotation.y=angle;root.add(g);return g;
  }
  function add(g,m,shape,p=[0,0,0],q=null){
    if(q instanceof THREE.Quaternion)shape.applyQuaternion(q);
    else if(q)shape.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)));
    shape.translate(...p);
    if(!batches.has(g))batches.set(g,new Map());
    const parts=batches.get(g);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(shape.index?shape.toNonIndexed():shape);
  }
  function rod(g,m,a,b,r,R=r,n=12){
    const dir=V(...b).sub(V(...a));
    add(g,m,new THREE.CylinderGeometry(R,r,dir.length(),n),dir.clone().multiplyScalar(.5).add(V(...a)).toArray(),
      new THREE.Quaternion().setFromUnitVectors(axis,dir.normalize()));
  }
  function coil(g,m,p,r,t,n=[0,1,0],N=20,k=6){
    add(g,m,new THREE.TorusGeometry(r,t,k,N),p,new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(...n).normalize()));
  }
  function oval(g,m,p,d,n=12){
    add(g,m,new THREE.SphereGeometry(1,n,6).scale(...d),p);
  }
  function tube(g,m,pts,r,N=20,s=6,closed=false){
    add(g,m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed),N,r,s,closed));
  }
  function polygon(list){
    const path=new THREE.Shape();
    path.moveTo(...list[0]);for(let j=1;j<list.length;j++)path.lineTo(...list[j]);
    path.closePath();return path;
  }
  function hole(shape,x,z,w,h=w){
    const path=new THREE.Path();path.absellipse(x,z,w,h,0,TAU,true);shape.holes.push(path);
  }
  function plate(g,m,outline,y,thickness,bevel=.43,curves=7){
    const geom=new THREE.ExtrudeGeometry(outline,{depth:thickness-2*bevel,steps:1,curveSegments:curves,
      bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
    geom.translate(0,0,-(thickness-2*bevel)/2);geom.rotateX(PI/2);
    // Planar islands on both broad faces, short edges projected in their own dominant plane.
    geom.computeBoundingBox();
    const lower=geom.boundingBox.min.toArray(),size=geom.boundingBox.getSize(V()).toArray();
    const pos=geom.getAttribute('position'),normal=geom.getAttribute('normal'),uv=geom.getAttribute('uv');
    for(let k=0;k<pos.count;k+=3){
      const n=V().fromBufferAttribute(normal,k).toArray().map(abs),dominant=n.indexOf(Math.max(...n));
      const a=dominant===0?2:0,b=dominant===1?2:1;
      for(let j=k;j<k+3;j++){
        const p=V().fromBufferAttribute(pos,j).toArray();
        uv.setXY(j,(p[a]-lower[a])/size[a],(p[b]-lower[b])/size[b]);
      }
    }
    add(g,m,geom,[0,y,0]);
  }
  function bead(g,m,x,z,w,h,y,r){
    const path=Array.from({length:20},(_,i)=>[x+w*sin(TAU*i/20),y,z+h*cos(TAU*i/20)]);
    tube(g,m,path,r,24,5,true);
  }
  function turning(g,m,list,N=18){
    add(g,m,new THREE.LatheGeometry(list.map(([z,r])=>new THREE.Vector2(r,z)),N),[0,0,0],[PI/2,0,0]);
  }
  // The screw sleeve at the split has two brass shoulders and a knurled centre.
  const ring=group('Dark steel split hoop',0,0,hoopY);
  coil(ring,iron,[0,0,0],hoopRadius,2.49,[0,1,0],70,10);
  const gate=group('Threaded keeper',-1.94,hoopRadius,hoopY);
  for(const k of [-1,1]){
    rod(gate,rose,[k*4.4,0,-.48],[k*7.8,0,-.48],3.29,2.91,16);
    rod(gate,gold,[k*4.6,0,-.48],[k*5.57,0,-.48],3.58,3.58,16);
  }
  rod(gate,mellow,[-4.46,0,-.48],[4.46,0,-.48],3.55,3.55,16);
  for(let j=0;j<18;j++){
    const a=j*TAU/18;
    rod(gate,j%3?bright:rose,[-3.99,3.53*sin(a),3.53*cos(a)-.48],[3.99,3.53*sin(a),3.53*cos(a)-.48],.23,.23,5);
  }
  // Hand-sewn loop on the fixed side of the ring. Fold rolled around the actual hoop.
  const fob=group('Stitched leather grip',PI+.17,hoopRadius,hoopY);
  const tongue=()=> {
    const path=new THREE.Shape();
    path.moveTo(-6.7,.2);path.lineTo(-7.1,5);path.bezierCurveTo(-7.8,10,-14.7,10.8,-14.7,21.6);
    path.bezierCurveTo(-14.7,41,14.7,41,14.7,21.6);
    path.bezierCurveTo(14.7,10.8,7.8,10,7.1,5);path.lineTo(6.7,.2);path.closePath();
    return path;
  };
  plate(fob,edge,tongue(),-4.62,2.35,.56,9);
  plate(fob,forest,tongue(),2.953,2.42,.51,9);
  const fold=Array.from({length:11},(_,j)=>{
    const a=PI*j/10;return [0,-.771+3.71*cos(a),.28-4.51*sin(a)];
  });
  for(let j=0;j<10;j++){
    const A=V(...fold[j]),B=V(...fold[j+1]),dir=B.clone().sub(A);
    add(fob,forest,new THREE.BoxGeometry(14.3,2.47,dir.length()+.34),A.add(B).multiplyScalar(.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(V(0,0,1),dir.normalize()));
  }
  plate(fob,edge,polygon([[-5.8,5.1],[5.8,5.1],[9.2,11.4],[12.3,17.8],[12.3,25.4],
    [8.2,31.1],[0,34.7],[-8.2,31.1],[-12.3,25.4],[-12.3,17.8],[-9.2,11.4]]),-.901,5.72,.64);
  for(const y of [-5.845,4.183]){
    for(let j=0;j<25;j++){
      const a=-2.431+j*.198;
      const P=t=>[12.66*sin(t),y,21.76+12.63*cos(t)];
      rod(fob,wax,P(a),P(a+.116),.272,.272,5);
    }
    rod(fob,copper,[0,y-.23,7.26],[0,y+.23,7.26],2.31,2.31,16);
    oval(fob,gold,[0,y,7.26],[1.93,.823,1.93]);
    coil(fob,pit,[0,y,21.54],8.281,.419,[0,1,0],28);
    coil(fob,mellow,[0,y,21.54],7.62,.42,[0,1,0],28);
  }
  // A compass rose impressed on the pull, not a printed label.
  const star=Array.from({length:16},(_,j)=>{
    const d=j%2?1.8:j%4===0?6.13:4.53;
    return [d*sin(j*PI/8),21.54+d*cos(j*PI/8)];
  });
  plate(fob,rose,polygon(star),4.275,.325,.074);
  oval(fob,bright,[0,4.51,21.54],[1.27,.53,1.27]);
  // Each key can swing independently about its small steel connecting link.
  const keys=[
    {a:-1.133,name:'Short cabinet key',metal:rose,end:72,neck:29,width:3.46},
    {a:-.403,name:'Trefoil gate key',metal:mellow,end:103,neck:31,width:3.92},
    {a:.31,name:'Octagonal barrel key',metal:gold,end:90,neck:32,width:4.06},
    {a:1.039,name:'Oval ward key',metal:mellow,end:77,neck:28,width:3.46}
  ];
  keys.forEach(({a,name,metal,end,neck,width:w},i)=>{
    const link=group(name+' connecting link',a,hoopRadius+3.9,7.05);
    const chain=Array.from({length:24},(_,j)=>[0,5.84*cos(j*TAU/24),10.77*sin(j*TAU/24)]);
    tube(link,i===1||i===3?silver:iron,chain,1.19,28,7,true);
    rod(link,bronzeTone(i),[-.03,5.83,-1.81],[.03,5.83,1.81],1.59,1.59,10);
    const key=group(name,a,hoopRadius+3.9,5.53);
    let shape=new THREE.Shape();
    // Bows are pierced, with the raised beading and rims repeated on their reverse.
    if(i===0){
      shape.moveTo(0,2.53);shape.bezierCurveTo(-9,2.53,-14,6.2,-14,14.7);
      shape.quadraticCurveTo(-13.8,22,-7.23,24.38);shape.lineTo(-3.2,29.5);
      shape.lineTo(3.2,29.5);shape.lineTo(7.23,24.38);
      shape.quadraticCurveTo(13.8,22,14,14.7);shape.bezierCurveTo(14,6.2,9,2.53,0,2.53);
      hole(shape,0,13.77,9.53,7.89);
      plate(key,metal,shape,0,4.08,.58,8);
      for(const s of [-1,1]){
        bead(key,gold,0,13.78,11.61,9.42,s*2.03,.463);
        oval(key,copper,[0,s*2.1,24.6],[2.37,.67,1.77]);
        oval(key,bright,[0,s*2.58,24.6],[1.5,.456,1.01]);
      }
    }else if(i===1){
      shape.moveTo(0,2.4);shape.bezierCurveTo(6.88,2.4,9.3,7.34,8.3,12.08);
      shape.bezierCurveTo(20.8,10.76,19.1,30.95,7.15,27.68);shape.lineTo(3.58,32.5);
      shape.lineTo(-3.58,32.5);shape.lineTo(-7.15,27.68);
      shape.bezierCurveTo(-19.1,30.95,-20.8,10.76,-8.3,12.08);
      shape.bezierCurveTo(-9.3,7.34,-6.88,2.4,0,2.4);
      hole(shape,0,10.75,5.78);
      for(const s of [-1,1])hole(shape,9.029*s,20.03,5.103);
      plate(key,metal,shape,0,4.01,.58,8);
      for(const s of [-1,1]){
        for(const [x,z,r] of [[0,10.75,6.72],[9.029,20.03,6.07],[-9.029,20.03,6.07]]){
          coil(key,bright,[x,2.015*s,z],r,.445,[0,1,0],20);
        }
        coil(key,rose,[0,2*s,21.4],3.182,.62);
        oval(key,enamel,[0,2.06*s,21.4],[2.62,.894,2.62]);
        oval(key,gold,[0,2.939*s,21.4],[.839,.221,.839],8);
      }
    }else if(i===2){
      shape=polygon([[-6.204,2.76],[6.204,2.76],[13.62,10.3],[13.62,22.2],[5.33,30.3],
        [4.1,33],[-4.1,33],[-5.33,30.3],[-13.62,22.2],[-13.62,10.3]]);
      const cut=[[-4.5,6.24],[4.5,6.24],[9.58,11.36],[9.58,20.17],[4.36,25.18],
        [-4.36,25.18],[-9.58,20.17],[-9.58,11.36]];
      shape.holes.push(polygon(cut.reverse()));
      plate(key,metal,shape,0,4.3,.704);
      for(const s of [-1,1]){
        const contour=cut.map(([x,z])=>[1.19*x,s*2.159,15.9+(z-15.9)*1.19]);
        for(let k=0;k<8;k++)rod(key,copper,contour[k],contour[(k+1)%8],.361,.361,5);
        for(const x of [-11.55,11.55])oval(key,bright,[x,2.124*s,15.913],[1.27,.494,1.27],9);
      }
    }else{
      shape.absellipse(0,15.495,11.208,12.861,0,TAU,false);
      hole(shape,0,15.034,7.047,8.867);
      plate(key,metal,shape,0,4.18,.68,14);
      for(const s of [-1,1]){
        bead(key,gold,0,15.43,9.94,11.72,s*2.094,.447);
        bead(key,pit,0,15.07,7.83,9.5,s*2.033,.29);
        for(const x of [-6.43,6.43])oval(key,bright,[x,s*1.995,23.74],[1.26,.584,1.26],8);
      }
    }
    // Turned collar, barrel, bit shoulder and dark hollow pilot bore.
    const b=end-23.5,t=neck;
    turning(key,metal,[[t-2,w*.71],[t-.32,w+.56],[t+.86,w+.97],[t+3,w+.97],[t+4,w+.34],
      [t+5,w],[b-3,w*.941],[b-2,w+.067],[b,w+.33],[end-1.1,w+.282],[end,w-.32]],18);
    turning(key,bronzeTone(i),[[t+.46,w+.921],[t+.71,w+1.149],[t+1.71,w+1.149],[t+2,w+.92]]);
    turning(key,bright,[[t+3.98,w+.32],[t+4.299,w+.683],[t+5.147,w+.683],[t+5.57,w-.022]]);
    turning(key,pit,[[b-4,w-.147],[b-3.358,w+.237],[b-1.28,w+.25],[b-1.1,w]]);
    turning(key,gold,[[b-3.421,w+.09],[b-3.228,w+.56],[b-2.11,w+.56],[b-1.84,w+.179]]);
    turning(key,bright,[[end,w-.32],[end+.06,w*.59],[end-.398,w*.475]]);
    turning(key,pit,[[end-.398,w*.475],[end-4.05,w*.475]]);
    rod(key,black,[0,0,end-4.4],[0,0,end-3.95],w*.475,w*.475,14);
    if(i===1){
      turning(key,copper,[[t+11,w-.12],[t+12,w+.24],[t+20,w+.24],[t+21,w-.13]]);
      for(let j=0;j<3;j++)coil(key,j===1?gold:bright,[0,0,t+13+j*3],w+.174,.458,[0,0,1],16);
    }
    if(i===2||i===3){
      for(const s of [-1,1]){
        rod(key,bright,[0,(w-.11)*s,t+6.48],[0,(w-.275)*s,b-5.02],.437,.391,6);
      }
    }
    // Traditionally filed profiles, differing ward patterns and key depths.
    const flags=[
      [[1,0],[15.22,0],[15.22,5.13],[10.779,5.13],[10.779,9.498],[15.22,9.498],[15.22,18.62],[11.57,18.62],[11.57,14.8],[8.46,14.8],[8.46,18.62],[1,18.62]],
      [[1,0],[10.32,0],[10.32,2.73],[16.521,2.73],[16.521,7.271],[13.23,7.271],[13.23,11.83],[16.521,11.83],[16.521,18.51],[6.342,18.51],[6.342,15.53],[1,15.53]],
      [[1,0],[16.88,0],[16.88,6.323],[12.43,6.323],[12.43,4.605],[8.318,4.605],[8.318,11.556],[12.43,11.556],[12.43,9.239],[16.88,9.239],[16.88,18.4],[1,18.4]],
      [[1,0],[12.171,0],[12.171,3.68],[15.711,3.68],[15.711,7.42],[11.9,7.42],[11.9,10.97],[15.711,10.97],[15.711,18.49],[9.02,18.49],[9.02,15.68],[1,15.68]]
    ];
    function bit(profile,side){
      const start=b+1.925;
      const outlines=polygon(profile.map(([x,z])=>[x*side,z+start]));
      if(i===1||i===3){
        outlines.holes.push(polygon([[6.415,5.394],[9.256,5.394],[9.256,11.493],[6.415,11.493]].map(([x,z])=>[x*side,z+start])));
      }
      plate(key,metal,outlines,0,4.484,.474);
      for(const s of [-1,1]){
        const y=s*2.255;
        for(const x of [4.091,4.829]){
          rod(key,x<4.5?bronzeTone(i):gold,[side*x,y,start+.82],[side*x,y,start+14.637],.276,.277,5);
        }
      }
    }
    bit(flags[i],i<2?-1:1);
    if(i===1)bit([[1,0],[13,0],[13,5.532],[10.493,5.532],[10.493,12.137],[13,12.137],[13,18.367],[8.774,18.367],[8.774,15.531],[1,15.531]],1);
  });
  function bronzeTone(i){return i%2?rose:copper}
  for(const [g,parts] of batches){
    for(const [m,gs] of parts){
      const geo=mergeGeometries(gs);geo.scale(.001,.001,.001);
      const part=new THREE.Mesh(geo,m);part.name=m.name;g.add(part);
    }
    if(g.name.endsWith('key')){
      const bounds=new THREE.Box3().setFromObject(g,true);
      g.position.y-=bounds.min.y;
    }
  }
  // The feet of the collars and the leather roll support the set on a horizontal surface.
  const bounds=new THREE.Box3().setFromObject(root,true);
  const off=bounds.getCenter(V());off.y=bounds.min.y;
  for(const g of root.children)g.position.sub(off);
  return root;
}
