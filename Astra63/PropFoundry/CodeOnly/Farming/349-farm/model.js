import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C = c=>new THREE.Color(c);
const Y = V(0,1,0), TAU = Math.PI*2;
function workshop(seed) {
  const root=new THREE.Group(), parts=new Map();
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function finish(){
    parts.forEach((gs,mat)=>{
      const piece=new THREE.Mesh(mergeGeometries(gs),mat);
      piece.name=mat.name;
      root.add(piece);
    });
    return root;
  }
  function mat(name, roughness=.8, metalness=0, options={}){
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...options});
    parts.set(m,[]);
    return m;
  }
  function add(g,m,c,p=V(),rot){
    if(rot instanceof THREE.Quaternion) g.applyQuaternion(rot);
    else if(rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(p.x,p.y,p.z);
    if(!g.attributes.color) {
      const tint=C(c), rgb=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<rgb.length;i+=3) tint.toArray(rgb,i);
      g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
    }
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(p,d,r,m,c,rot){add(new RoundedBoxGeometry(...d,1,r),m,c,p,rot)}
  function rod(a,b,r1,r2,m,c,n=10) {
    const d=b.clone().sub(a);
    add(new THREE.CylinderGeometry(r2,r1,d.length(),n),m,c,a.clone().lerp(b,.5),new THREE.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }
  function tube(points,r,m,c,n=14,k=6) {
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,r,k,false),m,c);
  }
  function grid(cols,rows,point) {
    const g=new THREE.BufferGeometry(),v=[],uv=[],rgb=[],ids=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const s=i/cols,t=j/rows,[p,c,u=s,w=t]=point(s,t,i,j);
      v.push(p.x,p.y,p.z);
      rgb.push(c.r,c.g,c.b);
      uv.push(u,w);
      let a=j*(cols+1)+i,b=a+cols+1;
      if(i<cols&&j<rows)ids.push(a,a+1,b,a+1,b+1,b);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ids);
    g.computeVertexNormals();
    return g;
  }
  return {rand,finish,mat,add,box,rod,tube,grid};
}

