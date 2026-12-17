import * as THREE from 'three';
import { V,C,mix,clamp,workshop } from './workshop.js';

const {PI,sin,cos,pow,max,min,abs,sqrt,hypot}=Math;
const peak=-.29, span=side=>side<0?4.08:5.13;
const front=3.46;
const doorX=-1.02;
const ridgeLine=(t,z)=>{
  const d=clamp((4.10-z)/8.08);
  return 9.32-7.29*t+3.09*t*t+.227*pow(max(0,t),11)-.31*pow(max(0,t),4)
      -d*(1.91-1.273*t)-(.34-.24*t)*sin(d*PI)+1.157*d*sin(t*PI);
};
const pitch=(t,z,s)=> (ridgeLine(t+.001,z)-ridgeLine(t-.001,z))/(.002*span(s));

const lean=(z,t)=>pow(clamp((4.10-z)/8.08),1.26)*(1.138-1.219*t);
export function createCottage({renderer,scene,camera,target,atlas}) {
  // Share a single upload across the four finishes. Image coordinates run down
  // the atlas, and the source albedo is decoded to linear RGB by the sampler.
  const paint=new THREE.Texture(atlas);
  paint.name='Cottage / four painted surfaces';
  paint.flipY=false;
  paint.colorSpace=THREE.SRGBColorSpace;
  paint.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  paint.needsUpdate=true;
  const kit=workshop(scene,paint);
  const {carve,rand,pick}=kit;
  const woods=['#a6602c','#a96630','#985124','#a25928','#b16b32'];
  const ochre=['#b66e2d','#b46c31','#aa622c','#ae642e'];
  const rocks=['#927973','#90786e','#9c7c66','#998678','#ab886d','#8c7974','#b19678','#987768'];
  const wood=()=>pick(woods);
  const timber=(color,l,w,h,shape,opts)=>carve('timber',color,l,w,h,shape,
      {angle:.76,bevel:min(w*.20,h*.21,.072),rough:.019,step:.125,chips:1.24,...opts});
  function beam(x,y,z,w,h,d,color=wood(),opts) {
    timber(color,w,h,d,(u,v,k)=>V(x+u,y+v,z+k),opts);
  }
  function column(x,y,z,w,h,d,color=wood(),opts={}) {
    const bend=rand(-.055,.055)*min(1,h*w*.50);
    timber(color,h,w,d,(u,v,k)=>V(x-v+bend*(.99-4*u*u/(h*h)),y+u,z+k),opts);
  }
  function stone(x,y,z,w,h,d,color=pick(rocks),opts) {
    const a=rand(-.07,.07),b=rand(-.075,.075);
    carve('stone',color,w,h,d,(u,v,k)=>V(x+u+a*v,y+v+b*u,z+k),
      {bevel:[min(.23,w*.228),min(.169,h*.235),min(.24,d*.23)],step:.201,
       rough:.032,pits:.022,uv:(p,u,v,k)=>[u+.61*k,v-.53*k],...opts});
  }

  // Lime walls stretch to the sloping timber deck. One continuous solid keeps
  // the interior closed around the projecting, irregular foundation blocks.
  carve('lime','#ffdea9',7.14,5.0,front*2,(x,y,z)=>{
    const delta=x-peak-lean(z,0),side=Math.sign(delta);
    const t=abs(delta)/(span(side)-side*(lean(z,0)-lean(z,1)));
    const top=ridgeLine(t,z)+.07;
    return V(x,mix(1.0,top,y/5+.5),z);
  },{rough:.023,bevel:.084,step:[.118,.082,.118],uv:p=>[p.x+p.z,p.y+p.z*.168]});
  carve('stone','#635344',7.45,1.46,7.16,(x,y,z)=>V(x,.608+y,z),{step:.23});
  // Uneven masonry courses with full corner quoins and staggered vertical joints.
  for(let row=0;row<2;row++) {
    const h=row ? .80:.78, yc=row?1.05:.308;
    for(const s of [-1,1]){
      for(const t of [-1,1])stone(3.48*s,yc,3.34*t,row?1.29:1.14,h+.06,row?1.03:1.24);
      function wall(a,b,count,side){
        let prev=a;
        for(let i=0;i<count;i++){
          const next=i+1===count?b:mix(a,b,(i+1+rand(-.24,.24))/count);
          const len=next-prev+.031,mid=(prev+next)/2;
          const inset=rand(-.05,.038),y=yc+rand(-.036,.019);
          if(side)stone(s*(3.557+inset),y,mid,.876,h,len);
          else stone(mid,y,s*(3.405+inset),len,h,.828);
          prev=next;
        }
      }
      wall(-2.847,2.847,row?5:6,true);
      if(s<0)wall(-2.885,2.885,row?5:4,false);
      else {
        wall(.48,2.89,2,false);
        wall(-2.99,-2.47,1,false);
      }
    }
  }
  // Deep corbels at four corners. Let the rear wall descend with the roof.
  for(const face of [-1,1]){
    const g=face*.01;
    const high=face===1?5.60:4.38;
    for(const side of [-1,1]){
      const x=3.54*side,z=3.395*face;
      const top=ridgeLine(abs(x-peak)/span(side),z)+.035;
      column(x,(top+1.34)*.5,z,.66,top-1.34,.691,wood(),
        {bevel:.083,step:[.093,.107,.115],rough:.021,chips:1.2});
      column(x+side*.037,top-.48,z+face*.071,.755,1.17,.81,wood(),{bevel:.12,rough:.034});
      timber(wood(),1.74,.36,.45,(u,v,k)=>V(side*(3.20-.53*u-.85*v),high-.416+.85*u-.53*v,z+g+k*side));
      timber(wood(),1.45,.37,.45,(u,v,k)=>V(x-face*k,top-.93+.79*u-.615*v,face*(3.139-.615*u-.79*v)),{rough:.018});
    }
    const centerZ=face*3.464;
    beam(0,high,centerZ,7.41,.661,.444,wood(),{bevel:.092,rough:.027});
    const upper=ridgeLine(0,centerZ);
    column(peak+lean(centerZ,0),((high+.236)+upper)/2,centerZ,.752,upper-high-.236,.48,wood(),{bevel:.089,rough:.024});
    if(face<0){
      column(.24,2.798,centerZ,.513,3.09,.375);
      beam(0,1.518,centerZ,7.26,.265,.318);
      for(const side of [-1,1]) {
        timber(wood(),2.03,.357,.29,(u,v,k)=>V(side*(2.777-u*.701-v*.714),3.596+u*.714-v*.701,centerZ+k*side));
      }
    }
  }
  for(const side of [-1,1]){
    const y=ridgeLine(abs(3.58*side-peak)/span(side),0)-.254;
    timber(wood(),7.96,.49,.46,(u,v,k)=>V(3.58*side+k,y+v-.141*u,-u));
  }

  // Plane the upper ends of the joinery flush with the underside of the roof.
  const frame=kit.batch('timber').position;
  for(let i=0;i<frame.length;i+=3) {
    const x=frame[i],y=frame[i+1],z=frame[i+2];
    const delta=x-peak-lean(z,0),side=Math.sign(delta);
    const t=abs(delta)/(span(side)-side*(lean(z,0)-lean(z,1)));
    const ceiling=ridgeLine(t,z)-.1;
    if(y>ceiling-.22)frame[i+1]=ceiling-.22*Math.exp(-(y-ceiling+.22)/.22);
  }
  // Swept eaves and each course of overlapped, thick, slightly cupped tiles.
  // Distance along the rake is remapped to the pitch; v is normal to it.
  for(const side of [-1,1]) {
    const width=span(side);
    function roof(t,z,lift) {
      const slope=pitch(Math.min(t,.926),z,side),n=1/hypot(1,slope);
      return V(peak+lean(z,t)+side*(width*t-slope*lift*n),ridgeLine(t,z)+lift*n,z);
    }
    const scale=hypot(width,4.7);
    timber('#8c4623',scale,.36,8.06,(u,v,k)=>roof(.49+u/scale,k*side,-.065+v),
      {rough:.018,bevel:.052,chips:.2,step:.16,angle:.95});
    timber(wood(),8.12,.413,.556,(u,v,k)=>roof(.938+side*k/width,-u,v-.07),{rough:.021});
    for(const face of [-1,1]) {
      const z=face*4.034;
      timber(pick(ochre),scale*1.03,.703,.598,(u,v,k)=>{
        const t=.479+u/scale;
        const depth=z+side*k;
        const p=roof(t,depth,0);
        const rise=.44*pow(max(0,t),15);
        const slope=pitch(t,depth,side)+15*rise/(width*max(.01,t));
        const lift=(v-.049)/hypot(1,slope);
        p.x-=side*slope*lift;
        p.y+=.057*sin(t*PI*2.)+.026*t+rise+lift;
        return p;
      },{bevel:.103,step:[.091,.092,.104],rough:.023,chips:1.98});
    }
    const tilePaint=['#c9542e','#d35b33','#c8532c','#d96036','#c54e29','#c65133','#ce592f'];
    const bounds=[.003,.23,.456,.708,1.011];
    for(let row=0;row<4;row++){
      const to=bounds[row+1],start=bounds[row]-(row ? .050:.026);
      const count=row%2===0?5:6;
      let z0=-3.961;
      for(let ix=0;ix<count;ix++) {
        const z1=ix+1===count?3.948:mix(-3.957,3.948,(ix+1+rand(-.189,.178))/count);
        const run=to-start+rand(-.014,.013),w=z1-z0-.032;
        const l=run*scale;
        const skew=rand(-.067,.059),hue=pick(tilePaint);
        const lip=rand(.201,.236);
        carve('fired',hue,l,lip,w,(u,v,k)=>{
          const a=u/l+.5;
          let t=start+run*a+k*skew*.095;
          // The bottom corners are slightly dog-eared.
          t-=.017*clamp((abs(k/w)-.40)*9.5)*clamp((a-.88)*9.);
          const z=(z1+z0)/2+side*k+skew*(a-.5);
          const rise=.179+(row===3 ? .177:.276)*a-.039*(k/w)*(k/w)*4.+.024*sin(a*PI);
          return roof(t,z,rise+v);
        },{step:[.114,.08,.103],rough:.016,bevel:[.064,.042,.086],
           uv:(p,u,v,k)=>[u,k+.61*v],
           shade:(p,u,v,k)=>(.67+.39*(u/l+.5)+.22*clamp((u/l-.424)*13))*(1.-.49*pow(clamp(abs(k/w)*2),9))*(.75+.35*clamp(v/lip+.5))});
        z0=z1;
      }
    }
  }
  timber('#783717',8.25,.727,.61,(u,v,k)=>V(peak+lean(-u,0)+k,ridgeLine(0,-u)+.243+v,-u));
  // Hollow barrel tiles, with small raised splines sealing the joints.
  for(let i=0;i<6;i++){
    const z=mix(4.073,-4.046,i/5);
    function vault(zc,length,width,radius,color) {
      carve('fired',color,3.344*radius,width,length,(u,v,k)=>{
        const theta=u/radius;
        const r=radius+v;
        return V(peak+lean(zc+k,0)+r*sin(theta),ridgeLine(0,zc+k)+.147+r*cos(theta),zc+k);
      },{step:.101,bevel:.056,rough:.017,uv:(p,u,v,k)=>[k,u+v*.86]});
    }
    if(i<5)vault(z-.807,1.676,.195,.59,pick(['#bb4926','#c44c28','#c5522d']));
    vault(z,i===0||i===5 ? .54:.371,.31,.637,'#d65e34');
  }
  for(const face of [-1,1]) {
    const z=face*4.103;
    column(peak+lean(z,0),ridgeLine(0,z)-.11,z,.516,1.169,.687,wood(),{bevel:.082});
  }

  // A masonry flue with staggered courses and a deep, dark open top.
  const cx=2.82,cz=-2.822;
  for(let row=0;row<7;row++) {
    const base=5.049+row*.703;
    const w=1.281+rand(-.014,.063),d=1.066;
    const drift=(row-3)*-.012;
    const col=()=>pick(['#886e60','#796760','#998173','#8b7269','#927361']);
    if(row%2===0) {
      const cut=rand(-.154,.154);
      for(const s of [-1,1])stone(cx+drift+s*w*.248+cut*.5,base,cz,w*.5-s*cut+.048,.769,d,col(),{rough:.031,pits:.024});
    } else {
      for(const s of [-1,1])stone(cx+drift,base+rand(-.019,.02),cz+d*.245*s,w,.773,d*.52,col());
    }
  }
  const capX=cx-.015;
  for(const s of [-1,1]){
    stone(capX,9.513,cz+s*.578,1.617,.503,.498,'#9f7f68',{bevel:.125,pits:.024,rough:.039});
    stone(capX+s*.574,9.513,cz,.495,.533,.763,'#957765',{bevel:.097,pits:.02});
  }
  stone(capX,9.283,cz,1.12,.247,1.12,'#3c2c27',{bevel:.067,pits:.013});

  entry(kit,{timber,column,beam,stone,wood,ochre});
  terrain(kit,stone);
  kit.end();
  illuminate(renderer,scene,camera,target);
  return {size:12.8};
}

