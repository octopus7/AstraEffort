import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Modular 4 m bay, 4 m level run, 30 degree pitch. +Z is downhill.
// Both gable cuts are at X = ±2 m. Join bays at 4 m intervals.
// The half ridge terminates at Z = -2 to meet a second, reversed slope.
export const view=[.61,.415,1];
export function createProp(){
  const roof=new T.Group(), bins=new Map(), pitch=Math.tan(Math.PI/6);
  roof.name='Hand-cut slate roof slope';
  let seed=27073;
  const roll=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const surface=(name,color,roughness=.78,metalness=0,map=null)=>new T.MeshStandardMaterial({name,color,roughness,metalness,map});
  function texture(w,h,fn){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    fn(canvas.getContext('2d'),w,h);
    const m=new T.CanvasTexture(canvas);m.colorSpace=T.SRGBColorSpace;
    m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;return m;
  }
  const grain=texture(768,192,(c,w,h)=>{
    c.fillStyle='#f3e2d4';c.fillRect(0,0,w,h);
    for(let j=0;j<186;j++){
      const y=roll()*h,x=roll()*w;
      c.lineWidth=roll()*2+.3;c.strokeStyle=roll()>.49?'#43231120':'#fff7d855';
      c.beginPath();c.moveTo(x-250,y+3);c.bezierCurveTo(x-142,y-8,x+124,y+8,x+240,y);c.stroke();
    }
    for(let i=0;i<3;i++){
      const x=roll()*w,y=roll()*h;
      for(let j=1;j<5;j++){
        c.beginPath();c.strokeStyle='#703a251f';c.ellipse(x,y,j*9,j*2,.04,0,2*Math.PI);c.stroke();
      }
    }
  });
  // Horizontal beds, flakes and sparse pale inclusions in the cleft stone.
  const split=texture(384,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#979694');g.addColorStop(.29,'#d6d4d1');g.addColorStop(.76,'#eae8e4');g.addColorStop(1,'#f8f7f0');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let j=0;j<145;j++){
      const x=roll()*w,y=roll()*h;
      c.strokeStyle=roll()>.51?'#342b2c20':'#fffdf44a';c.lineWidth=roll()*3+.5;
      c.beginPath();c.moveTo(x-22,y+1);c.lineTo(x+3,y-1);c.lineTo(x+roll()*90,y+1);c.stroke();
    }
    for(let j=0;j<500;j++){
      c.fillStyle=roll()>.55?'#fffff74f':'#403a3b19';
      c.fillRect(roll()*w,roll()*h,1+roll()*3,1+roll()*2);
    }
  });
  const slates=[['Blue grey',0x5f7688],['Sea green',0x5b7480],['Blue black',0x52667b],['Plum',0x656f84],
    ['Steel grey',0x687d8f],['Dark grey',0x56697e],['Heather',0x738197],['Pale green',0x749192]]
    .map(([s,c])=>surface(s+' split slate',c,.81,.045,split));
  const wood=[0x865031,0xa36437,0x965632,0xb37647,0x8d5635]
    .map((c,i)=>surface('Pitch pine board '+(i+1),c,.77,0,grain));
  const oak=surface('Oil dressed oak rafters',0x8c5333,.76,0,grain), beam=surface('Heartwood purlins',0x774226,.77,0,grain),
    felt=surface('Tarred sarking felt',0x29333c,.96), broken=surface('Raw slate edges',0x3c4a58,.89),
    bevel=surface('Chipped slate arris',0x758b99,.79), eaves=surface('Bottle green fascia',0x225349,.55),
    cream=surface('Old linseed ivory',0xe2c699,.62), iron=surface('Wrought iron straps',0x26383c,.49,.49),
    copper=surface('Rain washed copper',0xb9754a,.38,.56), patina=surface('Old copper rain channel',0x4c8375,.58,.49),
    solder=surface('Aged tin solder',0x7d8e86,.5,.5), pin=surface('Galvanised coach bolts',0x899897,.42,.57),
    terra=surface('Red clay half round ridge',0xa55037,.83), red=surface('Sunlit clay roll',0xc36942,.79),
    lead=surface('Folded sheet lead',0x687b84,.5,.41);
  function add(m,g){
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  function round(m,x,y,z,r,h,n=12,alongX=true) {
    const g=new T.CylinderGeometry(r,r,h,n);
    if(alongX)g.rotateZ(Math.PI/2);else g.rotateX(Math.PI/2);
    add(m,g.translate(x,y,z));
  }
  // Each profile is a list of [horizontal run from gutter, height above pitch line].
  function profile(m,left,right,points,along=false) {
    const outline=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v+pitch*u)));
    const g=new T.ExtrudeGeometry(outline,{depth:right-left,bevelEnabled:false});
    g.rotateY(Math.PI*.5);g.translate(left,0,2);
    const {position:p,normal:n,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const u=2-p.getZ(i),v=p.getY(i)-u*pitch;
      if(Math.abs(n.getX(i))>.7)uv.setXY(i,u/1.04,v/.237);
      else if(along)uv.setXY(i,u/1.04,p.getX(i)/.234);
      else uv.setXY(i,p.getX(i)/1.37,(Math.abs(n.getY(i))>.69?u:v)/.176);
    }
    add(m,g);
  }
  function section(m,l,r,a,b,c,d,k=.004){
    profile(m,l,r,[[a,c+k],[a+k,c],[b-k,c],[b,c+k],[b,d-k],[b-k,d],[a+k,d],[a,d-k]]);
  }
  // The exposed underside has rebated plank sheathing and a stopped chamfer on each rafter.
  // Give the boards and slates the same variation with or without a DOM.
  seed=2014113746;
  const purlins=[.45,2.08,3.7];
  for(const u of purlins)section(beam,-2,2,u-.072,u+.072,-.171,-.01,.015);
  for(let i=0;i<20;i++){
    const u=.219+i*(4-.219)/20;
    section(wood[Math.floor(roll()*5)],-2,2,u+.0012,u+(4-.219)/20-.0012,.161,.204,.003);
  }
  for(let i=-4;i<=4;i++){
    const x=i*.5,l=Math.max(-2,x-.062),r=Math.min(2,x+.062);
    profile(oak,l,r,[[.207,.047],[.238,.015],[.319,.015],[.356,-.013],[3.967,-.013],[4,.015],[4,.166],[.207,.166]],true);
    for(const u of purlins) {
      const a=Math.max(-2,l-.006),b=Math.min(2,r+.006);
      profile(iron,a,b,[[u-.055,.154],[u-.052,.005],[u-.032,-.022],[u+.032,-.022],[u+.053,.007],[u+.054,.154]]);
      for(const sign of [-1,1]) {
        const px=sign===1?b+.006:a-.006;
        if(Math.abs(px)>1.98)continue;
        round(pin,px,pitch*u+.065,2-u,.017,.013,6);
      }
    }
  }
  section(felt,-2,2,.12,4,.201,.232,.004);
  section(eaves,-2,2,.204,.251,-.091,.201,.01);
  section(cream,-2,2,.191,.228,-.086,-.039,.006);
  section(eaves,-2,2,.179,.208,-.048,-.019,.006);
  section(cream,-2,2,.169,.214,.153,.193,.004);
  // Rain channel and its cradle straps, made as open sections with rolled lips.
  function trough(m,l,r,rad,inner){
    const points=[];
    for(const [R,d] of [[rad,1],[inner,-1]])for(let j=0;j<=14;j++){
      const t=Math.PI*(d>0?j:14-j)/14;
      const u=.101+R*Math.cos(t),y=.221-R*Math.sin(t);
      points.push([u,y-pitch*u]);
    }
    profile(m,l,r,points);
  }
  trough(patina,-2,2,.087,.078);
  for(const u of [.013,.188])round(copper,0,.221,2-u,.012,4,14);
  for(let i=0;i<8;i++){
    const x=-1.75+i*.5;
    trough(iron,x-.022,x+.022,.099,.085);
    section(iron,x-.022,x+.022,.179,.212,.024,.124,.005);
    round(copper,x,.22,1.987,.013,.052,12);
    round(pin,x,.208,1.997,.005,.006,6,false);
    round(pin,x,.056,1.808,.011,.009,7,false);
  }
  for(const x of [-1,1])trough(solder,x-.012,x+.012,.091,.084);
  // Polygonal slate heads and feet. Edges are independently faceted, with a fine bevel
  // on each exposed lip. The stagger continues through both trimmed half-slates.
  function tri(m,pts,st){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
    g.setAttribute('uv',new T.Float32BufferAttribute(st.flat(),2));
    g.computeVertexNormals();add(m,g);
  }
  function tile(m,l,r,a,b,scallop,edge){
    const w=r-l;
    let path=[];
    const chip=.012+roll()*.016;
    if(scallop&&w>.191){
      for(let i=0;i<=8;i++){
        const t=Math.PI*i/8;
        path.push([l+w*.5*(1-Math.cos(t)),a+.082*(1-Math.sin(t))]);
      }
    }else{
      path=[[l,a+chip],[l+chip,a+.003],[l+w*.49,a+roll()*.005],[r-.014,a],[r,a+.016]];
    }
    path.push([r,b],[l,b]);
    const step=roll()*.005;
    const height=(u)=>.306+step-.063*(u-a)/(b-a);
    const N=path.length, top=[],foot=[],lip=[],uv=[];
    const reverse=roll()<.5;
    for(const [x,u] of path){
      const y=height(u)+u*pitch;
      top.push([x,y,2-u]);foot.push([x,y-.04,2-u]);lip.push([x,y-.007,2-u]);
      uv.push([reverse?(r-x)/w:(x-l)/w,(u-a)/(b-a)]);
    }
    const points=[],coords=[],bottom=[],sides=[],tips=[];
    for(let j=1;j<N-1;j++){
      points.push(top[0],top[j],top[j+1]);coords.push(uv[0],uv[j],uv[j+1]);
      bottom.push(foot[0],foot[j+1],foot[j]);
    }
    const blank=a=>a.map(()=>[0,0]);
    tri(m,points,coords);
    for(let j=0;j<N;j++){
      const k=(j+1)%N;
      sides.push(lip[j],foot[j],foot[k],foot[k],lip[k],lip[j]);
      tips.push(top[j],lip[j],lip[k],lip[k],top[k],top[j]);
    }
    tri(broken,[...bottom,...sides],blank([...bottom,...sides]));
    tri(edge?bevel:m,tips,blank(tips));
  }
  const count=13,courses=16,step=(4-.086)/courses;
  for(let i=0;i<courses;i++){
    const a=.086+i*step,b=Math.min(4,a+step+.069);
    const offset=i%2?.5:0;
    const scalloped=i===4||i===5;
    for(let j=0;j<count+(i%2);j++){
      const l=Math.max(-2,-2+(j-offset)*4/count+.004),r=Math.min(2,-2+(j+1-offset)*4/count-.004);
      const s=roll(),id=scalloped?(s>.82?7:s>.37?6:4):s>.98?1:s>.84?4:s>.65?5:s>.55?3:s>.3?2:0;
      tile(slates[id],l,r,a+roll()*.004,b,scalloped,i<2||roll()>.62);
      if(i===0){
        const x=(l+r)/2;
        profile(copper,x-.012,x+.012,[[.075,.265],[.078,.313],[.132,.315],[.13,.302],[.089,.301],[.09,.262],[.17,.248],[.172,.235]]);
      }
    }
  }
  // Clay saddle cap bedded over a continuous sheet of dressed lead.
  const Y=4*pitch+.264;
  profile(lead,-2,2,[[3.766,.308],[3.771,.324],[4,.35],[4,.329]]);
  const bed=surface('Lime ridge bedding',0xa39786,.96);
  profile(bed,-2,2,[[3.801,.319],[3.806,.353],[3.824,.383],[3.86,.388],[3.891,.364],[4,.37],[4,.337]]);
  function rollTile(m,l,r,R,t){
    const pts=[];
    for(const [rad,dir] of [[R,1],[R-t,-1]])for(let j=0;j<=9;j++){
      const theta=(dir>0?j:9-j)*Math.PI/18;
      const u=4-rad*Math.cos(theta);
      pts.push([u,Y+rad*Math.sin(theta)-u*pitch]);
    }
    profile(m,l,r,pts);
  }
  for(let j=0;j<8;j++) {
    const x=-2+j*.5;
    rollTile(j%3===1?red:terra,x,x+.5,.177,.039);
    rollTile(red,x+.446,x+.495,.191,.023);
  }
  // Ground the projecting fascia and leave the horizontal placement grid unchanged.
  let low=Infinity;
  for(const [m,parts] of bins){
    const g=mergeGeometries(parts);
    g.computeBoundingBox();low=Math.min(low,g.boundingBox.min.y);
    const mesh=new T.Mesh(g,m);mesh.name=m.name;roof.add(mesh);
  }
  roof.children.forEach(o=>o.geometry.translate(0,-low,0));
  return roof;
}
