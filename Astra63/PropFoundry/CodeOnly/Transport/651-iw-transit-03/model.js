import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.41,.196,1];

// Two stops on a quarter-turn square indicator. The same destination reads
// upright on both sides of the platform, even after the drum is indexed.
export function setState(root,active){
  const drum=root.getObjectByName('Destination drum and crank');
  drum.rotation.x=active ? Math.PI/2 : 0;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Two-way platform destination indicator';
  const frame=new THREE.Group(),drum=new THREE.Group();
  frame.name='Cast station standards and letter box';
  drum.name='Destination drum and crank';
  const H=1.755,S=1.038;
  drum.position.y=H;
  root.add(frame,drum);
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const {PI,sin,cos,hypot}=Math, tau=PI*2;
  const V=p=>new THREE.Vector3(...p), up=V(Y);
  const axis=d=>new THREE.Quaternion().setFromUnitVectors(up,V(d));
  const spin=(d,a)=>new THREE.Quaternion().setFromAxisAngle(V(d),a);
  const mat=(name,color,metalness,roughness,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const batches=new Map();
  function add(g,m,p,q) {
    if(q)g.applyQuaternion(q);
    g.translate(...p);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function flush(group) {
    for(const [m,gs] of batches) {
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      group.add(mesh);
    }
    batches.clear();
  }
  function block(m,p,w,h,d,r=.008,q) {
    add(new RoundedBoxGeometry(w,h,d,1,r),m,p,q);
  }
  function section(m,p,dir,profile,n=20) {
    const angles=profile.slice(1).map(([r,h],i)=>{
      const dx=r-profile[i][0],dy=h-profile[i][1],l=hypot(dx,dy);
      return [dy/l,-dx/l,l];
    });
    function normal(i,j) {
      const v=angles[i],w=angles[j];
      if(!w||v[0]*w[0]+v[1]*w[1]<.52) return v;
      const x=v[0]+w[0],y=v[1]+w[1],l=hypot(x,y);
      return [x/l,y/l];
    }
    const pos=[],norm=[],uv=[],idx=[];
    const length=angles.reduce((a,b)=>a+b[2],0);
    let distance=0;
    for(let i=0;i<angles.length;i++){
      const k=pos.length/3, start=normal(i,i-1),stop=normal(i,i+1);
      for(let j=0;j<=n;j++){
        const a=tau*j/n;
        for(let f=0;f<2;f++) {
          const [r,y]=profile[i+f], [x,z]=f?stop:start;
          pos.push(r*sin(a),y,r*cos(a));
          norm.push(x*sin(a),z,x*cos(a));
          uv.push(j/n,(distance+f*angles[i][2])/length);
        }
        if(j<n) {
          const t=k+j*2;
          if(profile[i][0]>0) idx.push(t,t+2,t+1);
          if(profile[i+1][0]>0) idx.push(t+2,t+3,t+1);
        }
      }
      distance+=angles[i][2];
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    if(n<=8) {
      const flat=g.toNonIndexed();
      flat.computeVertexNormals();
      add(flat,m,p,axis(dir));
    } else add(g,m,p,axis(dir));
  }
  function disc(m,p,dir,r,d,b=0,n=20) {
    const h=d/2;
    section(m,p,dir,b>0 ? [[0,-h],[r-b,-h],[r,b-h],[r,h-b],[r-b,h],[0,h]]
                         : [[0,-h],[r,-h],[r,h],[0,h]],n);
  }
  function cast(m,shape,p,d,b,q) {
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:true,bevelSize:b,
      bevelThickness:b,bevelSegments:2,curveSegments:10});
    g.translate(0,0,b-d/2);
    add(g,m,p,q);
  }

  // Baked vitreous lettering, fine double rules, enamel pinholes and worn corners.
  function enamel(words,base,seed,header=false) {
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas'), ctx=c.getContext('2d');
    const w=c.width=1536,h=c.height=header?248:288;
    const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
    const glaze=ctx.createLinearGradient(0,0,0,h);
    glaze.addColorStop(0,'rgba(20,12,7,.41)');
    glaze.addColorStop(.17,'rgba(255,230,192,.06)');
    glaze.addColorStop(.78,'rgba(242,255,251,.015)');
    glaze.addColorStop(1,'rgba(27,19,9,.34)');
    ctx.fillStyle=glaze;ctx.fillRect(0,0,w,h);
    function rule(start,d,width,color) {
      ctx.lineWidth=width;ctx.strokeStyle=color;
      const s=start;
      ctx.beginPath();ctx.moveTo(s+d,s);
      ctx.lineTo(w-s-d,s);ctx.quadraticCurveTo(w-s-d,s+d,w-s,s+d);
      ctx.lineTo(w-s,h-s-d);ctx.quadraticCurveTo(w-s-d,h-s-d,w-s-d,h-s);
      ctx.lineTo(s+d,h-s);ctx.quadraticCurveTo(s+d,h-s-d,s,h-s-d);
      ctx.lineTo(s,s+d);ctx.quadraticCurveTo(s+d,s+d,s+d,s);ctx.closePath();ctx.stroke();
    }
    rule(12,23,6,'#e8bf72');rule(21,23,2.4,'#ecd8ac');
    ctx.font=header?'bold 226px "Times New Roman", serif':'bold 226px Georgia, serif';
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    const metrics=ctx.measureText(words);
    const sy=h*(header?.606:.631)/(metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent);
    ctx.save();
    ctx.translate(w*.5,h*.5+sy*(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)*.5);
    ctx.scale((w-160)/metrics.width,sy);
    ctx.fillStyle='rgba(17,14,16,.8)';ctx.fillText(words,3,5);
    ctx.fillStyle='#ffebbd';ctx.fillText(words,0,0);
    ctx.restore();
    for(let i=0;i<8400;i++) {
      const x=rand()*w,y=rand()*h,t=rand();
      ctx.fillStyle=t<.65?'#371f18':'#ffe6b2';
      ctx.globalAlpha=rand()*.17;
      ctx.fillRect(x,y,.5+rand()*3,.5+rand()*1.3);
    }
    for(let i=0;i<185;i++) {
      ctx.globalAlpha=rand()*.51;
      ctx.fillStyle=i%2?'#764936':'#d9b678';
      const y=rand()**2*29;
      ctx.fillRect(rand()*w,i%3?y:h-y,rand()*13+1,rand()*4+1);
    }
    const tex=new THREE.CanvasTexture(c);
    tex.name=words+' fired enamel';
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.anisotropy=4;
    return tex;
  }
  function signPaint(name,text,base,seed,header=false) {
    const tex=enamel(text,base,seed,header);
    return mat(name,tex?0xffffff:base,.13,.45,tex);
  }
  function stipple(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'),ctx=c.getContext('2d');
    c.width=c.height=256;
    let seed=24382;
    const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    ctx.fillStyle='#fcfaf3';ctx.fillRect(0,0,256,256);
    for(let i=0;i<5400;i++){
      const x=rand()*256,y=rand()*256,r=i<160?2+rand()*21:.26+rand()*.9;
      ctx.fillStyle=i%3===0?'#9c5b21':'#344038';
      ctx.globalAlpha=rand()*(i<160?.073:.25);
      ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    }
    const tex=new THREE.CanvasTexture(c);
    tex.name='Mottling of stove enamel and weathered brass';
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    return tex;
  }
  const wear=stipple();
  const teal=mat('Brunswick green station enamel',0x23524f,.42,.39,wear);
  const raised=mat('Rubbed green highlights',0x356764,.41,.37,wear);
  const iron=mat('Blue black casting',0x333f46,.56,.46);
  const inset=mat('Shadow within letter box',0x18252a,.19,.68);
  const steel=mat('Bright bolt steel',0x848888,.61,.37);
  const bronze=mat('Old bronze fittings',0x915e34,.69,.43,wear);
  const gold=mat('Burnished yellow brass',0xd9a04f,.68,.32,wear);
  const oak=mat('Oiled mahogany crank handle',0x914320,.15,.39);
  const red=mat('Oxblood header enamel',0x8e3427,.31,.44,wear);
  const header=signPaint('Ivory platform number','PLATFORM 4','#98392b',365,true);
  const quay=signPaint('Quayside blue destination','NORTH QUAY','#143249',624);
  const west=signPaint('Westport green destination','WESTPORT','#1c503e',184);

  for(const side of [-1,1]) {
    const x=S*side,p=[x,0,0];
    section(iron,p,Y,[[0,0],[.156,0],[.163,.008],[.163,.042],[.155,.052],[0,.052]],28);
    for(let i=0;i<6;i++) {
      const a=tau*i/6;
      disc(steel,[x+.138*sin(a),.059,.138*cos(a)],Y,.016,.024,.003,6);
    }
    section(teal,p,Y,[[.12,.041],[.121,.074],[.112,.091],[.102,.097],
      [.086,.124],[.082,.218],[.074,.257],[.072,.308],[.062,.34],
      [.061,.427],[.053,1.246],[.067,1.29],[.067,1.335],[.094,1.38],[.099,1.429]],24);
    section(raised,p,Y,[[.074,.258],[.085,.269],[.089,.286],[.084,.298],[.068,.31]],24);
    for(const [y,r,h] of [[.114,.104,.021],[.314,.075,.021],[1.278,.072,.024],[1.373,.097,.023]]) {
      disc(gold,[x,y,0],Y,r,h,.004,20);
    }
    for(let i=0;i<10;i++){
      const a=tau*i/10;
      const flute=new THREE.CylinderGeometry(.006,.007,.81,7,1,false);
      const dir=V([-.008*sin(a),.81,-.008*cos(a)]).normalize();
      add(flute,raised,[x+.056*sin(a),.835,.056*cos(a)],new THREE.Quaternion().setFromUnitVectors(up,dir));
    }
    // Pierced knee irons transfer the drum housing's weight to the standards.
    const knee=new THREE.Shape();
    knee.moveTo(.032,-.352);knee.lineTo(.092,-.352);
    knee.bezierCurveTo(.138,-.192,.251,-.096,.442,-.061);
    knee.lineTo(.442,.008);knee.lineTo(.032,.008);knee.closePath();
    const opening=new THREE.Path();
    opening.moveTo(.093,-.235);opening.lineTo(.093,-.056);
    opening.lineTo(.302,-.056);
    opening.quadraticCurveTo(.173,-.097,.093,-.235);
    knee.holes.push(opening);
    cast(teal,knee,[x,H-.332,0],.076,.006,spin(Y,side<0?0:PI));
    disc(raised,[x,H-.679,0],Y,.073,.064,.01,18);
    for(const face of [1,-1]){
      disc(gold,[x-side*.067,H-.609,.041*face],Z,.014,.018,.003,6);
      disc(gold,[x-side*.379,H-.369,.041*face],Z,.014,.018,.003,6);
    }
  }

  // A weatherproof double-sided case with enough internal sweep for the drum.
  for(const side of [-1,1]){
    const x=side*1.031, d=[side,0,0];
    block(teal,[x,H,0],.132,.619,.596,.018);
    block(raised,[side*1.097,H,0],.029,.524,.514,.014);
    block(teal,[side*1.111,H,0],.015,.483,.468,.007);
    for(const y of [-.207,.207])for(const z of [-.197,.197]){
      disc(gold,[side*1.122,H+y,z],X,.014,.018,.003,6);
    }
    section(bronze,[side*1.11,H,0],d,[[.115,-.001],[.115,.017],[.109,.026],
      [.083,.029],[.058,.051],[.057,.061],[0,.061]],24);
    disc(gold,[side*1.166,H,0],X,.062,.022,.004,18);
    disc(iron,[side*1.176,H,0],X,.042,.019,.004,20);
    if(side<0)disc(steel,[-1.189,H,0],X,.03,.021,.005,6);
    for(const f of [-1,1]){
      block(raised,[x,H,.293*f],.161,.531,.056,.012);
      block(teal,[x,H,.322*f],.119,.444,.016,.006);
      for(const dy of [-.175,.175])
        disc(gold,[x,H+dy,f*.334],Z,.017,.019,.003,6);
    }
  }
  for(const sign of [-1,1]) {
    const railY=H+.318*sign;
    block(teal,[0,railY,0],2.263,.049,.681,.011);
    block(raised,[0,railY+sign*.029,0],2.307,.026,.703,.009);
    block(bronze,[0,railY+sign*.046,0],2.281,.016,.686,.005);
    for(const f of [-1,1]){
      block(iron,[0,H+sign*.253,.258*f],1.944,.119,.078,.009);
      block(teal,[0,H+sign*.256,.298*f],2.21,.115,.04,.011);
      block(gold,[0,H+sign*.216,.319*f],1.919,.016,.016,.004);
      block(raised,[0,H+sign*.273,.318*f],2.195,.029,.025,.007);
    }
  }
  for(const side of [-1,1]) {
    const p=[side*S,H+.358,0];
    section(teal,p,Y,[[.116,0],[.116,.033],[.103,.049],[.07,.058],
      [.052,.074],[.048,.1],[0,.101]],24);
    disc(gold,[p[0],p[1]+.065,0],Y,.077,.019,.004,22);
    section(gold,p,Y,[[.033,.083],[.057,.098],[.073,.121],[.079,.151],
      [.072,.181],[.057,.201],[.033,.217],[0,.223]],24);
  }

  // Station number crest, enamelled on both faces, with a drawn brass reveal.
  function crest(t){
    const s=new THREE.Shape();
    s.moveTo(-.941*t,0);s.lineTo(.941*t,0);
    s.lineTo(.941*t,.055*t);
    s.quadraticCurveTo(.772*t,.065*t,.738*t,.24*t);
    s.quadraticCurveTo(.722*t,.292*t,.659*t,.3*t);
    s.quadraticCurveTo(0,.418*t,-.659*t,.3*t);
    s.quadraticCurveTo(-.722*t,.292*t,-.738*t,.24*t);
    s.quadraticCurveTo(-.772*t,.065*t,-.941*t,.055*t);
    s.closePath();return s;
  }
  const top=H+.369;
  cast(teal,crest(1),[0,top,0],.141,.012);
  for(const f of [-1,1]){
    cast(gold,crest(.956),[0,top+.004,.073*f],.016,.004);
    cast(red,crest(.925),[0,top+.007,.082*f],.013,.003);
    add(new THREE.PlaneGeometry(1.256,.206),header,[0,top+.159,.089*f],spin(Y,f===1?0:PI));
    for(const side of [-1,1]) {
      disc(gold,[side*.657,top+.101,.094*f],Z,.015,.015,.003,6);
    }
  }
  flush(frame);

  // Common axle and two opposing pairs of names. Local X is the bearing axis.
  block(inset,[0,0,0],1.922,.405,.405,.021);
  for(let i=0;i<4;i++) {
    const angle=i%2?-PI/2:0;
    const q=spin(X,angle).multiply(spin(Y,i>1?PI:0));
    const facePoint=p=>V(p).applyQuaternion(q).toArray();
    add(new THREE.PlaneGeometry(1.817,.341),i%2?west:quay,facePoint([0,0,.204]),q);
    for(const side of [-1,1]) {
      block(bronze,facePoint([side*.931,0,.205]),.039,.358,.019,.005,q);
      for(const sign of [-1,1]) {
        const p=facePoint([side*.931,sign*.133,.218]);
        disc(steel,p,facePoint(Z),.012,.012,.002,6);
      }
    }
  }
  for(const side of [-1,1]){
    disc(iron,[side*1.061,0,0],X,.031,.26,0,16);
  }
  // The crank, counterweight and handle are all rigidly keyed to the drum.
  const crank=spin(X,-.34);
  const knee=p=>V(p).applyQuaternion(crank).toArray();
  block(iron,knee([1.213,-.065,0]),.038,.289,.047,.009,crank);
  block(gold,knee([1.232,-.124,0]),.012,.119,.014,.004,crank);
  disc(bronze,[1.21,0,0],X,.055,.052,.007,22);
  disc(gold,[1.237,0,0],X,.033,.024,.005,6);
  disc(bronze,knee([1.211,.069,0]),X,.033,.041,.007,18);
  disc(steel,knee([1.22,-.201,0]),X,.037,.073,.005,16);
  section(oak,knee([1.247,-.201,0]),X,[[.021,0],[.032,.009],[.032,.023],[.027,.042],
    [.03,.093],[.038,.123],[.033,.141],[.021,.15],[0,.15]],20);
  for(const t of [.017,.139]) disc(gold,knee([1.247+t,-.201,0]),X,.034,.011,.003,18);
  disc(steel,knee([1.398,-.201,0]),X,.016,.016,.004,6);
  flush(drum);
  setState(root,false);
  return root;
}
