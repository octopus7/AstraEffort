import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const {sin,cos,PI}=Math, TAU=2*PI;
const mix=(a,b,f)=>a+(b-a)*f;
const sat=(t)=>Math.max(0,Math.min(1,t));
const shade=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),sat(t));

function assembly(name,seed){
  const group=new THREE.Group();
  group.name=name;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bins=[];
  function paint(name,roughness,metalness=0,map=null) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true,side:THREE.DoubleSide});
    const b={mat,pos:[],uv:[],col:[],idx:[]};
    bins.push(b);
    return b;
  }
  function dot(b,p,c,u,v){
    const i=b.pos.length/3, t=c.isColor?c:new THREE.Color(c);
    b.pos.push(p.x,p.y,p.z); b.col.push(t.r,t.g,t.b); b.uv.push(u,v);
    return i;
  }
  function sheet(b,n,m,point,tint,flip=false) {
    const off=b.pos.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++){
      const u=i/n, v=j/m, p=point(u,v,i,j);
      dot(b,p,typeof tint==='function'?tint(u,v,p,i,j):tint,u,v);
      if(i && j){
        const a=off+(n+1)*(j-1)+i-1, d=a+n+2;
        if(flip) b.idx.push(a,d,a+1,a,d-1,d);
        else b.idx.push(a,a+1,d,a,d,d-1);
      }
    }
  }
  function finish(){
    for(const b of bins) {
      if(!b.idx.length) continue;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
      g.setIndex(b.idx); g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,b.mat);
      mesh.name=b.mat.name;
      group.add(mesh);
    }
    return group;
  }
  return {random,paint,dot,sheet,finish};
}

