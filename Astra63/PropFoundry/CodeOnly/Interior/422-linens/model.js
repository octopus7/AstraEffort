import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.46,.7,1];
const {sin,cos,PI,sqrt}=Math,TAU=PI*2,V=(...a)=>new THREE.Vector3(...a);

function clothAndTimber(){
  let seed=83199;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function canvas(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    return [c.getContext('2d'),t];
  }
  const [w,wood]=canvas(768,384);
  w.fillStyle='#fff0e1';w.fillRect(0,0,768,384);
  for(let i=0;i<495;i++){
    const x=rand()*1100-370,y=rand()*418-17,r=60+rand()*340,a=rand()-.5;
    const wide=i<125;
    w.fillStyle=wide?(a>0?'#fffedb4d':'#7628131c'):(a>0?'#fffde194':'#8527132d');
    w.beginPath();
    for(const k of [-1,1])for(let j=0;j<=18;j++){
      const f=k===1?j/18:1-j/18,u=x+f*r;
      const h=6*sin(y*.031+u*.021)+3.16*cos(u*.047+y*.053);
      w.lineTo(u,y+h+k*(wide?4:.76)*sin(PI*f));
    }
    w.fill();
  }
  const [c,fabric]=canvas(768,480);
  c.fillStyle='#155658';c.fillRect(0,0,768,480);
  for(let y=-48;y<560;y+=72)for(let x=-66;x<840;x+=72){
    const X=x+((y+48)/72%2)*36;
    const grad=c.createRadialGradient(X,y,4,X,y,54);
    grad.addColorStop(0,'#5aaf9738');grad.addColorStop(1,'#1c876800');
    c.fillStyle=grad;c.fillRect(X-54,y-54,108,108);
  }
  c.setLineDash([7,5]);c.lineWidth=1.7;c.lineCap='round';
  for(let i=-800;i<1320;i+=112)for(const s of [-1,1]){
    c.strokeStyle='#b3d8ac78';c.beginPath();c.moveTo(i,0);c.lineTo(i+480*s,480);c.stroke();
  }
  for(let i=0;i<768;i+=3){c.fillStyle='#f2e4b50c';c.fillRect(i,0,1,480);}
  for(let j=0;j<480;j+=3){c.fillStyle='#101f3122';c.fillRect(0,j,768,1);}
  c.strokeStyle='#f6dda0';c.setLineDash([8,6]);c.lineWidth=3;
  c.strokeRect(23,20,722,440);
  const [l,linen]=canvas(384,256);
  l.fillStyle='#edc687';l.fillRect(0,0,384,256);
  for(let i=0;i<384;i+=40){
    l.fillStyle='#ba332966';l.fillRect(i,0,19,256);l.fillRect(0,i,384,19);
    l.fillStyle='#a121263e';l.fillRect(i+3,0,1,256);l.fillRect(0,i+3,384,1);
  }
  return {wood,fabric,linen};
}

