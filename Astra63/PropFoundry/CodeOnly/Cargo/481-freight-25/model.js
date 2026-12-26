import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.37,1.42,1];

export function createProp(){
  const root=new THREE.Group(), parts=new Map(), pi=Math.PI;
  const material=(name,color,metalness=.02,roughness=.63)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const cover=material('Green goatskin boards',0x1a554f,.05,.47);
  const spine=material('Oxblood morocco binding',0x763528,.03,.53);
  const ribbon=material('Crimson silk marker',0xab2433,.08,.4);
  const foil=material('Gilt fillets',0xf1c06b,.54,.33);
  const brass=material('Old gold edge guards',0xbf7a32,.61,.38);
  const bronze=material('Oxidized hinge metal',0x89502f,.57,.39);
  const vellum=material('Cut edges of the leaves',0xe1b97b);
  const line=material('Shadows between signatures',0xae7749);
  const end=material('Marbled endpapers',0x975735);
  const pen=material('French polished rosewood',0x853823,.08,.32);
  const glass=material('Cobalt ink glass',0x1f4164,.29,.19);
  const foot=material('Thick blue glass foot',0x336b84,.24,.21);
  const dark=material('Ink seen through glass',0x132b47,.18,.25);
  const liquid=material('Iron gall ink',0x101930,.19,.12);
  const nickel=material('Bright steel nib slit',0x525a57,.6,.33);
  function add(g,m,x=0,y=0,z=0,rot){
    if(rot)g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  const box=(m,x,y,z,w,h,d,b=0,rot)=>add(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z,rot);
  const pin=(m,x,y,z,r,h,rot,n=16)=>add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,rot);
  const body=(profile,n=32)=>new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n);
  // A spread of the dock warehouse daybook. Ruled columns and entries run
  // through the curve of each leaf, including the shadow in the fold.
  function page(s){
    const m=material(s===1?'November shipping account':'October shipping account',0xf4deb7,0,.82);
    if(typeof document==='undefined') return m;
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=1408;
    const c=canvas.getContext('2d');
    let seed=619+s;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const wash=c.createLinearGradient(s<0?1024:0,0,s<0?0:1024,0);
    for(const [t,tone] of [[0,'#967454'],[.04,'#d1ad7b'],[.102,'#e9cc9f'],[.28,'#f3e4bd'],[.77,'#f0ddb4'],[.974,'#e6c594'],[1,'#c79a68']])wash.addColorStop(t,tone);
    c.fillStyle=wash;c.fillRect(0,0,1024,1408);
    for(let j=0;j<18000;j++){
      c.fillStyle=rand()>.45?'rgba(137,86,32,.08)':'rgba(255,242,176,.12)';
      c.fillRect(rand()*1024,rand()*1408,rand()*5+1,rand()*3+.5);
    }
    for(let i=0;i<85;i++){
      const r=2+rand()*12,x=rand()*1024,y=rand()<.5?rand()*100:1408-rand()*100;
      const a=c.createRadialGradient(x,y,0,x,y,r);
      a.addColorStop(0,'rgba(158,93,30,.21)');a.addColorStop(1,'rgba(158,93,30,0)');
      c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2);
    }
    const carmine='#ab4436',ink='#223043',rule='#748982';
    function stroke(x0,y0,x1,y1,w,color){
      c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);
      c.strokeStyle=color;c.lineWidth=w;c.stroke();
    }
    function write(str,x,y,size,width,color=ink,rotation=0,align='left'){
      c.save();c.translate(x,y);c.rotate(rotation);c.transform(1,0,-.15,1,0,0);
      c.textAlign=align;c.fillStyle=color;
      c.font='bold '+size+'px "Segoe Script","Lucida Handwriting",Georgia,serif';
      c.fillText(str,0,0,width);c.strokeStyle=color;c.lineWidth=.85;c.strokeText(str,0,0,width);c.restore();
    }
    write(s<0?'October  1904':'November  1904',510,113,64,570,ink,-.025,'center');
    write(s<0?'84':'85',s<0?85:890,104,35,60,carmine);
    for(let i=0;i<24;i++)stroke(66,201+i*48,943,201+i*48,2.85,rule);
    for(const y of [140,151,1310,1318])stroke(55,y,954,y,3.4,carmine);
    for(const x of [63,71,181,310,670,681,776,857,936,944])stroke(x,139,x,1317,x===670?3.6:2.7,carmine);
    const cargo=['Oak staves','Hemp rope','Casks of oil','Tea chests','Sail cloth','Bar iron','Rice sacks','Molasses','Brass wire','Barrels','Lamp oil','Cotton','Cedar planks','Coffee','Copper','Salt','Sugar','Coal','Wool bales','Tin plate'];
    const n=s<0?20:13;
    let day=1;
    for(let i=0;i<n;i++){
      const y=196+48*i,tx=338+rand()*11;
      const total=i===10||i===19;
      const color=total?carmine:rand()<.5?'#2a3644':'#35495b';
      const number=269+i+(s===1?20:0);
      if(total){
        stroke(680,y-41,936,y-41,3,carmine);stroke(681,y+8,936,y+8,2.5,carmine);
        write('Carried',477,y,34,165,carmine,-.025);
      }else{
        const increment=rand()>.27;
        write(increment?String(day):'〃',116+rand()*17,y,35,75,color,-rand()*.066,'center');
        if(increment)day+=rand()<.4?1:2;
        write(String(number),207+rand()*6,y,35,86,color,-rand()*.05);
        write(cargo[(i+(s===1?13:0))%20],tx,y,36+rand()*4,293,color,-rand()*.047);
        if(i%4===3){
          stroke(296,y-18,312,y-3,4,carmine);stroke(312,y-3,349,y-44,4,carmine);
        }
      }
      write(String(total?124:1+Math.floor(rand()*45)),756,y,37,66,color,-.04,'right');
      write(String(Math.floor(rand()*20)),841,y,35,59,color,-.04,'right');
      write(String(Math.floor(rand()*12)),910,y,34,60,color,-.035,'right');
    }
    if(s===-1) {
      write('A. E. Morton',463,1251,62,445,ink,-.052);
      c.beginPath();c.moveTo(412,1284);c.bezierCurveTo(584,1262,911,1278,918,1246);
      c.bezierCurveTo(925,1221,729,1294,605,1283);c.strokeStyle=ink;c.lineWidth=3;c.stroke();
    }else{
      for(let j=0;j<16;j++){
        c.fillStyle='rgba(29,49,63,.67)';c.beginPath();
        c.arc(291+(rand()-.5)*64,884+(rand()-.5)*58,rand()**3*9+1,0,2*pi);c.fill();
      }
    }
    m.map=new THREE.CanvasTexture(canvas);m.map.colorSpace=THREE.SRGBColorSpace;m.map.anisotropy=8;
    m.color.setHex(0xefece9);
    return m;
  }
  // Parametric cloth and page surfaces. The front and fore edges of the
  // signatures follow the same curve as the paper on top.
  function patch(m,nu,nv,sign,at,st=(u,v)=>[u,v]){
    const p=[],uv=[],idx=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,k=i+j*(nu+1);
      p.push(...at(u,v));uv.push(...st(u,v));
      if(i<nu&&j<nv){
        const a=k+1,b=k+nu+1,t=k+nu+2;
        if(sign>0)idx.push(k,a,b,b,a,t);else idx.push(k,b,a,b,t,a);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    add(g,m);
  }
  box(spine,0,5.7,0,38,11.4,320,5.6);
  pin(brass,0,7,0,6.8,322,[pi/2,0,0]);
  for(const s of [-1,1]){
    box(cover,s*116,4.5,0,228,9,320,4.2);
    box(foil,s*117,8.4,0,220,1.6,314,.75);
    box(cover,s*117,9,0,216,1.7,310,.75);
    box(end,s*111,10.5,0,216,2.6,304,1.1);
    for(const t of [-1,1]){
      box(brass,s*226,5.4,t*139,9,10.8,42,2.4);
      box(brass,s*206,5.5,t*156,47,10.8,9,2.2);
      for(const [x,z] of [[226,124],[225,155],[190,156]]){
        pin(foil,s*x,11,t*z,2.3,1,null,10);
      }
    }
    const leaf=(u,v,t=1)=>{
      const edge=u**8*(Math.abs(v-.5)*2)**10;
      const x=s*(1+u*(215.2+Math.sin(t*4.9)*1.1)-2*edge);
      const z=(v-.5)*(300+Math.sin(t*7+s)*1.3-4*edge);
      const top=17+19*(1-Math.exp(-u*13))-8*u+.96*Math.sin(u*12+v*5+s)*u+2*edge;
      return [x,11+(top-11)*t,z];
    };
    patch(page(s),30,14,-s,(u,v)=>leaf(u,v),(u,v)=>[s<0?1-u:u,1-v]);
    for(let i=0;i<8;i++){
      for(const [a,b,m] of [[0,.18,line],[.18,1,vellum]]){
        const level=t=>(i+a+(b-a)*t)/8;
        for(const f of [0,1])patch(m,24,1,s*(2*f-1),(u,v)=>leaf(u,f,level(v)));
        patch(m,10,1,-s,(u,v)=>leaf(1,u,level(v)));
      }
    }
    for(const t of [0,1])box(spine,s*5,13,t?151:-151,8,8,2,1);
  }
  box(line,0,14,0,3,6,300,1.2);
  // A woven ribbon passes out of the gutter, over the headband and falls
  // clear of the board. It ends in a small fishtail cut.
  const route=new THREE.CatmullRomCurve3([[0,17.7,115],[0,18,143],[1,17.4,153],[3,14,160],[8,5.5,170],[14,1,179],[26,.8,202]].map(p=>new THREE.Vector3(...p)));
  function silk(u,v){
    const p=route.getPoint(v);
    return [p.x+13*(u-.5),p.y+.66*Math.sin(u*pi),p.z-6*(1-Math.abs(2*u-1))*v**14];
  }
  ribbon.side=THREE.DoubleSide;
  patch(ribbon,8,32,-1,silk);
  for(const a of [.09,.85])patch(foil,1,32,-1,(u,v)=>{
    const p=silk(a+u*.06,v);p[1]+=.11;return p;
  });
  // Turned dip pen. Local X runs from the writing point toward the butt.
  function nibPart(g,m){
    g.rotateZ(-.042);g.rotateY(.54);add(g,m,45,41.78,125);
  }
  function turnedPen(m,profile){
    nibPart(body(profile,20).rotateZ(-pi/2),m);
  }
  turnedPen(pen,[[0,25],[6.5,25],[7.1,34],[6.7,47],[5.6,59],[6.45,87],[5.55,117],[3.9,158],[2.6,175],[1.6,177],[0,178]]);
  turnedPen(foil,[[0,22],[6,22],[7,24],[7.3,30],[6.9,33]]);
  turnedPen(bronze,[[7.15,25],[7.4,26],[7.4,28],[7.17,29]]);
  turnedPen(brass,[[6.27,80],[6.9,81],[6.9,90],[6.4,91]]);
  turnedPen(foil,[[6.9,83],[7.05,84],[7.05,86],[6.9,87]]);
  turnedPen(foil,[[3.19,166],[3.65,167],[3.35,172],[2.67,174]]);
  const nib=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(13,5.9),new THREE.Vector2(19,5.5),new THREE.Vector2(24,4),new THREE.Vector2(24,-4),new THREE.Vector2(19,-5.5),new THREE.Vector2(13,-5.9)]);
  const blade=new THREE.ExtrudeGeometry(nib,{depth:1,bevelThickness:.32,bevelSize:.33,bevelSegments:1}).rotateX(-pi/2);
  blade.rotateZ(.275);blade.translate(0,-6.6,0);nibPart(blade,foil);
  nibPart(new THREE.BoxGeometry(13,.5,.64).translate(6.5,1.26,0).rotateZ(.275).translate(0,-6.6,0),nickel);
  nibPart(new THREE.CylinderGeometry(1.8,1.8,.72,12).translate(13,1.24,0).rotateZ(.275).translate(0,-6.6,0),dark);
  // Heavy faceted cobalt inkwell, with its brass flip-top standing open.
  const X=306,Z=-74;
  function well(m,profile,n=24,faceted=false){
    let g=body(profile,n).rotateY(pi/n);
    if(faceted){g=g.toNonIndexed();g.computeVertexNormals();}
    add(g,m,X,0,Z);
  }
  well(foot,[[0,0],[43,0],[49,4],[50,9],[48,13],[42,15]],8,true);
  well(brass,[[49.8,7],[50.3,7.6],[50.3,9.1],[49.5,10]],8,true);
  well(glass,[[44,10],[46,15],[46,48],[45,53],[40,58],[29,63],[26,68],[26,76],[19,76],[18,61],[0,61]],8,true);
  well(dark,[[46.2,17],[46.2,45],[45.8,47]],8,true);
  for(let k=0;k<8;k++){
    const a=(k+.5)*pi/4;
    pin(foot,X+45.75*Math.sin(a),31.5,Z+45.75*Math.cos(a),1.24,31,null,8);
  }
  well(foot,[[45.3,48],[46.8,49],[46.8,51],[45,53]],8,true);
  well(brass,[[22,64],[27,66],[28,69],[28,75],[30,77],[30,80],[21,80],[21,68]]);
  well(foil,[[29,77],[31,78],[31,81],[29,82],[21,82],[20,80]]);
  well(bronze,[[21,81],[20,82],[19,78],[19,67]]);
  box(brass,X,77,Z+29,12,7,8,1.8);
  pin(foil,X,77,Z+34,3,3,[pi/2,0,0]);
  pin(liquid,X,70,Z,19.4,1.3,null,32);
  pin(bronze,X,79,Z-29,5,35,[0,0,pi/2]);
  for(const f of [-1,1])pin(foil,X+f*14,79,Z-29,5.5,9,[0,0,pi/2]);
  function lid(m,profile){
    const g=body(profile,32);
    g.translate(0,0,29);g.rotateX(-1.89);
    add(g,m,X,79,Z-29);
  }
  lid(brass,[[0,-3],[28,-3],[31,-1],[31,4],[29,7],[23,11],[0,12]]);
  lid(foil,[[29,-3.2],[30,-3.2],[32,-1],[32,2],[31,3]]);
  lid(bronze,[[0,-5],[23,-5],[26,-3],[26,0]]);
  lid(dark,[[0,-6],[17,-6],[20,-5],[20,-4]]);
  lid(foil,[[20,-5],[21,-5.75],[22,-5.75],[23,-5]]);
  lid(foil,[[0,12],[10,12],[8,16],[0,16]]);
  // Remove collapsed triangles where a turned profile meets its axis or
  // two bevels meet. Keep hard edges and texture seams separate.
  function finish(geos){
    const g=mergeGeometries(geos),p=g.attributes.position,index=[];
    const a=new THREE.Vector3(),b=a.clone(),c=a.clone();
    for(let i=0;i<p.count;i+=3){
      a.fromBufferAttribute(p,i);
      b.fromBufferAttribute(p,i+1).sub(a);
      c.fromBufferAttribute(p,i+2).sub(a);
      if(b.cross(c).lengthSq()>1e-28)index.push(i,i+1,i+2);
    }
    if(index.length===p.count)return g;
    g.setIndex(index);return g.toNonIndexed();
  }
  for(const [m,geo] of parts)root.add(new THREE.Mesh(finish(geo).scale(.001,.001,.001),m));
  const bounds=new THREE.Box3().setFromObject(root,true),center=bounds.getCenter(new THREE.Vector3());
  for(const mesh of root.children)mesh.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return root;
}
