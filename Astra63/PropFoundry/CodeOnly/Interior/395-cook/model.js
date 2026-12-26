import * as THREE from 'three';

// 나무 국자걸이. Wall rack, 800 mm wide. Origin at the lowest ladle,
// centred in the XZ footprint. Back of the mounting board faces -Z.
export const view = [0.37,0.19,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='나무 국자걸이';
  const {PI,cos,sin,sqrt,pow,abs}=Math, tau=2*PI;
  const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const C=n=>new THREE.Color(n);
  const shade=(c,t)=>c.clone().multiplyScalar(t);
  let seed=395929;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

  // Long wash strokes separate at the knots, producing growth lines that
  // continue across the corners and along the carved surfaces of the bowls.
  function grain() {
    if(typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=1024; canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff8ef';
    ctx.fillRect(0,0,1024,512);
    const knots=[[197,235,0.82],[766,316,1],[535,95,0.74],[478,464,0.56]];
    function warp(x,y) {
      let dy=4*sin(x/99+y/72)+2.4*cos(x/55-y/62);
      for(const [u,v,k] of knots) {
        const d=(y-v)/k;
        dy+=26*k*d/sqrt(d*d+36)*Math.exp(-pow((x-u)/(k*85),2)-pow(d/69,2));
      }
      return y+dy;
    }
    ctx.lineCap='round';
    for(let j=0;j<635;j++) {
      const y=random()*530-9;
      const x0=j<155?-10:random()*1100-84;
      const len=j<155?1048:34+random()*350;
      ctx.beginPath();
      ctx.moveTo(x0,warp(x0,y));
      for(let i=1;i<=58;i++) {
        const x=x0+len*i/58;
        ctx.lineTo(x,warp(x,y)+sin(i*0.45+y)*0.37);
      }
      ctx.strokeStyle=random()<0.34?'#fffbde':'#652904';
      ctx.lineWidth=j<87?2+random()*14:0.7+random()*2;
      ctx.globalAlpha=j<87?0.066:0.065+random()*0.19;
      ctx.stroke();
    }
    for(const [x,y,r] of knots) {
      for(let j=0;j<5;j++){
        ctx.beginPath();
        ctx.ellipse(x,y,(10+8*j)*r,(4+3*j)*r,0.035,0,tau);
        ctx.fillStyle='#732f0d';
        ctx.globalAlpha=0.12;
        ctx.fill();
        ctx.strokeStyle='#5a2107';ctx.lineWidth=2;ctx.stroke();
      }
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name='Gouged timber growth lines';
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }
  const batches=[];
  function material(name,roughness,metalness=0,map=null) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
    const b={mat,p:[],rgb:[],uv:[]};
    batches.push(b);
    return b;
  }
  const wood=material('Natural wood grain | Oak maple and cherry',0.56,0,grain());
  const ring=material('Polished wood | Turned edges',0.48);
  const cord=material('Waxed hemp | Hanging loops',0.8);
  const thread=material('Dyed linen | Handle bindings',0.78);
  const iron=material('Hand forged iron | Nail heads',0.48,0.68);
  const groove=material('Darkened cut edges and old checks',0.8);
  const crack=C(0x533023);
  let M=new THREE.Matrix4(), plane='board', grainShift=0;
  const buffed=[];
  function local(x,y,z,ry,rz,fn) {
    const prev=M;
    M=M.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(
      new THREE.Euler(0,ry,rz,'ZXY')).setPosition(x,y,z));
    fn();
    M=prev;
  }
  function tri(b,a,d,f,ca,cd=ca,cf=ca) {
    const e=M.elements;
    for(const [x,y,z] of [a,d,f]) {
      b.p.push(0.001*(e[0]*x+e[4]*y+e[8]*z+e[12]),
               0.001*(e[1]*x+e[5]*y+e[9]*z+e[13]),
               0.001*(e[2]*x+e[6]*y+e[10]*z+e[14]));
      if(plane==='board') b.uv.push(x/850+0.5,(y-409)/185+z/1550);
      else if(plane==='peg') b.uv.push((z+270)/398,x/126+y/164+0.52);
      else b.uv.push((y+462)/516,0.48+grainShift+x/247+sin(y/52)*0.042+z/790);
    }
    b.rgb.push(ca.r,ca.g,ca.b,cd.r,cd.g,cd.b,cf.r,cf.g,cf.b);
  }
  function quad(b,a,d,f,g,ca,cd=ca,cf=ca,cg=ca){
    tri(b,a,d,f,ca,cd,cf);
    tri(b,a,f,g,ca,cf,cg);
  }
  function bridge(b,A,B,c1,c2=c1,grain=0.04) {
    for(let i=0;i<A.length;i++) {
      const j=(i+1)%A.length;
      const v=1+grain*sin(i*1.71+A[i][1]/28);
      const c=shade(c1,v),d=shade(c2,v);
      quad(b,A[i],A[j],B[j],B[i],c,c,d,d);
    }
  }
  function fan(b,row,p,col,flip=false,centerCol=col) {
    for(let j=0;j<row.length;j++){
      const k=(j+1)%row.length;
      tri(b,p,row[flip?k:j],row[flip?j:k],centerCol,col,col);
    }
  }
  function wheel(x,y,z,rx,ry,n=16,phase=0) {
    return arr(n,i=>[x+cos(tau*i/n+phase)*rx,y+sin(tau*i/n+phase)*ry,z]);
  }
  function turn(b,x,y,c,rows,n=16,slope=0,phase=0) {
    let prev,last;
    rows.forEach(([z,r,k],i)=>{
      const cy=y+slope*z, color=shade(c,k);
      const row=wheel(x,cy,z,r,r,n,phase);
      if(prev) bridge(b,prev,row,last,color);
      if(i===0||i===rows.length-1) fan(b,row,[x,cy,z],color,i===0);
      last=color;prev=row;
    });
  }
  function routedBoard() {
    const outline=[[-400,475],[-392,462],[-371,451],[-266,452],[-161,449],[-90,452],
      [76,451],[154,453],[353,447],[381,452],[397,464],[400,476],[399,528],[389,544],
      [366,554],[268,552],[135,556],[50,553],[-39,555],[-190,554],
      [-329,559],[-375,556],[-394,548],[-400,534]];
    const center=504,oak=C(0xa25b34);
    let prev,c;
    for(const [z,inset,v] of [[-111,7,0.72],[-106,1,0.9],[-65,0,0.84],
         [-58,2,1.01],[-52,8,1.22],[-51,11,1]]) {
      const row=outline.map(([x,y])=>[x-inset*pow(abs(x/400),7)*Math.sign(x),
        y-inset*Math.sign(y-center)*Math.min(1,abs(y-center)/44),z]);
      const col=shade(oak,v);
      if(prev) bridge(wood,prev,row,c,col,0.07);
      if(z===-111||z===-51) fan(wood,row,[0,center,z],col,z===-111,shade(oak,v*0.93));
      prev=row;c=col;
    }
    for(const sign of [-1,1]) {
      const row=arr(15,j=>{
        const x=-360+j*720/14;
        return [x,504+sign*33+1.8*sin(j*0.86),-50.65];
      });
      for(let j=0;j<row.length-1;j++){
        const [x,y,z]=row[j],[X,Y]=row[j+1];
        const w1=j===0?0.1:1.21,w2=j===row.length-2?0.1:1.21;
        quad(groove,[x,y-w1,z],[X,Y-w2,z],[X,Y+w2,z],[x,y+w1,z],C(0x723921));
        quad(ring,[x,y-2*w1,z],[X,Y-2*w2,z],[X,Y-w2,z],[x,y-w1,z],C(0xc47c49));
      }
    }
    for(const sign of [-1,1]) {
      const x=sign*353,y=503;
      turn(iron,x,y,C(0x534039),[[-54,13,0.67],[-50,14,0.78],[-47,12,1.17]],12);
      turn(iron,x,y,C(0x706056),[[-49,9,0.72],[-44,11,0.94],[-41,8,1.38]],4,0,sign*0.12+0.62);
      const center=sign<0?489:519;
      // A narrow split just short of the end grain.
      const path=[[383,0,4],[360,0.8,2.8],[347,2.4,1.8],[331,1.7,1.4],[313,4.7,0.05]];
      for(let k=1;k<path.length;k++){
        const [a,b,w]=path[k-1],[d,e,h]=path[k];
        const p=[[a*sign,center+b,-50.55],[d*sign,center+e,-50.55],
          [d*sign,center+e-h,-50.55],[a*sign,center+b-w,-50.55]];
        quad(groove,...(sign===1?p:p.reverse()),crack);
      }
    }
  }
  routedBoard();
  // Four turned pegs. Leave one partly exposed so the retaining lip and
  // collar can be seen even when the other three carry the ladles.
  const pegs=[-269,-90,85,260];
  plane='peg';
  for(const x of pegs) local(x,493,0,0,0,()=>{
    turn(groove,0,0,crack,[[-55,27,0.68],[-49,27,0.86],[-47,25,1.1]],16,0.18);
    turn(wood,0,0,C(0xbe7741),[[-53,23,0.78],[-47,24,1.01],[-41,24,1.08],[-35,18,1.16],
      [-32,15,0.8],[-23,14,0.85],[26,13.4,1.05],[34,15,0.85],
      [38,20.8,1.09],[47,21.1,1.14],[52,18.6,1],[54,14.3,1.25]],16,0.18);
    turn(ring,0,0,C(0x78422c),[[29,14.38,0.86],[32,14.86,1.14],[33,14,0.9]],16,0.18);
    turn(ring,0,0,C(0xaa6035),[[53.8,12,0.76],[54.6,11,1],[55,9.4,1.26]],16,0.18);
  });

  function string(path,r,color,closed=true) {
    const curve=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...p)),closed);
    const segments=path.length*3;
    const geom=new THREE.TubeGeometry(curve,segments,r,6,closed);
    const attr=geom.getAttribute('position');
    const indices=geom.index.array;
    const P=i=>[attr.getX(i),attr.getY(i),attr.getZ(i)];
    const tint=i=>shade(color,0.945+0.104*cos(1.95*i));
    for(let j=0;j<indices.length;j+=3) {
      const a=indices[j],b=indices[j+1],c=indices[j+2];
      tri(cord,P(a),P(b),P(c),tint(a),tint(b),tint(c));
    }
    geom.dispose();
  }
  function handleRing(material,rows,color,n=16){
    let prev,old;
    rows.forEach(([y,w,d,z,k,x=0],j)=>{
      const row=arr(n,i=>[x+w*sin(tau*i/n),y,z+d*cos(tau*i/n)]);
      const col=shade(color,k);
      if(prev) bridge(material,prev,row,old,col,0.05);
      if(j===0||j===rows.length-1) fan(material,row,[x,y,z],col,j===0);
      prev=row; old=col;
    });
  }
  function grip(c,cy,hy,accent,size) {
    const n=20;
    let prev,old;
    // The bore for the hemp cord passes all the way through the cap.
    const courses=[[8.2,8.2,-9,0.59],[19,22,-10,0.85],[23,26,-6,1.13],
      [23,26,5,1.02],[19.5,22.5,10,1.29],[10.2,10.4,10,1.02],
      [8.2,8.2,8,0.63],[8.2,8.2,-9,0.43]];
    for(const [x,y,z,v] of courses){
      const row=wheel(0,0,z,x,y,n),col=shade(c,v);
      if(prev) bridge(wood,prev,row,old,col);
      old=col;prev=row;
    }
    const neck=cy+hy;
    const shape=[
      [cy+0.59*hy,18*size,7,-27,0.73],
      [cy+0.77*hy,27*size,9,-17,0.93],
      [cy+0.94*hy,25*size,10,-4,1.04],
      [neck+7,21*size,11,3,1],
      [neck+24,16.5*size,11.5,6,1.11],
      [neck+52,13.7*size,11.5,7,0.96],
      [(neck-50)/2,13.6*size,11,6.5,0.93,1.1],
      [-102,15.2*size,11.6,4,1.06,1],
      [-73,15.7*size,11.4,3,1.07],
      [-44,15.8*size,11,1,0.91],
      [-28,16.5,10.3,0,1],
      [-16,18.8,9.1,0,1.03],
      [-12,16.6,8.5,0,1.08]
    ];
    handleRing(wood,shape,c);
    for(const [y,r] of [[neck+23,17.7*size],[neck+30,16.9*size]]) {
      handleRing(ring,[[y-2,r-1,11,6,0.76],[y-1,r,12,6,0.91],
        [y+1.4,r,12,6,1.17],[y+2,r-1,11.5,6,1.1]],shade(c,0.61));
    }
    const threadCount=7;
    for(let i=0;i<threadCount;i++){
      const t=i/(threadCount-1);
      const z=1.6+1.9*(1-t);
      const y=-76+i*5.35;
      const hue=i===1||i===5?C(0xe2b874):accent;
      const w=16.4*size+1.6+0.63*sin(i);
      handleRing(thread,[[y-3.31,w-1.1,11.3,z,0.7],[y-1.8,w,13.2,z,1.01],
        [y+1.31,w,13.3,z,1.13],[y+3.03,w-1,11.6,z,0.94]],hue,14);
    }
  }

  function scoop(c,cy,rx,ry,depth,tip) {
    // Follow both faces of the hollow bowl, from the convex heel across
    // the rounded lip and back down to the deepest concave interior.
    const n=36,begin=wood.p.length/3;
    const section=[[0.24,-1.14,0.74],[0.45,-1.06,0.83],[0.65,-0.92,0.89],
      [0.82,-0.73,0.92],[0.94,-0.5,1],[0.992,-0.25,1.1],
      [1,-0.084,1.12],[0.99,-0.014,1.25],[0.964,0.018,1.37],
      [0.912,0.021,1.26],[0.878,-0.022,1.14],[0.862,-0.106,0.86],
      [0.815,-0.342,0.74],[0.707,-0.58,0.73],[0.56,-0.739,0.77],
      [0.38,-0.87,0.84],[0.182,-0.927,0.83]];
    let prev,old;
    section.forEach(([r,d,v],k)=>{
      const row=arr(n,i=>{
        const a=tau*i/n,X=r*cos(a),Y=r*sin(a);
        const x=rx*X*(1-tip*Y+0.021*sin(3*a)*r);
        const y=cy+ry*Y*(1+0.021*cos(2*a));
        return [x,y,45-25*Y+depth*d+1.4*sin(3*a)*r];
      });
      const col=shade(c,v);
      if(prev) bridge(wood,prev,row,old,col,0.027);
      if(k===0) fan(wood,row,[0,cy,45-depth*1.153],col,true);
      if(k===section.length-1) fan(wood,row,[0,cy,45-depth*0.946],col,false,shade(c,0.86));
      old=col;prev=row;
    });
    buffed.push([begin,wood.p.length/3]);
  }
  function ladle(index,turnAngle,tilt,cy,w,h,d,taper,tint,binding,scale) {
    const x=pegs[index], y=418;
    local(x,y,4,turnAngle,tilt,()=>{
      plane='ladle';
      grainShift=index===0?-0.056:index===1?0.034:0.079;
      grip(C(tint),cy,h,C(binding),scale);
      scoop(C(tint),cy,w,h,d,taper);
    });
    // The load-bearing loop turns behind the handle, passes through its
    // eye, then climbs around the peg towards the little stop at the end.
    const direction=sin(turnAngle);
    const flax=C(0xd3a159);
    local(x,y,4,0,0,()=>{
      const path=[[0,0,0],[direction*14,0,14],[-7,11,16],[-7,29,12],
        [-13,47,8],[-18,72,8],[-14,89,8],[0,96,8],[14,89,8],
        [18,72,8],[14,48,6],[7,29,-2],[7,11,-15],[-direction*13,0,-14]];
      string(path,3.75,flax);
      for(let j=0;j<3;j++) {
        const y=27.4+j*3.4;
        string(arr(9,k=>[11.9*cos(k*tau/9),y+0.7*cos(k*tau/9),4.5+10.5*sin(k*tau/9)]),
          2.12,shade(flax,0.93+0.06*j));
      }
    });
  }
  ladle(0,0.11,-0.035,-319,79,93,68,0.148,0xd28e46,0x337d76,1.02);
  ladle(1,-0.46,0.038,-248,65,71,60,0.045,0xa75f34,0xa84428,0.94);
  ladle(3,0.86,-0.047,-300,85,85,77,0.064,0xe0ae71,0x2a726e,1.04);

  for(const {mat,p,rgb,uv} of batches) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    // Sand the scoops smooth while leaving the handle facets and turned
    // rings crisp. Vertices remain split where the painted values change.
    if(mat===wood.mat) for(const [begin,end] of buffed) {
      const pos=geo.attributes.position,normal=geo.attributes.normal;
      const sum=new Map();
      const key=i=>[pos.getX(i),pos.getY(i),pos.getZ(i)].join('/');
      const v=new THREE.Vector3();
      for(let i=begin;i<end;i++) {
        const k=key(i);
        if(!sum.has(k)) sum.set(k,new THREE.Vector3());
        sum.get(k).add(v.fromBufferAttribute(normal,i));
      }
      for(const n of sum.values()) n.normalize();
      for(let i=begin;i<end;i++) {
        v.fromBufferAttribute(normal,i).lerp(sum.get(key(i)),0.87).normalize();
        normal.setXYZ(i,v.x,v.y,v.z);
      }
    }
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  const box=new THREE.Box3().setFromObject(root);
  const center=box.getCenter(new THREE.Vector3());
  root.children.forEach(o=>o.geometry.translate(-center.x,-box.min.y,-center.z));
  return root;
}
