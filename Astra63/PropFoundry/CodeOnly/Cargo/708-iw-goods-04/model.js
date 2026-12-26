import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi=Math.PI,tau=pi*2;
const v=(...q)=>new THREE.Vector3(...q);
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1);
function makeShop(title){
  const bins=new Map();
  function node(name,parent,p=[0,0,0]){
    const g=new THREE.Group();g.name=name;g.position.set(...p);
    if(parent)parent.add(g);
    bins.set(g,new Map());
    return g;
  }
  const root=node(title);
  function paint(name,color,metalness=.46,roughness=.44){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  }
  function part(group,material,geo,p=[0,0,0],tint=1){
    const pos=geo.attributes.position,colors=new Float32Array(3*pos.count);
    for(let j=0;j<pos.count;++j){
      const x=pos.getX(j)+p[0],y=pos.getY(j)+p[1],z=pos.getZ(j)+p[2];
      const t=.068*Math.cos(14*y+5*z+2*x)*Math.sin(9*x+7*z-2*y)
       +.031*Math.cos(47*y+16*z-9*x)*Math.cos(35*x+6*z)+.021*Math.sin(82*z+41*y+29*x);
      const value=typeof tint==='function'?tint(x,y,z):tint;
      colors[3*j]=value*(1+t);colors[3*j+1]=value*(1+t*1.22);colors[3*j+2]=value*(1+t*1.38);
    }
    geo.setAttribute('color',new THREE.BufferAttribute(colors,3));geo.translate(...p);
    const items=bins.get(group);
    if(!items.has(material))items.set(material,[]);
    items.get(material).push(geo.index?geo.toNonIndexed():geo);
  }
  function block(g,m,p,size,b=.005,ang=0,tint=1){
    const geo=b?new RoundedBoxGeometry(...size,1,b):new THREE.BoxGeometry(...size);
    part(g,m,geo.rotateZ(ang),p,tint);
  }
  function peg(g,m,p,r,h,a=Y,n=10,r2=r){
    const geo=new THREE.CylinderGeometry(r2,r,h,n);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,a));
    part(g,m,geo,p);
  }
  function ring(g,m,p,r,d,a=Z,n=16,s=6){
    const geo=new THREE.TorusGeometry(r,d,s,n);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Z,a));
    part(g,m,geo,p);
  }
  function finish(){
    for(const [g,items] of bins)for(const [m,parts] of items){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name;g.add(mesh);
    }
    return root;
  }
  return {root,node,paint,part,block,peg,ring,finish};
}

// Quarter-sawn stock. All boards sample the same original grain at different
// offsets. Keep a solid material fallback for geometry-only inspection.
function sawMarks(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=192;
  const ctx=canvas.getContext('2d');
  let seed=714319;
  function roll(){
    seed=Math.imul(1664525,seed)+1013904223|0;
    return (seed>>>0)/4294967296;
  }
  ctx.fillStyle='#eddcbe';ctx.fillRect(0,0,768,192);
  for(let i=0;i<165;i++){
    const y=roll()*192,phase=roll()*tau,weight=roll();
    ctx.beginPath();
    for(let x=0;x<=768;x+=6){
      const knot=Math.exp(-((x-260)**2/3800+(y-56)**2/380));
      const h=y+3*Math.sin(2*tau*x/768+y*.033)+1.4*Math.cos(4*tau*x/768+phase)
        +knot*(y<56?-10:10);
      ctx.lineTo(x,h);
    }
    ctx.strokeStyle=weight<.3?'rgba(116,64,31,.16)':'rgba(255,244,211,.32)';
    ctx.lineWidth=.3+1.9*roll()**3;ctx.stroke();
  }
  for(let i=0;i<5;i++){
    ctx.beginPath();ctx.ellipse(260,56,4+i*5,1+i*1.8,-.05,0,tau);
    ctx.strokeStyle='rgba(91,54,28,.22)';ctx.lineWidth=1;ctx.stroke();
  }
  for(let i=0;i<280;i++){
    ctx.fillStyle=roll()>.5?'rgba(93,57,28,.12)':'rgba(255,238,208,.37)';
    ctx.fillRect(roll()*768,roll()*192,roll()**2*57,.22+roll());
  }
  const map=new THREE.CanvasTexture(canvas);map.name='Sawn larch grain';
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
  return map;
}