function entry(kit,{timber,column,beam,stone,wood,ochre}){
  const {addPrimitive,carve,rand,pick}=kit;
  const dx=doorX, spring=3.505, radius=1.197, sill=.577;
  // An oaken leaf cut to the intrados. Each board has its own local grain.
  const dz=3.758;
  const boards=8;
  for(let i=0;i<boards;i++){
    const w=2*radius/boards;
    const x=-radius+w*(i+.5),z=dz+rand(-.021,.01);
    const color=pick(['#a75c2e','#a6532b','#9b5026','#a8572a','#9f4f25','#9e5026']);
    const length=spring+radius-sill;
    timber(color,length,w-.007,.25,(u,v,k)=>{
      const at=x-v;
      const y1=spring+sqrt(max(0,radius*radius-at*at))+.024;
      return V(dx+at,mix(sill,y1,u/length+.5),z+k);
    },{bevel:.029,rough:.006,step:.093,chips:.22,
       shade:(p,u,v)=>1-.37*pow(clamp(abs(v/w)*2),8)});
  }
  for(const side of [-1,1]){
    column(dx+side*1.43,1.779,3.703,.506,3.587,.581,pick(ochre),
       {bevel:.067,step:.098,chips:2.4,rough:.017});
    beam(dx+side*1.431,spring,3.731,.581,.39,.663,pick(ochre),{bevel:.062});
    const angle=PI*.5-.109;
    timber(pick(ochre),angle*1.424,.489,.563,(u,v,k)=>{
      const theta=u/1.424+side*(PI*.5-angle*.5);
      return V(dx+(1.425+v)*sin(theta),spring+(1.425+v)*cos(theta),3.69+k);
    },{rough:.014,bevel:.063,chips:.95,step:.086});
  }
  timber('#bc7733',.594,.645,.698,(u,v,k)=>V(dx+u*(1.+v*.52),spring+1.463+v,3.745+k),
         {bevel:.073,rough:.021,chips:.4,verticalGrain:true,uv:(p,u,v,k)=>[v,u+.53*k]});
  stone(dx,.214,4.14,2.904,.723,1.746,'#c3a082',
      {bevel:[.259,.143,.288],rough:.026,pits:.029,step:.167});

  // Wrought iron straps with turned pivots and a raised diamond finial.
  const iron='#51494a';
  const dark='#362f31';
  function cylinder(x,y,z,r,h,color,kind='iron',axis='y'){
    const g=new THREE.CylinderGeometry(r,r,h,12,1);
    if(axis==='z')g.rotateX(PI/2);
    addPrimitive(kind,g.translate(x,y,z),C(color));
  }
  function stud(x,y,z,w,h,d,color,kind='iron'){
    addPrimitive(kind,new THREE.SphereGeometry(1,12,10).scale(w,h,d).translate(x,y,z),C(color));
  }
  for(const y of [1.488,3.386]){
    const px=dx-.947;
    carve('iron',iron,1.237,.243,.106,(u,v,k)=>V(px+.506+u,y+v*(1.-.36*u),3.936+k),{bevel:.029,rough:.005});
    carve('iron',iron,.253,.253,.112,(u,v,k)=>V(px+1.097+.707*(u-v),y+.707*(u+v),3.938+k),{bevel:.036,rough:.003});
    cylinder(px,y,3.995,.116,.548,dark);
    cylinder(px,y,3.995,.12,.272,iron);
    for(const s of [-1,1]) {
      cylinder(px,y+s*.242,3.995,.133,.022,'#978177');
      cylinder(px,y+s*.147,3.995,.126,.016,'#3f322e');
    }
    for(const s of [-1,1])cylinder(px,y+s*.206,3.995,.131,.098,'#68514a');
    for(let i=0;i<3;i++)stud(px+.305+.389*i,y,4.005,.059,.059,.047,'#8e7160');
  }
  const kx=dx+.914,ky=2.528;
  stud(kx,ky,3.926,.219,.274,.064,'#8f4f13','gold');
  stud(kx,ky,3.954,.197,.246,.068,'#d28a29','gold');
  cylinder(kx,ky,4.041,.088,.189,'#fbaf29','gold','z');
  stud(kx,ky,4.114,.111,.15,.116,'#eb991b','gold');
  addPrimitive('gold',new THREE.TorusGeometry(.269,.063,10,36).translate(kx,ky-.267,4.097),C('#f2a124'));

  // Rebated window and four panes. Each pane has a warmer central glow,
  // independent of the light rig, with a little amber spill on the surround.
  const x=1.955,y=3.547,z=3.597;
  for(const i of [-1,1])for(const j of [-1,1]){
    carve('glass','#ffc536',.548,.566,.138,(u,v,k)=>V(x+i*.298+u,y+j*.306+v,z+.033+k),
      {bevel:.026,step:.066,rough:.004,shade:(p,u,v,k)=>1.44-3.25*(u*u+v*v)-.38*v});
  }
  for(const s of [-1,1]){
    column(x+s*.758,y,z+.063,.316,1.577,.409,wood(),{rough:.012,bevel:.045});
    column(x+s*.585,y,z+.006,.125,1.312,.266,'#9b4c1a',{rough:.008,bevel:.027});
    beam(x,y+s*.628,z+.003,1.28,.125,.231,'#9b4c1a',{rough:.008,bevel:.022});
  }
  beam(x,y,z+.058,1.216,.132,.222,'#97421b',{bevel:.024,rough:.005});
  column(x,y,z+.053,.137,1.263,.214,'#914016',{bevel:.021,rough:.005});
  beam(x,y+.864,z+.101,1.967,.388,.517,pick(ochre),{rough:.017,bevel:.063});
  beam(x,y-.899,z+.104,2.09,.429,.709,pick(ochre),{rough:.02,bevel:.084});
}