// 바느질 함. Dimensions below are in centimetres. The deep lid clears the bobbins.
export function createProp(){
  const root=new THREE.Group();
  root.name='바느질 함';
  let frame=root;
  const tex=clothAndTimber();
  function mat(name,color,roughness=.56,metalness=0,map=null,shade=false){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,side:THREE.DoubleSide,vertexColors:shade});
  }
  const walnut=mat('Walnut rails',0x924625,.46,.015,tex.wood);
  const oak=mat('Oiled cherry',0xb45b2e,.44,.02,tex.wood);
  const maple=mat('Beech end grain',0xeaa453,.47,0,tex.wood);
  const dark=mat('Deep mahogany reveals',0x582925,.53,0,tex.wood);
  const brass=mat('Waxed brass',0xe9a342,.27,.67);
  const bright=mat('Worn brass edges',0xffd672,.28,.55);
  const bronze=mat('Aged bronze',0x96572b,.44,.57);
  const black=mat('Occluded recesses',0x361e20,.81);
  const steel=mat('Polished shears',0xd9ebeb,.23,.76);
  const edge=mat('Honed steel bevels',0x8498a6,.31,.63);
  const cord=mat('Ecru cotton',0xffe4aa,.73);
  const quilt=mat('Diamond quilted teal lining',0xd7f2ef,.86,0,tex.fabric);
  const check=mat('Gingham pocket',0xe9ddd9,.83,0,tex.linen);
  const jade=mat('Teal felt',0x236763,.87);
  const berry=mat('Wine coloured binding',0x922e36,.62);
  const rose=mat('Tomato pincushion velvet',0xffffff,.87,0,null,true);
  const yarn=mat('Dyed silk windings',0xffffff,.51,0,null,true);
  const enamel=mat('Glass pinheads and buttons',0xffffff,.26,.065,null,true);
  function part(g,m,x=0,y=0,z=0){
    const p=new THREE.Mesh(g,m);p.position.set(x,y,z);frame.add(p);return p;
  }
  function section(x,y,z){
    const sub=new THREE.Group();sub.position.set(x,y,z);frame.add(sub);return sub;
  }
  function surface(m,n,k,fn){
    const xyz=[],uv=[],ix=[],colors=[];
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
      const [x,y,z,u=i/n,v=j/k,c]=fn(i/n,j/k,i,j);
      xyz.push(x,y,z);uv.push(u,v);
      if(c)colors.push(...c.toArray());
      if(i!==n&&j!==k){
        const a=j*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,b,b+1,a+1);
      }
    }
    const g=new THREE.BufferGeometry();g.setIndex(ix);
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(colors.length)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const N=g.attributes.normal,P=g.attributes.position;
    for(let j=0;j<=k;j++){
      const a=j*(n+1),b=a+n;
      if(V().fromBufferAttribute(P,a).distanceToSquared(V().fromBufferAttribute(P,b))>1e-8)continue;
      const dir=V().fromBufferAttribute(N,a).add(V().fromBufferAttribute(N,b)).normalize();
      N.setXYZ(a,dir.x,dir.y,dir.z);N.setXYZ(b,dir.x,dir.y,dir.z);
    }
    return part(g,m);
  }
  // Rounded planks get one unbroken grain across their corner bevels.
  function board(x,y,z,w,h,d,m,bevel=.105,r=.28,upright=false){
    const Y=upright?d:h,Z=upright?h:d;
    const R=Math.min(r,w*.48,Z*.48),e=Math.min(bevel,R*.86,Y*.43);
    const levels=[[-.5*Y,e],[-.5*Y+e,0],[.5*Y-e,0],[.5*Y,e]];
    const steps=R<.21?2:3,N=steps*4;
    const rounded=(i,inset)=>{
      const k=Math.floor(i/steps),a=k*PI/2+(i%steps)*PI/(2*(steps-1));
      return [(k===0||k===3?1:-1)*(w*.5-R)+(R-inset)*cos(a),(k<2?1:-1)*(Z*.5-R)+(R-inset)*sin(a)];
    };
    const xyz=[],uv=[],ix=[];
    for(let j=0;j<=5;j++)for(let i=0;i<N;i++){
      const lid=j===0||j===5;
      const [height,inset]=levels[Math.max(0,Math.min(3,j-1))];
      const [a,b]=rounded(i,inset);
      xyz.push(a,height,b);
      if(lid)uv.push(.5+a/w,.5-b/Z);
      else uv.push(.5+a/w+.45*b/Z,height/Y+.5);
      if(j>=1&&j<=3){
        const p=N*j+i,q=N*j+(i+1)%N;
        ix.push(p,p+N,q,q,p+N,q+N);
      }
    }
    for(const j of [0,5]){
      const t=j*N,mid=xyz.length/3;
      xyz.push(0,j?Y*.5:-Y*.5,0);uv.push(.5,.5);
      for(let i=0;i<N;i++)ix.push(mid,t+(j?(i+1)%N:i),t+(j?i:(i+1)%N));
    }
    const g=new THREE.BufferGeometry();g.setIndex(ix);
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    const p=part(g,m,x,y,z);
    if(upright)p.rotation.x=PI/2;
    return p;
  }
  const panel=(x,y,z,w,h,d,m,e,r)=>board(x,y,z,w,h,d,m,e,r,true);
  function ball(x,y,z,a,b,c,m,tint){
    const g=new THREE.SphereGeometry(1,10,7);
    if(tint)paint(g,tint);
    const o=part(g,m,x,y,z);o.scale.set(a,b,c);return o;
  }
  function paint(g,hex){
    const colors=[],c=new THREE.Color(hex);
    for(let i=0;i<g.attributes.position.count;i++)colors.push(...c.toArray());
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    return g;
  }
  function rod(a,b,r,m,n=10,end=r){
    const A=V(...a),B=V(...b),D=B.clone().sub(A);
    const o=part(new THREE.CylinderGeometry(end,r,D.length(),n),m,...A.lerp(B,.5).toArray());
    o.quaternion.setFromUnitVectors(V(0,1,0),D.normalize());return o;
  }
  function curve(pts,r,m,n=16,k=6){
    return part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,k,false),m);
  }
  function lathe(x,y,z,profile,m,n=18){
    const obj=surface(m,n,profile.length-1,(u,v,i,j)=>[cos(TAU*u)*profile[j][0],profile[j][1],sin(TAU*u)*profile[j][0]]);
    obj.position.set(x,y,z);return obj;
  }
  function stud(x,y,z,r=.155,m=bright){
    rod([x,y,z],[x,y,z+.095],r,m,9,r*.82);
  }
  // Solid foot, tongue-and-groove rails, and a removable fitted tray.
  board(0,.4,0,33.7,.8,21.8,dark,.18,.59);
  board(0,1,0,34.48,.71,22.32,oak,.16,.5);
  board(0,1.49,0,34.08,.24,22,brass,.055,.49);
  for(const s of [-1,1]){
    board(0,5.06,s*10.25,33.92,7.02,1.23,walnut,.16,.31);
    board(16.375*s,5.06,0,1.17,7.02,19.38,oak,.134,.25);
    board(0,8.81,10.28*s,34.19,.68,1.35,oak,.13,.27);
    board(16.38*s,8.81,0,1.43,.68,19.29,oak,.13,.26);
    board(0,8.34,s*10.827,33.76,.174,.15,maple,.032,.05);
    for(let i=0;i<3;i++){
      const h=2.48+i*2.33;
      for(const t of [-1,1])panel(16.18*s,h,10.862*t,1.21,.84,.114,oak,.047,.14);
    }
    for(const t of [-1,1]){
      board(16.16*s,2.09,10.79*t,1.62,1.43,.28,bronze,.086,.11);
      board(16.93*s,2.09,10.15*t,.32,1.43,1.55,bronze,.086,.12);
      if(t===1)stud(16.13*s,2.08,10.921);
    }
  }
  board(0,4.68,0,31.62,1.62,19.28,dark);
  board(0,5.5,0,31.56,.34,19.18,jade,.12);
  board(.17,7.43,0,.51,3.96,19.41,maple,.113,.18);
  board(-7.8,7.32,-2.52,15.37,3.51,.52,maple);
  board(7.84,7.32,2.72,14.91,3.51,.54,maple);
  board(8.07,6.66,6.18,15,2.01,6.18,walnut);
  board(8.07,7.69,6.18,15.17,.24,6.19,jade);
  panel(0,6.66,10.97,4.23,3.64,.25,dark,.093,.48);
  panel(0,6.8,11.14,3.92,3.35,.25,bronze,.079,.42);
  panel(0,6.8,11.318,3.48,2.96,.275,brass,.081,.29);
  for(const s of [-1,1])for(const t of [-1,1])stud(s*1.39,6.86+t*1.051,11.45,.119,bronze);
  panel(0,7.99,11.61,1.72,2.54,.29,bright,.109,.37);
  rod([-.82,8.96,11.72],[.82,8.96,11.72],.29,brass,12);
  stud(0,7.13,11.74,.43,bronze);stud(0,7.13,11.83,.303,brass);

  const lid=frame=section(0,9.15,-10.79);
  lid.rotation.x=-.226;
  panel(0,11,-4.62,34.18,22.01,.91,walnut,.21,.52);
  panel(0,11,-5.031,31.9,19.63,.39,oak,.162,.39);
  panel(0,11,-4.04,31.78,19.53,.53,quilt,.16,.36);
  for(const s of [-1,1]){
    panel(16.38*s,11,-2.29,1.37,21.96,4.43,walnut,.17,.38);
    panel(0,11+10.287*s,-2.29,31.62,1.341,4.43,oak,.15,.25);
    panel(16.35*s,11,-.116,.22,20.87,.132,maple,.052,.09);
    panel(0,11+10.302*s,-.119,32.58,.215,.132,maple,.052,.09);
    panel(0,11+10.256*s,-5.069,32,.161,.11,maple,.039,.069);
  }
  panel(0,21.28,.05,3.8,1.25,.38,brass,.12,.29);
  for(const s of [-1,1])stud(s*1.38,21.34,.244,.166,bronze);
  rod([-1,21.66,.28],[1,21.66,.28],.222,bronze);
  for(const s of [-1,1]){
    panel(s*10.99,.88,.03,3.72,1.44,.24,brass,.062,.153);
    rod([s*10.98-1.97,.158,.105],[s*10.98+1.97,.158,.105],.293,bronze,12);
    for(const t of [-1,1])stud(10.94*s+1.24*t,.99,.18);
  }

  // Shears in a keeper, held against the quilted lining.
  const shears=frame=section(-7.36,11.53,-3.32);
  shears.rotation.z=.345;
  for(const s of [-1,1]){
    const loop=part(new THREE.TorusGeometry(1.94,.317,7,26),brass,s*2.37,4.66,.21);
    loop.scale.y=1.16;
    curve([[s*3.16,2.58,.227],[s*1.72,2.19,.252],[s*.86,1.2,.251],[0,-.09,.25]],.361,brass,9,8);
    curve([[s*.55,4.03,.177],[s*.643,2.84,.18],[s*.21,1.15,.182],[0,0,.224]],.203,bright,9,6);
    const k=frame=section(0,0,.091*s);
    const blade=new THREE.Shape();
    blade.moveTo(-.76*s,-.17);blade.lineTo(.31*s,.063);
    blade.lineTo(.44*s,-3.04);blade.lineTo(.365*s,-7.81);
    blade.quadraticCurveTo(-.64*s,-5.8,-.76*s,-.17);
    part(new THREE.ExtrudeGeometry(blade,{depth:.116,bevelThickness:.055,bevelSize:.068,bevelSegments:1,curveSegments:5}),s>0?steel:edge);
    frame=shears;
  }
  stud(0,0,.436,.782,bronze);stud(0,0,.56,.619,bright);stud(0,0,.674,.35,edge);
  const slit=panel(0,0,.793,.53,.081,.033,black,.012,.03);slit.rotation.z=.38;
  frame=lid;
  panel(-6.56,8.04,-2.91,8.64,1.89,.32,berry,.116,.24);
  for(const s of [-1,1]){
    panel(-6.56+s*3.78,8.04,-3.385,.99,1.766,.724,berry,.11,.19);
    panel(-6.56,8.05+.674*s,-2.712,8.44,.101,.084,cord,.025,.041);
    stud(-6.56+s*3.73,8.01,-2.726,.228,bright);
  }
  // A swatch pocket, three steel needles and a loose loop of red thread.
  panel(7.55,6,-3.49,14.35,8.59,.78,check,.171,.66);
  panel(7.55,10.1,-3.04,14.41,1.05,.34,berry,.12,.31);
  panel(7.55,10.21,-2.82,14.34,.145,.166,cord,.055,.065);
  panel(7.35,13.93,-3.511,12.71,1.94,.462,cord,.159,.37);
  panel(7.35,13.93,-3.236,12.58,1.36,.179,maple,.079,.26);
  for(let i=0;i<3;i++){
    const x=3.7+i*2.23,y=17.42+i*.53;
    rod([x-.24,10.35,-3.36],[x+.2,y-.39,-3.196],.077,steel,7,.099);
    const eye=part(new THREE.TorusGeometry(.196,.068,5,12),steel,x+.2,y,-3.195);
    eye.scale.y=2.29;
  }
  curve([[8.1,18.33,-3.47],[8.45,18.6,-2.926],[9.44,19.08,-2.99],[11.87,18.21,-3.07],
    [12.17,16.59,-3.1],[11.16,15.35,-3.09],[10.29,15.92,-3.07],[10.81,16.57,-3.07],[12.46,16.03,-2.95],[13.61,14.95,-3.23]],.073,berry,26,5);
  frame=root;
  for(const s of [-1,1]){
    const a=[15.451*s,7.36,-4.63],b=[15.47*s,11.853,-6.327],c=[15.446*s,15.96,-13.21];
    rod(a,b,.219,bronze,8);rod(b,c,.228,brass,8);
    for(const p of [a,b,c])rod([p[0]-s*.32,p[1],p[2]],[p[0]+s*.531,p[1],p[2]],.369,brass);
  }

  function bobbin(x,y,z,tint,angle,scale=1){
    frame=section(x,y,z);frame.rotation.z=angle;frame.scale.setScalar(scale);
    for(const s of [-1,1]){
      const rim=[[.48,2.993],[2.2,2.993],[2.343,3.105],[2.343,3.492],[2.207,3.614],[.56,3.614],[.442,3.431]].map(([r,h])=>[r,s*h]);
      lathe(0,0,0,rim,maple,18);
      rod([0,s*3.28,0],[0,s*3.468,0],.464,black,14);
    }
    const c=new THREE.Color(tint);
    surface(yarn,18,20,(u,v,i,j)=>{
      const a=u*TAU,r=(j%2?2.029:1.916)+.12*sin(PI*v)+.054*sin(v*14+a);
      const light=.71+(j%2?.27:.02)+.15*sin(PI*v);
      return [r*cos(a),v*6.08-3.04,r*sin(a),u,v,c.clone().multiplyScalar(light)];
    });
    const twisted=new THREE.CatmullRomCurve3(Array.from({length:35},(_,i)=>{
      const a=i*TAU/13;
      return V(2.101*cos(a),-1.91+.119*i,2.101*sin(a));
    }));
    const winding=new THREE.TubeGeometry(twisted,34,.067,4,false);
    part(paint(winding,tint),yarn);
    frame=root;
  }
  bobbin(-13.04,9.08,-5.83,0xdf5350,0,.972);
  bobbin(-7.75,9.19,-5.97,0x178e83,0);
  bobbin(-2.61,9.027,-6.07,0xe7a02a,0,.93);
  board(-7.76,6.139,3.73,15.29,.891,11.86,check,.154,.44);
  board(-7.76,6.887,3.36,15.29,.758,11.29,cord,.157,.4);
  bobbin(-11.62,9.747,.67,0x7176b8,PI/2,.991);
  bobbin(-4.11,9.73,.58,0xf3cd92,PI/2,.966);
  bobbin(-11.66,9.751,6.32,0x26968c,PI/2,.977);
  bobbin(-4.036,9.859,6.12,0xc83346,PI/2,.996);

  // The pincushion is gathered into eight lobes by the radial seams.
  const cushion=frame=section(8.032,8.74,-3.65);
  surface(rose,56,14,(u,v)=>{
    const a=u*TAU,b=(v-.5)*PI,fold=.5-.5*cos(8*a);
    const r=cos(b)*(.866+.134*fold);
    const h=3.49*sin(b)*(1-.14*Math.abs(sin(b))**7+.086*fold);
    const c=new THREE.Color(0xc62a2f).multiplyScalar(.41+fold*.53+v*.27);
    return [6.73*r*cos(a),h,5.76*r*sin(a),u,v,c];
  });
  for(let i=0;i<8;i++){
    const a=TAU*i/8;
    surface(berry,2,11,(u,v)=>{
      const b=(v-.36)*PI*.861;
      const h=3.49*sin(b)*(1-.14*Math.abs(sin(b))**7)+.034;
      const r=.874*cos(b),q=a+(u-.5)*.033;
      return [6.73*r*cos(q),h,5.76*r*sin(q)];
    });
    const tip=ball(.919*cos(a),3.234,.919*sin(a),1.31,.238,.497,jade);
    tip.rotation.y=-a;tip.rotation.z=.041;
  }
  ball(0,3.426,0,.625,.421,.625,brass);
  for(const [x,z,dx,dz,h,color] of [[-3.01,-1,-.93,-.33,6.124,0x3ba8ca],[-2,1.07,-.36,1.19,5.45,0xffda65],
    [1.38,.93,.78,.53,5.81,0xfcdfaa],[3.497,-.87,.78,-.78,6.22,0xd59116],[.146,-2.15,-.366,-.745,5.428,0xe74830],
    [3.23,2.11,1.61,1.52,4.521,0x38b9ae],[-.46,3.47,-.293,1.14,4.566,0xf8b37e]]){
    const p=[x+dx,h,z+dz];
    rod([x,1.153,z],p,.069,steel,6);
    ball(...p,.378,.378,.378,enamel,color);
  }
  frame=root;
  const thimble=frame=section(13.24,7.79,6.37);
  lathe(0,0,0,[[1.768,.03],[1.914,.19],[1.905,.438],[1.757,.503],[1.63,1.298],[1.34,3.611],
    [1.204,3.874],[.848,4.034],[.04,4.082]],brass,24);
  lathe(0,0,0,[[1.765,.78],[1.751,.949],[1.689,1.145]],bright,24);
  for(let i=0;i<4;i++){
    const y=1.58+i*.574,r=1.64-(y-1.25)*.13;
    for(let j=0;j<16;j++){
      const a=TAU*(j+.5*(i%2))/16;
      const spot=part(new THREE.CircleGeometry(.148,6),bronze,r*cos(a),y,r*sin(a));
      spot.rotation.order='YXZ';spot.rotation.y=PI/2-a;spot.rotation.x=-.128;
    }
  }
  frame=root;
  const tape=frame=section(8.044,7.83,6.278);
  lathe(0,0,0,[[2.812,.01],[2.812,2.175],[2.746,2.227],[.846,2.227],[.831,.01]],cord,36);
  rod([0,.371,0],[0,1.986,0],.84,dark,16);
  for(let i=0;i<6;i++){
    const r=2.526-.304*i;
    lathe(0,0,0,[[r,2.229],[r-.062,2.24]],bronze,36);
  }
  for(let i=0;i<36;i++){
    const a=i*TAU/36,d=i%6===0?1.28:i%2===0?.758:.411;
    surface(dark,1,1,(u,v)=>[2.818*cos(a+.043*u),2.19-d*v,2.818*sin(a+.043*u)]);
  }
  frame=root;
  function button(x,y,z,r,c,angle){
    frame=section(x,y,z);frame.rotation.z=angle;frame.scale.setScalar(r);
    const base=lathe(0,0,0,[[.05,-.138],[.94,-.138],[1,-.042],[.974,.091],[.884,.166],[.76,.147],[.68,.042],[.005,.042]],enamel,20);
    paint(base.geometry,c);
    for(const s of [-1,1])for(const t of [-1,1])rod([.181*s,.036,t*.181],[.181*s,.055,t*.181],.109,black,7);
    frame=root;
  }
  button(2.787,8.029,4.946,1.376,0xe79547,-.02);
  button(3.043,8.041,7.977,1.374,0xf7ebce,.015);
  button(3.72,8.43,6.527,1.282,0x3c9b9d,.156);

  root.updateMatrixWorld(true);
  const slots=new Map();
  root.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry;
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
    g.applyMatrix4(o.matrixWorld);
    if(!slots.has(o.material))slots.set(o.material,[]);
    slots.get(o.material).push(g);
  });
  root.clear();
  for(const [m,geos] of slots){
    const g=mergeGeometries(geos,false);g.scale(.01,.01,.01);
    part(g,m).name=m.name;
    for(const src of geos)src.dispose();
  }
  return root;
}