export const view=[.72,.62,1];
export function createProp(){
  const {root,part,node,paint,block,peg,ring,finish}=makeShop('Insulated block ice case');
  const larch=paint('Waxed larch planking',0xe5a967,.07,.57);
  const oak=paint('Oiled oak cleats',0xc17d45,.05,.52);
  larch.map=oak.map=sawMarks();
  const iron=paint('Marine green strap iron',0x2d595a,.49,.41);
  const teal=paint('Teal cold cargo stencil',0x246560,.2,.52);
  const brass=paint('Gunmetal buckles',0xcf944e,.63,.38);
  const steel=paint('Polished rivet caps',0x9eaaa7,.6,.36);
  const zinc=paint('Lapped sheet zinc',0x93abae,.43,.47);
  const dark=paint('Pitch and felt edging',0x393633,.16,.67);
  const linen=paint('Bone white line paint',0xffecc1,.16,.51);
  const hemp=paint('Tarred hemp rope',0x9f6b3b,.02,.68);
  const straw=paint('Packing rushes',0xe3ba72,.04,.63);
  const ice=paint('Blue glacier ice',0x84bdde,.12,.29);
  const frost=paint('Cloudy ice',0xb2dcec,.08,.34);
  const top=node('Insulated lid',root,[0,.646,-.365]);
  let stock=0;
  function plank(g,m,p,w,h,d,vertical=false,end=false,tint=1,b=.005){
    const geo=new RoundedBoxGeometry(w,h,d,1,b),uv=geo.attributes.uv;
    const du=(.371*stock)%1,dv=(.137*stock)%1;
    for(let j=0;j<uv.count;j++)uv.setXY(j,du+uv.getX(j),dv+uv.getY(j));
    stock++;
    if(vertical)geo.rotateZ(pi/2);
    if(end)geo.rotateY(pi/2);
    part(g,m,geo,p,tint);
  }

  // Double floor on two replaceable sled runners. Felt separates the
  // zinc bath from the structural hardwood.
  for(const s of [-1,1]){
    plank(root,oak,[s*.348,.035,0],.686,.07,.113,false,true,.85,.011);
    block(root,iron,[s*.348,.077,0],[.121,.022,.693]);
  }
  plank(root,oak,[0,.111,0],1.022,.057,.661);
  block(root,dark,[0,.135,0],[1.007,.014,.64]);
  block(root,zinc,[0,.161,0],[.95,.044,.6]);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const y=.201+.125*j;
      plank(root,larch,[0,y,.311*s],1.019,.123,.041,false,false,[.89,1.03,.96,1.05][j]);
      plank(root,larch,[s*.483,y,0],.581,.123,.053,false,true,[.96,1.08,.87,1.02][j]);
    }
    block(root,zinc,[0,.379,.282*s],[.941,.478,.023]);
    block(root,zinc,[.448*s,.379,0],[.022,.478,.554]);
    plank(root,oak,[0,.622,.315*s],1.042,.057,.087);
    plank(root,oak,[.482*s,.622,0],.541,.057,.078,false,true);
    block(root,dark,[0,.649,.287*s],[.944,.015,.032]);
    block(root,dark,[.457*s,.649,0],[.035,.015,.56]);
    for(const t of [-1,1]){
      plank(root,oak,[s*.461,.361,.349*t],.493,.101,.037,true);
      block(root,iron,[s*.506,.37,t*.36],[.023,.552,.022]);
      block(root,iron,[s*.348,.365,t*.34],[.054,.563,.019]);
      for(const h of [.137,.25,.475,.586])
        peg(root,brass,[s*.348,h,t*.352],.011,.011,Z,8);
      for(const h of [.132,.589]){
        block(root,iron,[s*.465,h,t*.37],[.115,.072,.014]);
        block(root,iron,[s*.515,h,t*.308],[.018,.072,.132]);
        peg(root,steel,[s*.435,h,t*.378],.012,.01,Z,8);
        peg(root,steel,[s*.528,h,t*.267],.012,.011,X,8);
      }
    }
  }

  // Hemp lifting bails and turned grips on both ends.
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      block(root,iron,[.52*s,.46,.169*t],[.027,.122,.081],.01);
      for(const y of [.416,.505])peg(root,brass,[.538*s,y,.169*t],.011,.016,X,8);
      peg(root,brass,[s*.55,.46,.169*t],.033,.039,X,12);
      peg(root,dark,[s*.573,.46,.169*t],.022,.017,X,12);
    }
    const path=new THREE.CatmullRomCurve3([
      v(s*.568,.46,-.169),v(s*.596,.441,-.169),v(s*.608,.373,-.152),
      v(s*.609,.295,-.095),v(s*.609,.289,0),v(s*.609,.295,.095),
      v(s*.608,.373,.152),v(s*.596,.441,.169),v(s*.568,.46,.169)
    ]);
    const frames=path.computeFrenetFrames(90,false);
    for(let k=0;k<3;k++){
      const braid=[];
      for(let j=0;j<=90;j++){
        const a=tau*(j*12/90+k/3);
        braid.push(path.getPointAt(j/90).addScaledVector(frames.normals[j],.007*Math.cos(a))
          .addScaledVector(frames.binormals[j],.007*Math.sin(a)));
      }
      part(root,k===1?straw:hemp,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(braid),80,.008,5,false));
    }
    peg(root,oak,[s*.609,.289,0],.024,.172,Z,12);
    for(const t of [-1,1])peg(root,iron,[s*.609,.289,t*.083],.026,.024,Z,12);

    // Rolled-over lid and strap hinges with a continuous working pin.
    for(const t of [-1,1]){
      peg(root,iron,[s*.348+t*.053,.646,-.365],.024,.047,X,12);
      block(root,iron,[s*.348+t*.053,.602,-.354],[.04,.091,.026]);
    }
    peg(root,brass,[s*.348,.646,-.365],.012,.171,X,10);
    peg(top,brass,[s*.348,0,0],.023,.061,X,12);
    block(top,iron,[s*.348,.044,.009],[.056,.096,.026]);
  }
  for(let i=0;i<4;++i)
    plank(top,larch,[0,.045,.101+i*.178],1.048,.066,.176,false,false,[.94,1.06,.91,1.01][i]);
  for(const s of [-1,1]){
    plank(top,oak,[s*.453,.091,.368],.71,.048,.094,false,true,.95);
    block(top,iron,[s*.348,.085,.366],[.058,.019,.724]);
    for(const z of [.049,.23,.5,.681])peg(top,brass,[s*.348,.096,z],.011,.012,Y,8);
    for(const z of [.026,.708]){
      block(top,iron,[s*.455,.106,z],[.113,.024,.046]);
      peg(top,steel,[s*.452,.12,z],.012,.012,Y,8);
    }
  }
  // Insulating panel and a folded tin liner with two stiffening beads.
  block(top,dark,[0,.014,.366],[.931,.026,.572],.01);
  block(top,zinc,[0,.002,.366],[.87,.033,.532],.012);
  for(const s of [-1,1]){
    block(top,steel,[s*.391,-.014,.366],[.018,.011,.446]);
    block(top,steel,[0,-.014,.366+s*.217],[.789,.011,.018]);
    block(top,iron,[s*.301,-.015,.366],[.029,.016,.439]);
    for(const t of [-1,1])peg(top,brass,[s*.301,-.025,.366+t*.19],.011,.011,Y,8);
  }

  // Hasp swings clear of the fixed catch when the cap is raised.
  const hasp=node('Drop hasp',top,[0,.051,.739]);
  block(top,iron,[0,.054,.729],[.156,.074,.02]);
  peg(top,brass,[0,.051,.739],.016,.139,X,12);
  block(hasp,brass,[0,-.059,.009],[.07,.121,.017],.008);
  peg(hasp,brass,[0,-.115,.01],.035,.014,Z,12);
  peg(root,iron,[0,.582,.354],.047,.032,Z,16);
  peg(root,iron,[0,.582,.385],.016,.05,Z,10);
  ring(root,brass,[0,.562,.411],.023,.005,Z,16);

  // The ice works' six-point snow mark is painted on the front, on the
  // exterior lid and on the inside of the metal-lined cover.
  function snow(parent,p,scale,axis){
    const shape=node('Ice works emblem',parent,p);
    shape.rotation.x=axis;shape.scale.setScalar(scale);
    peg(shape,teal,[0,0,0],.144,.003,Z,36);
    ring(shape,linen,[0,0,.001],.13,.004,Z,36,4);
    function stroke(a,b,c,d){
      block(shape,linen,[(a+c)/2,(b+d)/2,.002],[Math.hypot(c-a,d-b),.011,.003],0,Math.atan2(d-b,c-a));
    }
    for(let j=0;j<6;j++){
      const t=j*tau/6,c=Math.cos(t),s=Math.sin(t);
      stroke(0,0,.11*c,.11*s);
      for(const sign of [-1,1])stroke(.053*c,.053*s,.089*c-sign*.035*s,.089*s+sign*.035*c);
    }
  }
  snow(root,[0,.359,.332],1,0);
  snow(top,[0,.079,.366],1.23,-pi/2);
  snow(top,[0,-.015,.366],1.22,pi/2);

  // Packed blocks with irregular cut edges and cloudy, white upper crusts.
  block(root,straw,[0,.321,0],[.856,.298,.525],.025);
  for(let i=0;i<3;++i)for(let j=0;j<2;++j){
    const k=i+3*j,h=.135+.021*Math.sin(k*4.1);
    const geo=new RoundedBoxGeometry(.263,h,.229,1,.021);
    const a=geo.attributes.position;
    for(let q=0;q<a.count;q++){
      const x=a.getX(q),y=a.getY(q),z=a.getZ(q);
      a.setXYZ(q,x+.005*Math.sin(27*y+35*z+k),y+.009*Math.sin(17*x+14*z+3*k),z+.007*Math.cos(21*x+14*y+k));
    }
    geo.rotateY(.036*Math.sin(k*3.7));
    geo.computeVertexNormals();
    const cx=(i-1)*.281,cz=(j-.5)*.256;
    part(root,k===0||k===4?frost:ice,geo,[cx,.457+h/2,cz],(x,y,z)=>
      .58+.39*THREE.MathUtils.smoothstep(y,.457,.457+h)+.078*Math.cos(21*x-6*z+4*k));
    // Small fractured edges and white spalls on the saw cuts.
    for(let n=0;n<3;n++){
      const m=k*3+n;
      const facet=new THREE.IcosahedronGeometry(.017+.004*Math.sin(m*1.3),0);
      facet.scale(1.35,.52,.72).rotateY(.96*m);
      part(root,frost,facet,[cx+.099*Math.cos(k*1.7)+n*.006,.456+h,cz+.059*Math.sin(m*5.6)]);
    }
  }
  for(let i=0;i<28;i++){
    const f=i%2,x=f?((i%4)-2)*.139:.383*Math.sin(i*5.181);
    const z=f?.205*Math.sin(i*1.545):0;
    part(root,i%3?frost:ice,new THREE.IcosahedronGeometry(.011+.009*(i%3)).rotateZ(i),[x,.53+.017*Math.sin(i),z]);
  }
  const result=finish();
  setState(result,false);
  return result;
}

export function setState(root,active){
  root.getObjectByName('Insulated lid').rotation.x=active?0:-pi*.561;
  root.getObjectByName('Drop hasp').rotation.x=active?0:-.58;
  root.updateMatrixWorld(true);
}