function terrain(kit,stone) {
  const {batch,vertex,quad,rnd,rand,pick}=kit;
  const earth=batch('earth'),leaves=batch('leaves');
  const height=(x,z)=>-.023+.045*sin(3*x+z)*cos(2*z-x)+.041*cos(x*1.7+z*2.1)-.525*clamp((z-4.31)/2.86)+.116*clamp((-z-.31)/3.25);
  // A softly scalloped island, tapering into the warm studio background.
  const n=358,rings=76;
  const centre=vertex(earth,V(0,0,0),C('#ffffff'),0,0);
  const rim=theta=>1+.015*sin(19*theta)+.016*sin(9*theta+2.)+.009*sin(47*theta)-.012*cos(28*theta);
  const color=C('#ffffff');
  for(let r=1;r<=rings;r++)for(let j=0;j<n;j++){
    const at=2*PI*(j+rand(-.28,.28))/n;
    const d=(r+rand(-.33,.34))/rings*rim(at);
    const x=cos(at)*5.69*d+(sin(at)>.0 ? .267:0)*sin(at)*d,z=sin(at)*(sin(at)>0?7.479:5.863)*d;
    const y=height(x,z)+rand(-.018,.018);
    const current=vertex(earth,V(x,y,z),color,x,z,rand(.88,1.098));
    const prev=current-(j===0?1-n:1);
    if(r>1)quad(earth,current,prev,prev-n,current-n);
    else earth.index.push(centre,current,prev);
  }
  // A closed rolled edge carries the same soil down into the underside.
  const under=vertex(earth,V(0,-.482,0),C('#9c6c47'),0,0);
  for(let j=0;j<n;j++) {
    const curr=under-n+j,prev=under-n+(j+n-1)%n;
    const x=earth.position[curr*3],y=earth.position[curr*3+1],z=earth.position[curr*3+2];
    const low=vertex(earth,V(x*.944,y-.071,z*.944),C('#c79f7a'),x,z);
    const prior=under+1+(j+n-1)%n;
    quad(earth,low,prior,prev,curr);
    earth.index.push(under,prior,low);
  }
  function tuft(x,z,size,count) {
    const y=height(x,z);
    const green=pick(['#b3b12c','#9c9a18','#909023','#a8a127','#a0aa23']);
    for(let i=0;i<count;i++){
      const theta=2*PI*(i/count+.11*rnd()),cx=cos(theta),cz=sin(theta);
      const reach=size*rand(.32,.807),h=size*rand(.393,1.0),w=size*rand(.091,.156);
      const blade=C(green).multiplyScalar(rand(.6,1.19));
      for(let j=0;j<=6;j++){
        const t=j/6,bend=reach*(.161+.72*t*t+.219*t);
        for(let k=-1;k<=1;k++){
          const wide=k*w*pow(1.001-t,.63)*(1.041+.38*sin(t*PI));
          const offset=bend+.25*w*abs(k);
          const p=V(x+cx*offset-cz*wide,y-.046+h*(1.48*t-.48*t*t),z+cz*offset+cx*wide);
          const id=vertex(leaves,p,blade,h*t,wide,(.268+1.36*t)*(k<0 ? .75:1));
          if(k>-1&&j>0)quad(leaves,id-4,id-3,id,id-1);
        }
      }
    }
  }
  for(const side of [-1,1])for(const face of [-1,1]) {
    tuft(side*3.992,face*3.81,rand(.817,1.037),11);
    tuft(side*4.357,face*3.2,.464,9);
    tuft(side*3.54,face*4.247,.416,7);
    for(let i=0;i<56;i++){
      const d=rand(-3.62,3.62);
      if(i%2===0)tuft(side*rand(3.89,4.644),d,rand(.095,.327),5);
      else if(face<0||d< -2.58||d>.673)tuft(d,face*rand(3.75,4.409),rand(.11,.309),5);
    }
  }
  tuft(.992,4.153,.729,9);
  tuft(4.325,1.58,.712,11);
  tuft(-3.07,4.175,.531,8);
  for(let i=0;i<58;i++){
    const a=rand(0,2*PI), r=rand(.821,.922);
    const x=cos(a)*5.69*r,z=sin(a)*(sin(a)>0?7.442:5.794)*r;
    if(z>4&&abs(x+1.12)<1.011)continue;
    if(i%3===0) {
      const w=rand(.156,.508);
      stone(x,height(x,z)-.011,z,w,w*.638,w*.87,pick(['#b49072','#947865','#aa8d75']),
        {pits:.009,rough:.019,step:.13,bevel:w*.29});
    }else tuft(x,z,rand(.114,.267),6);
  }
}

function illuminate(renderer,scene,camera,target){
  scene.background=C('#ddd0c9');
  const ambient=new THREE.HemisphereLight('#f8f2f3','#dab8ac',1.886);
  scene.add(ambient);
  const sun=new THREE.DirectionalLight('#fff1dd',2.082);
  sun.position.set(5.6,13.9,8.51);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-9,right:9,bottom:-9,top:9,near:.21,far:34});
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.000285;
  sun.shadow.normalBias=.025;
  scene.add(sun);
  const bounce=new THREE.DirectionalLight('#ffd8af',.594);
  bounce.position.set(-3,1.37,2);
  scene.add(bounce);
  const rim=new THREE.DirectionalLight('#fff0de',1.098);
  rim.position.set(-2,5,-6.5);
  scene.add(rim);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const az=Math.asin(.397),elev=Math.asin(.119);
  target.set(.5,4.259,1.023);
  camera.position.copy(target).addScaledVector(V(sin(az)*cos(elev),sin(elev),cos(az)*cos(elev)),22);
}