// 지붕 돌굴뚝 • twin-flue stone stack. Metres, Y up, +Z downhill.
// The sill sits on a 30° roof, with the ridge parallel to X. The low edge
// is y=0 at z=.545. At the centre of the flashing the roof is .31466 m up.
export const view=[.66,.47,1];
function limestone(random) {
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#fefbf5'; c.fillRect(0,0,512,512);
  for(let i=0;i<1130;i++) {
    const x=512*random(),y=512*random(),r=(i<130?39:10)*random()+.8;
    c.fillStyle=random()<.42?'#716968':'#715037';
    c.globalAlpha=.02+random()*.094;
    c.beginPath();
    for(let j=0;j<7;j++){
      const a=TAU*j/7,d=r*(.46+random()*.63);
      c.lineTo(x+cos(a)*d,y+sin(a)*d*.61);
    }
    c.closePath(); c.fill();
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.colorSpace=THREE.SRGBColorSpace; texture.name='Worn limestone washes';
  return texture;
}

export function createProp() {
  const {random,paint,sheet,dot,finish}=assembly('지붕 돌굴뚝',27622);
  const rock=paint('Grey and honey fieldstone',.85,0,limestone(random));
  const grout=paint('Recessed lime mortar',.99);
  const copper=paint('Patinated copper roof flashing',.51,.39);
  const earthen=paint('Red earthenware flue pots',.66,0,rock.mat.map);
  const roof=z=>(.545-z)/Math.sqrt(3);
  const colors=[0x928776,0xb3a793,0xad9680,0x9e9589,0x887e73,0xb9af98,0xb9a78b,0x999080];

  // A dressed fieldstone, with individually bruised corners and narrow,
  // lighter arrises. Keep the same fracture pattern through the bevels.
  function stone(x0,x1,y0,y1,z0,z1,bev=.026,tone,trim=false,rake=false){
    const base=new THREE.Color(tone??colors[Math.floor(random()*colors.length)]);
    const X=(x0+x1)*.5,Z=(z0+z1)*.5;
    const W=(x1-x0)*.5,D=(z1-z0)*.5;
    const inset=bev*(.69+.32*random());
    const outline=[];
    for(const [sx,sz] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
      const b=bev*(1.08+.87*random());
      const pts=[[W-b,D],[W-.28*b,D-.28*b],[W,D-b]];
      if(sx!==sz)pts.reverse();
      for(const [xx,zz] of pts)outline.push([xx*sx,zz*sz]);
      if(sx===sz)outline.push([W*sx,(random()-.5)*D]);
      else outline.push([(random()-.5)*W,D*sz]);
    }
    const fractured=Math.floor(random()*16);
    const marks=outline.map((_,i)=>({
      x:(random()-.5)*bev*.44,z:(random()-.5)*bev*.45,
      top:(random()-.5)*bev*.61,base:(random()-.5)*bev*.42,
      stain:.89+random()*.14,
      chip:i===fractured && !trim?.86:random()*.16
    }));
    const span=y1-y0;
    const levels=[0,.32*bev/span,bev/span,.49,1-1.16*bev/span,1-.38*bev/span,1];
    const bevel=[1,.33,.04,0,.06,.38,1];
    const light=[.51,.77,.91,.98,1.02,1.11,.98];
    const N=outline.length, first=rock.pos.length/3;
    for(let j=0;j<levels.length;j++){
      const t=levels[j];
      for(let i=0;i<N;i++) {
        const [ox,oz]=outline[i], f=marks[i], nr=trim?.39:1;
        const d=inset*(bevel[j]+(j>=4?f.chip*(j-3)*.38:0));
        const x=X+ox*(1-d/W)+nr*f.x;
        const z=Z+oz*(1-d/D)+nr*f.z;
        const low=rake?Math.max(y0,roof(z)+.083):y0;
        const y=mix(low,y1,t)+nr*(mix(f.base,f.top,t)-f.chip*bev*Math.pow(t,6));
        const shade=1-.13*sat((t-.61)*2.55)*(trim?.25:1);
        const col=base.clone().multiplyScalar(light[j]*f.stain*(1+.065*sin(x*21+z*9+t*4))*shade);
        const index=dot(rock,V(x,y,z),col,x*1.26+z*.94+.5,.5+y*1.25-z*.68);
        if(j){
          const next=first+j*N+(i+1)%N;
          rock.idx.push(index-N,next-N,next,index-N,next,index);
        }
      }
    }
    for(const k of [0,1]) {
      const y=k?y1:rake?Math.max(y0,roof(Z)+.083):y0;
      const cap=dot(rock,V(X,y,Z),base.clone().multiplyScalar(k?1.02:.41),.5,.5);
      const edge=first+k*(levels.length-1)*N;
      for(let i=0;i<N;i++){
        const a=edge+i,b=edge+(i+1)%N;
        if(k)rock.idx.push(a,b,cap);
        else rock.idx.push(b,a,cap);
      }
    }
  }

  // Recessed core ends underneath the sheet metal apron.
  const corners=[[1,1],[1,-1],[-1,-1],[-1,1]];
  for(let k=0;k<4;k++){
    const [x0,z0]=corners[k],[x1,z1]=corners[(k+1)%4];
    sheet(grout,1,1,(u,v)=>{
      const z=.298*mix(z0,z1,u);
      return V(.447*mix(x0,x1,u),mix(roof(z)+.04,1.59,v),z);
    },0x544d42);
  }
  // Stones below the main courses are scribed to the raking roof.
  const W=.484,D=.331;
  function across(cuts,y0,y1,z0,z1,rake=false) {
    for(let i=1;i<cuts.length;i++) stone(cuts[i-1]+.004,cuts[i]-.004,y0+.005,y1-.005,
      z0+.004,z1-.004,.025,undefined,false,rake);
  }
  across([-W,-.115,.208,W],.188,.437,.149,D,true);
  across([-W,.069,W],.437,.657,.114,D);
  for(const s of [-1,1]) {
    const x0=s===1?.279:-W, x1=s===1?W:-.279;
    stone(x0,x1,.24,.652,-.259,.11,.024,undefined,false,true);
  }
  const courses=[.657,.892,1.113,1.356,1.567];
  for(let i=0;i<4;i++){
    const low=courses[i],high=courses[i+1], odd=i%2;
    const h=.008*(random()-.5);
    if(!odd){
      across([-W,-.15+h,.123,W],low,high,D-.197,D);
      across([-W,.044,W],low,high,-D,-D+.197);
      for(const s of [-1,1]) stone(s===1?.275:-W,s===1?W:-.275,low+.005,high-.005,-.13,.13,.025);
    } else {
      for(const s of [-1,1]){
        const split=-.045+.1*random();
        const x0=s===1?.26:-W, x1=s===1?W:-.26;
        stone(x0,x1,low+.005,high-.005,-D,split-.004,.028);
        stone(x0,x1,low+.005,high-.005,split+.004,D,.027);
      }
      across(i===1?[-.26,.26]:[-.26,-.048,.26],low,high,D-.208,D);
      across(i===1?[-.26,.074,.26]:[-.26,.26],low,high,-D,-D+.19);
    }
  }
  stone(-.512,.512,1.562,1.638,-.365,.365,.017,0x756f66,true);
  stone(-.564,.028,1.635,1.791,-.409,.409,.03,0xb9aa93,true);
  stone(.032,.565,1.635,1.791,-.41,.41,.03,0x9d9281,true);

  // A few short mineral fissures follow the bevels of the dressed faces.
  function front(x,y,extra) {
    const {idx,pos}=rock;
    let z=.293;
    for(let i=0;i<idx.length;i+=3){
      const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
      if(pos[a+2]<.18 || pos[b+2]<.18 || pos[c+2]<.18)continue;
      const dx=x-pos[a],dy=y-pos[a+1],bx=pos[b]-pos[a],by=pos[b+1]-pos[a+1];
      const cx=pos[c]-pos[a],cy=pos[c+1]-pos[a+1], det=bx*cy-by*cx;
      const u=(dx*cy-dy*cx)/det,v=(dy*bx-dx*by)/det;
      if(u>=0 && v>=0 && u+v<=1)z=Math.max(z,pos[a+2]*(1-u-v)+pos[b+2]*u+pos[c+2]*v);
    }
    return V(x,y,z+extra);
  }
  function crack(path,width){
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[xx,yy]=path[i];
      sheet(grout,3,2,(u,v)=>{
        const w=(v-.47)*width*(1-(i-1+u)/(path.length-.95));
        return front(mix(x,xx,u)+w,mix(y,yy,u),.0015);
      },(u,v)=>shade(0x665649,0xd0c6ae,v*v));
    }
  }
  crack([[-.309,1.341],[-.325,1.297],[-.311,1.267],[-.339,1.217]],.011);
  crack([[-.312,1.268],[-.284,1.254],[-.263,1.213]],.007);
  crack([[.301,.874],[.289,.846],[.299,.825],[.274,.785]],.012);
  crack([[-.098,.464],[-.076,.512],[-.087,.539]],.01);
  crack([[.28,1.768],[.267,1.741],[.273,1.72],[.245,1.686]],.011);

  // Folded copper flashing. Continuous apron on the long edges, turned
  // corners, counterflashing and standing seams along the roof pitch.
  function edge(k,u,w,d) {
    const [a,b]=corners[k],[c,e]=corners[(k+1)%4];
    return [w*mix(a,c,u),d*mix(b,e,u)];
  }
  const folds=[
    [.637,.545,0,0x293d39],[.637,.545,.017,0x307766],[.629,.536,.026,0x8eb9a2],
    [.607,.508,.025,0x4a917d],[.539,.392,.017,0x336b60],
    [.512,.362,.038,0x28544e],[.505,.354,.065,0x377f72],
    [.497,.346,.157,0x428573],[.506,.355,.168,0x8ab19a],
    [.509,.359,.19,0x9abea3],[.501,.351,.204,0x52816b],[.446,.296,.195,0x324a3e]
  ];
  for(let k=0;k<4;k++){
    const vertical=k%2===0;
    sheet(copper,18,folds.length-1,(u,v,i,j)=>{
      const [w,d,h]=folds[j];
      const [x,z]=edge(k,u,w,d);
      return V(x,roof(z)+h+.003*sin(u*TAU*3)*sin(PI*v),z);
    },(u,v,p,i,j)=>new THREE.Color(folds[j][3]).multiplyScalar(.9+.12*sin(22*u+v)+random()*.095));
    const joints=vertical?3:4;
    for(let i=1;i<joints;i++){
      const seam=i/joints;
      sheet(copper,4,7,(u,v,l,j)=>{
        const [w,d,h]=folds[j], bulge=sin(PI*u)*.012;
        const [x,z]=edge(k,seam+(u-.5)*.033,w+bulge*v,d+bulge*v);
        return V(x,roof(z)+h+.002+bulge*(1-v),z);
      },(u,v)=>shade(0x2c625b,0x92b79f,sin(PI*u)));
    }
    // Small hand-set copper nails along the turned-up strip.
    for(let i=0;i<joints;i++){
      const [x,z]=edge(k,(i+.5)/joints,.502,.351);
      const n=V(vertical?Math.sign(x):0,0,vertical?0:Math.sign(z)), side=V(n.z,0,-n.x);
      sheet(copper,7,3,(u,v)=>V(x,roof(z)+.113,z).addScaledVector(n,.014*v-.003)
        .addScaledVector(side,.013*cos(TAU*u)*(1-.985*v*v)).add(V(0,.013*sin(TAU*u)*(1-.985*v*v),0)),
        (u,v)=>shade(0x593921,0xe1a05e,v));
    }
  }
  const base=dot(copper,V(0,roof(0),0),0x30483b,.5,.5);
  const rim=corners.map(([x,z])=>dot(copper,V(.637*x,roof(z*.545),z*.545),0x2c423f,(x+1)/2,(z+1)/2));
  for(let i=0;i<4;i++)copper.idx.push(rim[(i+1)%4],rim[i],base);

  // The two clay pots were thrown to different heights. Include the full
  // inner throat and a deep black return below the lip.
  function pot(x,z,r,h,k) {
    const bedding=[[1.174,1.775,0x493c32],[1.152,1.796,0x736450],
      [1.114,1.807,0xa4967e],[1.07,1.814,0x675947]];
    sheet(grout,28,3,(u,v,i,j)=>{
      const a=u*TAU, [w,y]=bedding[j];
      return V(x+r*w*sin(a),y+.003*cos(a*3.0),z+r*w*cos(a));
    },(u,v,p,i,j)=>bedding[j][2]);
    const levels=[
      [1.11,-.032,0x49291c],[1.1,.036,0x713d29],[1.06,.082,0xc65432],
      [.99,.124,0xef9553],[.94,.144,0x8b422f],[.91,.2,0xb45433],
      [.846,.44,0xcc6940],[.771,.59,0xe18951],[.756,.65,0xd07144],
      [.81,.683,0xf69f60],[.81,.713,0xd6733c],[.752,.735,0x7f3929],
      [.775,.806,0x8e432e],[.962,.834,0x793727],[1.015,.88,0xe5894d],
      [1.02,.949,0xd5723f],[.979,1,0xf99557],[.896,1.019,0xdf8855],
      [.755,1.018,0x9a573b],[.688,.993,0x573325],[.666,.924,0x361f1d],
      [.631,.79,0x241c1b],[.611,.17,0x110e14],[.009,.14,0x130f13]
    ];
    sheet(earthen,28,levels.length-1,(u,v,i,j)=>{
      const a=u*TAU,[w,t]=levels[j];
      const uneven=.011*cos(a*5+2*k)+.013*sin(3*a+k)+.005*cos(8*a+t);
      return V(x+r*(w+uneven*w)*sin(a)+t*.009*(k?1:-1),1.789+h*t+.003*sin(3*a+5*t),
        z+r*(w+uneven*w)*cos(a));
    },(u,v,p,i,j)=>{
      const t=levels[j][1],a=u*TAU;
      const stain=.87+.077*sin(5*a+2*k)+.06*sin(13*a+.8*t)+.034*cos(23*a+3*t);
      const c=new THREE.Color(levels[j][2]).multiplyScalar(stain);
      if(k) c.lerp(new THREE.Color(0x66312a),.18);
      const soot=sat((t-.846)*6.2)*(.6+.24*sin(3*a+1.1*k)+.16*cos(7*a));
      return c.lerp(new THREE.Color(0x291f1e),soot*.74);
    });
  }
  pot(-.221,-.018,.22,.536,0);
  pot(.249,.017,.183,.416,1);
  return finish();
}