// 긴 물뿌리개. Origin is the centre of the standing seam at floor level.
export const view=[.57,.47,1];
function enamelArtwork(rand) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=256;
  const ctx=canvas.getContext('2d');
  const grad=ctx.createLinearGradient(0,0,0,256);
  for(const [t,c] of [[0,'#1e736c'],[.17,'#368e82'],[.50,'#29847d'],[.83,'#246965'],[1,'#1d5753']])grad.addColorStop(t,c);
  ctx.fillStyle=grad;ctx.fillRect(0,0,1024,256);
  for(let i=0;i<3600;i++){
    ctx.fillStyle=i%2?'rgba(20,49,45,.04)':'rgba(218,255,221,.04)';
    ctx.beginPath();
    ctx.ellipse(rand()*1024,rand()*256,1+rand()*5,1+rand()*9,rand()*Math.PI,0,TAU);ctx.fill();
  }
  for(const y of [39,209]){
    ctx.fillStyle='#f6d486';
    ctx.fillRect(0,y,1024,3.5);ctx.fillRect(0,y===39?33:216,1024,1.3);
  }
  // A small painted oxeye daisy on each cheek of the can.
  function flower(x){
    ctx.save();ctx.translate(x,137);ctx.rotate(.08);
    ctx.strokeStyle='#a7cd69';ctx.lineWidth=4;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-13,-33);ctx.bezierCurveTo(3,-13,-15,26,5,52);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-1,43);ctx.quadraticCurveTo(4,12,43,-7);ctx.lineWidth=3;ctx.stroke();
    function drop(x,y,w,h,a,c){
      ctx.save();ctx.translate(x,y);ctx.rotate(a);
      ctx.fillStyle=c;
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.bezierCurveTo(-w*.83,-h*.32,-w*.65,-h*1.07,0,-h);
      ctx.bezierCurveTo(w*.52,-h*.95,w*.69,-h*.46,0,0);ctx.fill();
      ctx.restore();
    }
    drop(-3,38,22,46,-1.06,'#bbd86b');
    drop(-7,22,12,34,-.56,'#eaf396');
    drop(4,34,20,43,1.37,'#87bf63');
    drop(26,4,10,27,1.28,'#dfeb89');
    for(const [cx,cy,r] of [[-15,-25,37],[42,-11,17]]){
      for(let i=0;i<11;i++)drop(cx,cy,r*.41,r*(1+rand()*.09),TAU*i/11, i%2?'#fff3cb':'#f8d991');
      ctx.beginPath();ctx.arc(cx,cy,r*.35,0,TAU);ctx.fillStyle='#e78a28';ctx.fill();
      ctx.beginPath();ctx.arc(cx-1,cy-2,r*.29,0,TAU);ctx.fillStyle='#ffbf39';ctx.fill();
      ctx.beginPath();ctx.arc(cx-3,cy-4,r*.115,0,TAU);ctx.fillStyle='#fff18d';ctx.fill();
    }
    ctx.restore();
  }
  for(const x of [0,512,1024])flower(x);
  // Small chips in the paint concentrated along the rolled edges.
  for(let i=0;i<105;i++){
    const x=rand()*1024,y=i%2?18+rand()**3*39:239-rand()**3*42;
    const r=rand()**3*3.8+.5;
    ctx.beginPath();ctx.ellipse(x,y,r*1.55,r*.68,(rand()-.5)*.6,0,TAU);ctx.fillStyle='#92bba5';ctx.fill();
    ctx.beginPath();ctx.ellipse(x,y-.87,r*1.38,r*.58,.12,0,TAU);ctx.fillStyle='#65543b';ctx.fill();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=THREE.RepeatWrapping;
  return map;
}
export function createProp() {
  const {rand,finish,mat,add,box,rod,tube,grid}=workshop(349);
  const enamel=mat('Sea green enamel with painted daisies',.36,.22,{map:enamelArtwork(rand)});
  const metal=mat('Deep green folded sheet metal',.4,.32);
  const brass=mat('Worn brass spout and fittings',.32,.67);
  const dark=mat('Oxidized seams and perforations',.75,.19);
  const wood=mat('Turned fruitwood grip',.47);
  const gold='#d9a14d', edge='#ffd698', antique='#a2602c', pine='#247670', kelly='#388d82';
  const X=V(1,0,0);
  const axis=d=>new THREE.Quaternion().setFromUnitVectors(Y,d);
  function spin(center,d,profile,material,tint,n=32,oval=1) {
    const g=new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),n);
    g.scale(1,1,oval);
    add(g,material,tint,center,axis(d));
  }
  function bead(p,d,r,t,m,c,n=32,e=1){
    const g=new THREE.TorusGeometry(r,t,8,n);
    g.rotateX(-Math.PI/2).scale(1,1,e);
    add(g,m,c,p,axis(d));
  }
  const body=[[.158,.011],[.161,.023],[.16,.032],[.153,.109],[.144,.209],[.143,.232],[.143,.239]];
  const ratio=.83;
  const barrel=grid(48,body.length-1,(u,t,i,j)=>{
    const [r,y]=body[j],a=(u-.5)*TAU;
    return [V(Math.sin(a)*r,y,Math.cos(a)*ratio*r),C('#ffffff'),u,y/.25];
  });
  const normal=barrel.attributes.normal;
  for(let j=0;j<body.length;j++){
    const i=j*49,avg=V().fromBufferAttribute(normal,i).add(V().fromBufferAttribute(normal,i+48)).normalize();
    normal.setXYZ(i,...avg.toArray());normal.setXYZ(i+48,...avg.toArray());
  }
  add(barrel,enamel);
  spin(V(),Y,[[0,.002],[.153,.002],[.155,0],[.161,0],[.166,.004],[.166,.014],[.164,.02],[.158,.023],[.155,.019]],brass,antique,48,ratio);
  bead(V(0,.015,0),Y,.163,.0037,brass,gold,48,ratio);
  bead(V(0,.022,0),Y,.159,.0022,metal,kelly,48,ratio);
  spin(V(),Y,[[.143,.237],[.145,.242],[.139,.244],[.136,.24],[.151,.029],[.147,.017],[0,.017]],dark,'#254842',48,ratio);
  bead(V(0,.239,0),Y,.144,.006,brass,gold,48,ratio);
  bead(V(0,.232,0),Y,.144,.0032,metal,pine,48,ratio);
  bead(V(0,.213,0),Y,.144,.002,metal,kelly,48,ratio);
  // Curved splash shield over the front half of the open top.
  for(const s of [-1,1]){
    add(grid(24,5,(u,t)=>{
      const a=(s===1?u:1-u)*Math.PI,r=.14*(1-t);
      return [V(Math.sin(a)*r,.24+.009*Math.sin(t*1.57)+.0013*s,Math.cos(a)*r*ratio),C(s===1?pine:'#154d49')];
    }),metal);
  }
  tube([V(0,.24,-.117),V(0,.247,-.06),V(0,.249,0),V(0,.247,.06),V(0,.24,.117)],.003,brass,gold,16,8);

  // Swept conical spout, with a straightening brass union below the rose.
  const path=new THREE.CatmullRomCurve3([V(.113,.061,0),V(.187,.087,0),V(.311,.136,0),V(.429,.202,0),V(.502,.264,0),V(.524,.293,0)]);
  const radius=t=>.014+.026*(1-t)**1.42;
  function station(t,s){
    const a=path.getTangent(t),q=V(-a.y,a.x,0),theta=TAU*s;
    return path.getPoint(t).addScaledVector(q,radius(t)*Math.cos(theta)).addScaledVector(V(0,0,1),radius(t)*Math.sin(theta));
  }
  const neck=grid(24,24,(u,t)=>[station(t,u),C(pine).lerp(C('#4aa594'),Math.sin(Math.PI*t)*.45)]);
  const ns=neck.attributes.normal;
  for(let j=0;j<=24;j++){
    const i=j*25,v=V().fromBufferAttribute(ns,i).add(V().fromBufferAttribute(ns,i+24)).normalize();
    ns.setXYZ(i,v.x,v.y,v.z);ns.setXYZ(i+24,v.x,v.y,v.z);
  }
  add(neck,metal);
  for(const t of [.126,.158,.799,.86])bead(path.getPoint(t),path.getTangent(t),radius(t),.0026,brass,t===.158?edge:gold,24);
  spin(V(.14,.071,0),path.getTangent(.081),[[.044,-.018],[.044,.001],[.039,.012],[.036,.026],[.031,.026]],brass,gold,28);
  // Flattened tie rod and its riveted tabs.
  const qa=V(.142,.192,0),qb=V(.319,.157,0);
  const tab=V(.146,.19,0);
  box(tab,[.009,.04,.036],.0036,brass,antique,[0,0,.1]);
  for(const z of [-.011,.011])rod(V(.149,.192,z),V(.154,.192,z),.004,.0034,brass,edge,8);
  box(qa.clone().lerp(qb,.5),[qa.distanceTo(qb),.006,.016],.002,brass,gold,[0,0,Math.atan2(qb.y-qa.y,qb.x-qa.x)]);
  bead(path.getPoint(.41),path.getTangent(.41),radius(.41),.0033,brass,gold,24);
  const rose=path.getPoint(1), dir=path.getTangent(1);
  spin(rose,dir,[[.012,-.023],[.018,-.023],[.019,-.018],[.019,.002],[.023,.007],[.037,.014],[.05,.027],[.055,.036],[.055,.042],[.051,.044],[0,.044]],brass,gold,40);
  bead(rose.clone().addScaledVector(dir,.038),dir,.054,.0036,brass,edge,40);
  bead(rose.clone().addScaledVector(dir,-.014),dir,.018,.002,brass,antique,28);
  const plateRadius=.052;
  const cap=r=>.044+.009*(1-(r/plateRadius)**2);
  spin(rose,dir,Array.from({length:9},(_,i)=>{
    const r=(1-i/8)*plateRadius;
    return [r,cap(r)];
  }),brass,'#edbd68',40);
  for(const [r,count] of [[0,1],[.011,6],[.023,12],[.034,17],[.045,22]]){
    for(let i=0;i<count;i++){
      const a=TAU*(i/count+r*2.2);
      const radial=V(Math.cos(a),0,Math.sin(a)).applyQuaternion(axis(dir));
      const p=rose.clone().addScaledVector(dir,cap(r)).addScaledVector(radial,r);
      const normal=dir.clone().addScaledVector(radial,2*.009*r/plateRadius**2).normalize();
      rod(p.clone().addScaledVector(normal,-.0012),p.clone().addScaledVector(normal,.00048),.0029,.00225,dark,'#412916',7);
    }
  }
  // Wood carry handle on two curved straps, attached just under the rolled seam.
  for(const s of [-1,1]){
    const pt=(x,y)=>V(s*x,y,0);
    tube([pt(.143,.226),pt(.156,.25),pt(.144,.335),pt(.112,.386),pt(.069,.392)],.0092,metal,kelly,18,10);
    rod(pt(.14,.223),pt(.154,.223),.017,.015,brass,gold,14);
    rod(pt(.153,.223),pt(.157,.223),.008,.0062,brass,edge,8);
    spin(pt(.074,.392),V(s,0,0),[[.01,-.01],[.016,-.009],[.017,.005],[.014,.011],[.008,.011]],brass,gold,20);
    bead(pt(.07,.392),X,.016,.0018,brass,edge,20);
  }
  spin(V(0,.392,0),X,[[.014,-.07],[.018,-.066],[.018,-.06],[.015,-.055],[.014,-.046],[.016,-.024],[.017,0],[.016,.024],[.014,.046],[.015,.055],[.018,.06],[.018,.066],[.014,.07]],wood,'#ac5929',24);
  for(const x of [-.055,-.049,.049,.055])bead(V(x,.392,0),X,.0147,.00145,wood,'#713b20',20);
  // Rear tipping handle, with folded mounting plates.
  tube([V(-.136,.192,0),V(-.193,.198,0),V(-.234,.171,0),V(-.243,.117,0),V(-.219,.074,0),V(-.155,.053,0)],.012,metal,pine,25,12);
  for(const [x,y] of [[-.149,.192],[-.16,.055]]){
    box(V(x,y,0),[.01,.034,.05],.0043,brass,gold,[0,0,.09]);
    for(const z of [-.017,.017])rod(V(x-.003,y,z),V(x-.009,y,z),.0038,.0032,brass,edge,8);
    bead(V(x-.014,y+.002,0),X,.012,.0025,brass,antique,18);
  }
  return finish();
}
