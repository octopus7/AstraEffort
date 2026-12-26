import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[-.53,.43,1];

// Bench cylinder recorder. The recorder rides across the wax on the front slide.
export function createProp(){
  const prop=new THREE.Group();
  const pi=Math.PI,tau=2*pi,vec=p=>new THREE.Vector3(...p);
  const X=vec([1,0,0]),Y=vec([0,1,0]),Z=vec([0,0,1]);
  function mat(name,color,metalness=0,roughness=.48,extras={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extras});
  }
  const brass=mat('Lacquered brass fittings',0xe9b65b,.69,.27);
  const nickel=mat('Brushed nickel slide',0xbac7ca,.79,.27);
  const aged=mat('Oil-darkened bronze',0x96582d,.6,.39);
  const steel=mat('Blued steel',0x455564,.68,.35);
  const jap=mat('Petrol blue japan enamel',0x18474e,.28,.39);
  const rim=mat('Sea green enamel edge',0x2b6866,.35,.31);
  const ink=mat('Black japanned tin',0x202833,.45,.29);
  const belt=mat('Oiled leather belt',0x623124,.05,.76);
  const brown=mat('Amber oak',0xa25927,.04,.44);
  const oak=mat('Waxed oak boards',0xba7135,.02,.54);
  const walnut=mat('Dark oak beading',0x734222,.03,.4);
  const black=mat('Hard rubber',0x231e22,.05,.55);
  const gold=mat('Painted gilt pinstripe',0xf6c766,.36,.36);
  if(typeof document!=='undefined'){
    let c=document.createElement('canvas');c.width=512;c.height=256;
    const ctx=c.getContext('2d'),im=ctx.createImageData(512,256);
    let seed=927;
    for(let y=0;y<256;y++)for(let x=0;x<512;x++){
      seed=seed*48271%2147483647;
      let z=seed/2147483647;
      const h=y+.022*x+6*Math.sin(x*.009+y*.015)+1.8*Math.cos(x*.019+y*.08)+11*Math.exp(-((x-237)**2/8000+(y-173)**2/1600));
      const t=11*Math.sin(h*.19)+13*Math.cos(h*.071)+8*Math.sin(h*2.13)-23*Math.max(0,Math.cos(h*.8))**9+z*15;
      im.data.set([178+t,103+.8*t,48+.6*t,255],4*(y*512+x));
    }
    ctx.putImageData(im,0,0);
    oak.map=new THREE.CanvasTexture(c);oak.map.colorSpace=THREE.SRGBColorSpace;oak.color.set(0xffffff);
  }
  function add(g,m,p,axis=Y){
    const o=new THREE.Mesh(g,m);prop.add(o);o.position.set(...p);o.quaternion.setFromUnitVectors(Y,axis);return o;
  }
  function block(m,x,y,z,w,h,d,b=0){
    return add(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,[x,y,z]);
  }
  const cyl=(m,x,y,z,r,h,a=Y,n=24)=>add(new THREE.CylinderGeometry(r,r,h,n),m,[x,y,z],a);
  function rod(m,p,q,r,n=10){
    let a=vec(p),b=vec(q),v=b.clone().sub(a);
    return cyl(m,...a.lerp(b,.5).toArray(),r,v.length(),v.normalize(),n);
  }
  function turned(m,p,profile,axis=Y,n=26){
    return add(new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),n),m,p,axis);
  }
  const tube=(m,p,r,steps=18,sides=8,loop=false)=>
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(vec),loop),steps,r,sides,loop),m,[0,0,0]);
  function rimStrip(m,w,d,r,y,t){
    const p=[];
    for(let k=0;k<4;k++){
      const ax=(w/2-r)*(k===0||k===3?1:-1),az=(d/2-r)*(k<2?1:-1);
      for(let i=0;i<=4;i++){
        const a=(k+i/4)*pi/2;p.push([ax+r*Math.cos(a),y,az+r*Math.sin(a)]);
      }
    }
    for(let i=0;i<p.length;i++)rod(m,p[i],p[(i+1)%p.length],t,5);
  }
  function screw(x,y,z,r=.003,axis=Y){
    cyl(brass,x,y,z,r,.0016,axis,10);
    const slot=block(aged,x,y+.00083*axis.y,z+.00083*axis.z,r*1.45,.00045,.00045);
    if(axis===Y)slot.rotation.y=.52;
    else slot.rotation.z=.52;
  }

  // The removable hood would latch onto the two studs on the front.
  for(const s of [-1,1])for(const t of [-1,1]){
    cyl(black,s*.116,.005,t*.068,.014,.01,Y,14);
    cyl(walnut,s*.116,.01,t*.068,.017,.004,Y,14);
  }
  for(const [y,w,h,d,b,m] of [
    [.015,.29,.008,.184,.002,walnut],[.021,.296,.009,.19,.003,brown],
    [.027,.287,.007,.181,.003,walnut],[.052,.277,.048,.171,.004,oak],
    [.076,.284,.006,.177,.002,brown],[.08,.29,.005,.181,.0016,walnut],
    [.084,.293,.006,.185,.002,oak],[.088,.28,.004,.176,.0015,aged],
    [.092,.276,.008,.172,.003,jap],[.096,.269,.003,.165,.001,rim],
    [.098,.265,.003,.161,.001,jap]
  ]) block(m,0,y,0,w,h,d,b);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      block(walnut,s*.124,.052,t*.085,.004,.044,.003);
      block(brown,s*.129,.052,t*.085,.005,.044,.003);
      block(brass,s*.117,.067,t*.086,.012,.019,.0028,.001);
      cyl(aged,s*.117,.069,t*.088,.0035,.004,Z,14);
      cyl(brass,s*.117,.069,t*.091,.005,.002,Z,14);
      screw(s*.117,.062,t*.0876,.0016,Z);
      screw(s*.12,.1,t*.068,.0035);
      for(let j=0;j<2;j++){
        const r=.004+j*.0038;
        tube(gold,Array.from({length:9},(_,i)=>{
          const a=i*pi/16;
          return [s*(.12-r*Math.cos(a)),.0997,t*(.068-r*Math.sin(a))];
        }),.00052,8,4);
      }
    }
    block(walnut,0,.034,s*.085,.248,.002,.001);
    block(brown,0,.069,s*.085,.248,.003,.001);
    block(aged,0,.0735,s*.088,.014,.005,.0024,.0009);
  }
  rimStrip(gold,.254,.15,.01,.0995,.00075);
  rimStrip(gold,.246,.142,.008,.0995,.00039);
  for(const s of [-1,1]){
    cyl(aged,s*.036,.055,.087,.009,.003,Z,14);
    cyl(brass,s*.036,.055,.09,.006,.005,Z,14);
    screw(s*.036,.055,.093,.003,Z);
  }
  tube(brass,[[-.036,.055,.092],[-.036,.049,.095],[-.029,.043,.095],[.029,.043,.095],[.036,.049,.095],[.036,.055,.092]],.002,18,7);
  rod(walnut,[-.02,.043,.095],[.02,.043,.095],.0034);

  // Left-hand drive standard and right swing-away endgate.
  const cy=.157,cz=-.004;
  block(jap,-.081,.105,-.009,.044,.012,.097,.004);
  block(rim,-.081,.112,-.009,.037,.005,.086,.002);
  block(jap,-.081,.132,cz,.027,.045,.034,.004);
  block(brass,-.081,.13,.013,.015,.023,.002,.0009);
  cyl(jap,-.081,cy,cz,.02,.043,X,28);
  cyl(aged,-.059,cy,cz,.018,.009,X);
  cyl(brass,-.055,cy,cz,.023,.006,X);
  cyl(nickel,.001,cy,cz,.007,.236,X);
  block(jap,.103,.106,cz,.025,.013,.057,.004);
  block(rim,.103,.114,cz,.021,.004,.047,.0015);
  for(const z of [-.02,.012]){
    rod(jap,[.103,.113,z],[.103,.152,cz],.0073,12);
    rod(brass,[.098,.114,z],[.098,.152,cz],.0028,8);
  }
  cyl(jap,.103,cy,cz,.014,.019,X);
  cyl(brass,.091,cy,cz,.009,.01,X);
  cyl(brass,.115,cy,cz,.011,.006,X);
  cyl(steel,.12,cy,cz,.006,.006,X,10);
  for(const x of [-.093,-.068,.104]){
    for(const z of [-.027,.018])screw(x,x<0?.115:.116,z,.0028);
  }

  // Brown recording wax on a tapered mandrel. A slight temperature variation
  // in the wax, and very fine cut rings on the recorded side of the cutter.
  const wax=mat('Warm brown recording wax',0xffffff,.06,.44,{vertexColors:true});
  const amber=mat('Cut wax ends',0xaf623b,.05,.53);
  const mandrel=mat('Machined brass mandrel',0xac7b47,.61,.36);
  const x0=-.047,x1=.074;
  const surface=new THREE.CylinderGeometry(.0288,.0288,x1-x0,48,85,true);
  const pos=surface.getAttribute('position'),col=[];
  for(let i=0;i<pos.count;i++){
    const t=pos.getY(i)+.0605;
    const k=.92+.032*Math.sin(t*177)+.026*Math.sin(t*334)+.026*Math.sin(pos.getX(i)*141);
    const cut=t<.057?(Math.cos(t*2206)*.1-.04):0;
    col.push(...new THREE.Color(0xce8146).multiplyScalar(k+cut).toArray());
  }
  surface.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  add(surface,wax,[(x0+x1)/2,cy,cz],X);
  for(const [x,s] of [[x0,-1],[x1,1]]){
    cyl(amber,x+s*.00075,cy,cz,.02878,.00154,X,48);
    cyl(mandrel,x+s*.002,cy,cz,.023,.002,X,36);
    cyl(steel,x+s*.0032,cy,cz,.017,.001,X);
    cyl(brass,x+s*.0054,cy,cz,.011,.005,X,20);
  }

  // Balance wheel. A narrow leather belt enters the motor through the bedplate.
  const wx=-.113;
  turned(jap,[wx,cy,cz],[[.036,-.005],[.0415,-.005],[.043,-.004],[.043,.004],[.0415,.005],[.036,.005],[.036,-.005]],X,40);
  turned(brass,[wx,cy,cz],[[.037,-.005],[.037,-.006],[.04,-.006],[.04,-.005]],X,40);
  cyl(brass,wx,cy,cz,.012,.017,X);
  cyl(steel,wx-.011,cy,cz,.008,.006,X,12);
  cyl(brass,wx-.015,cy,cz,.004,.004,X,10);
  for(let i=0;i<6;i++){
    const a=tau*i/6+.17;
    const blade=block(rim,wx,cy+.024*Math.cos(a),cz+.024*Math.sin(a),.006,.031,.007,.0014);
    blade.rotation.x=a;
    rod(brass,[wx-.003,cy+.009*Math.cos(a),cz+.009*Math.sin(a)],[wx-.003,cy+.036*Math.cos(a),cz+.036*Math.sin(a)],.00099,6);
  }
  cyl(brass,-.1025,cy,cz,.021,.008,X,32);
  cyl(belt,-.1025,cy,cz,.022,.006,X,32);
  for(const z of [-.024,.019]){
    block(black,-.1025,.0999,z,.014,.001,.013);
    block(belt,-.1025,.127,z-.001,.006,.059,.002).rotation.x=-.045;
  }

  // Guide rail, leadscrew, carriage and travel scale.
  for(const x of [-.084,.103]){
    for(const z of [-.051,.048]){
      const y=z<0?.148:.127;
      block(jap,x,(y+.1)/2,z,.015,y-.1,.018,.002);
      cyl(rim,x,y,z,.0105,.019,X,16);
      cyl(brass,x+.009*Math.sign(x),y,z,.008,.008,X,16);
      cyl(nickel,x-.01*Math.sign(x),y,z,.007,.005,X,16);
    }
  }
  cyl(nickel,.009,.127,.048,.0042,.207,X);
  cyl(aged,.009,.148,-.051,.0046,.207,X);
  const thread=[];
  for(let i=0;i<=320;i++){
    const a=i*tau/8;
    thread.push([-.073+i*.00051,.148+.0046*Math.cos(a),-.051+.0046*Math.sin(a)]);
  }
  tube(brass,thread,.00078,250,4);
  block(aged,.009,.107,.057,.169,.014,.009,.0018);
  block(brass,.009,.111,.062,.167,.012,.003,.001);
  for(let i=0;i<=40;i++){
    const h=i%5===0?.008:.004;
    block(ink,-.071+i*.004,.116-h/2,.0636,.0007,h,.0004);
  }
  screw(-.071,.11,.064,.002,Z);screw(.089,.11,.064,.002,Z);
  const x=.009;
  cyl(steel,x,.127,.048,.009,.032,X);
  cyl(brass,x-.013,.127,.048,.01,.003,X,16);
  cyl(brass,x+.013,.127,.048,.01,.003,X,16);
  block(ink,x,.127,.06,.004,.019,.002).rotation.x=.35;
  cyl(jap,x,.148,-.051,.009,.027,X);
  for(const side of [-1,1]){
    const k=x+.010*side;
    tube(jap,[[k,.127,.048],[k,.162,.043],[k,.19,.034],[k,.201,.014],[k,.2,-.021],[k,.19,-.043],[k,.148,-.051]],.0052,18,8);
    tube(brass,[[k,.132,.052],[k,.166,.047],[k,.193,.038],[k,.205,.016]],.0014,9,5);
  }
  cyl(brass,x,.188,cz,.004,.006,Y,12);
  cyl(aged,x,.194,cz,.017,.006);
  cyl(brass,x,.198,cz,.022,.004);
  cyl(ink,x,.201,cz,.021,.003);
  cyl(nickel,x,.204,cz,.018,.003);
  cyl(brass,x,.208,cz,.012,.006);
  cyl(black,x,.214,cz,.009,.009);
  rod(brass,[x,.175,.038],[x+.028,.183,.064],.002);
  cyl(ink,x+.028,.185,.064,.006,.006,Y,14);

  // Short speaking trumpet. The throat disappears into a vulcanite elbow.
  const start=vec([x+.011,.246,.006]),axis=vec([.72,.64,.76]).normalize();
  tube(black,[[x,.214,cz],[x,.227,cz],[x+.003,.238,-.001],start.toArray()],.0083,12,12);
  const profile=[[.0078,0],[.0085,.014],[.0095,.026],[.014,.039],[.027,.063],[.041,.086],[.054,.105],[.062,.114],[.069,.12],[.074,.123]];
  turned(ink,start.toArray(),profile,axis,56);
  const interior=mat('Satin black trumpet interior',0x272632,.27,.46);
  turned(interior,start.toArray(),profile.slice(0,8).map(([r,h])=>[r-.001,h]).reverse(),axis,56);
  const bell=(m,r,h,w)=>cyl(m,...start.clone().addScaledVector(axis,h).toArray(),r,w,axis,36);
  bell(black,.0073,.001,.002);
  bell(brass,.009,.007,.012);
  bell(aged,.010,.018,.004);
  bell(brass,.011,.026,.005);
  turned(brass,start.toArray(),[[.0539,.104],[.0547,.105],[.0562,.1065],[.055,.1075]],axis,56);
  turned(brass,start.toArray(),[[.0597,.111],[.061,.1125],[.0628,.114],[.0636,.115]],axis,56);
  turned(brass,start.toArray(),[[.067,.118],[.074,.121],[.076,.122],[.076,.1245],[.074,.126],[.071,.125],[.065,.121],[.06,.116],[.057,.111],[.0605,.112]],axis,60);

  // Winding key and bedplate speed regulator.
  cyl(aged,.14,.052,.002,.016,.006,X);
  cyl(brass,.145,.052,.002,.012,.006,X);
  rod(nickel,[.146,.052,.002],[.173,.052,.002],.004);
  tube(brass,[[.168,.052,.002],[.175,.052,.002],[.18,.048,.005],[.18,.024,.032],[.184,.024,.033],[.192,.024,.033]],.0039,16,8);
  turned(black,[.19,.024,.033],[[0,0],[.008,0],[.008,.004],[.006,.008],[.008,.025],[.01,.03],[.009,.035],[0,.037]],X,14);
  cyl(brass,.227,.024,.033,.004,.002,X,12);
  cyl(aged,-.107,.103,.046,.012,.006,Y,20);
  cyl(nickel,-.107,.108,.046,.006,.007,Y,18);
  cyl(brass,-.107,.113,.046,.011,.005,Y,18);
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    cyl(aged,-.107+.008*Math.sin(a),.1156,.046+.008*Math.cos(a),.001,.0006,Y,6);
  }
  return prop;
}
