import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.48,.26,1];

// Hand dater. Each of the seven belts passes round a large setting drum
// and a narrow printing foot. The brass wheels sit on one common axle.
export function createProp(){
  const group=new THREE.Group(), batches=new Map();
  const pi=Math.PI, R=pi/2, tau=2*pi;
  const material=(name,color,metalness,roughness,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const brass=material('Mellow spun brass',0xd59748,.68,.32);
  const gold=material('Buffed brass edge',0xf9ca72,.7,.25);
  const black=material('Blackened steel',0x20252b,.56,.4);
  const frame=material('Prussian blue baked enamel',0x274559,.32,.3);
  const steel=material('Satin nickel',0xa8b5b7,.66,.29);
  const recess=material('Liver of sulphur patina',0x714324,.51,.43);
  const rubber=material('Vulcanized gum',0x342930,.02,.76);
  const ink=material('Used carmine printing rubber',0x913730,.04,.58);
  const mark=material('Cinnabar pointer enamel',0xdd4a27,.12,.28);
  function painted(name,w,h,draw,m,r){
    const c=document.createElement('canvas'); c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    return material(name,0xffffff,m,r,t);
  }
  const wood=painted('French polished cherrywood',768,768,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [pos,v] of [[0,'#752c19'],[.17,'#b64e2a'],[.63,'#a54223'],[1,'#722316']])g.addColorStop(pos,v);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<470;i++){
      c.strokeStyle=i%5<2?'#45150921':'#ffb05615';
      c.lineWidth=.5+1.5*(1+Math.sin(i*9.37));
      c.beginPath();
      const u=(i*131)%820-25;
      for(let j=0;j<=44;j++){
        const y=h*j/44, x=u+4*Math.sin(u*.031+3*j/44)+11*Math.sin(6*j/44+u*.02)+1.2*Math.sin(j*.48+u);
        c.lineTo(x,y);
      }
      c.stroke();
    }
    for(let i=0;i<4200;i++){
      c.fillStyle=i%2?'#52190931':'#ffb05226';
      c.fillRect((i*137)%w,(.5+.49*Math.sin(i*411))*h,1,3);
    }
  },.055,.28);
  // Atlas rows follow the belts, with a reversed inked impression on the sole.
  const belts=[6.5,6.5,18,6.5,6.5,6.5,6.5], selected=[2,3,8,1,9,0,4];
  const months=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  const starts=[0,1,2,5,6,7,8];
  const dates=painted('Ivory setting numerals and reversed rubber type',1152,1536,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle';
    for(let b=0;b<7;b++)for(let j=0;j<12;j++){
      const wide=b===2,press=j===0,active=j===3;
      const x=starts[b]*128,y=j*128,width=wide?384:128;
      const n=selected[b]+(press?0:j-3)+12*(wide?1:10);
      const label=wide?months[n%12]:String(n%(b===0?4:10));
      c.fillStyle=press?'#812026':active?'#22252a':'#39363a';
      c.fillRect(x,y,width,128);
      c.save();c.translate(x+width/2,y+67);
      if(press)c.scale(-1,1);
      c.font=wide?'bold 116px Georgia,serif':'bold 124px Georgia,serif';
      c.fillStyle=press?'#f18b68':active?'#ffedbb':'#b6aea2'; c.fillText(label,0,0);
      if(active){
        c.fillStyle='#a95330';c.fillRect(-width/2,-66,width,5);c.fillRect(-width/2,56,width,5);
      }
      c.restore();
    }
    for(let i=0;i<18000;i++){
      c.fillStyle=i%2?'#fff1c230':'#24152732';
      c.fillRect((i*571)%w,(.5+.49*Math.sin(i*19))*h,2.2,2);
    }
  },.04,.58);
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.rotateZ(rz);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=0,rx=0,ry=0,rz=0){
    add(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
  }
  function disc(m,x,y,z,r,h,rx=0,ry=0,n=32){
    add(m,new THREE.CylinderGeometry(r,r,h,n),x,y,z,rx,ry);
  }
  function turn(m,profile,n=48){
    const points=profile.map(([h,r])=>new THREE.Vector2(r,h));
    add(m,new THREE.LatheGeometry(points,n));
  }
  function plate(m,pts,x,y,z,depth,b=0,ry=0){
    const shape=new THREE.Shape(pts.map(v=>new THREE.Vector2(...v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:!!b,bevelSize:b,bevelThickness:b,bevelSegments:2});
    add(m,g.translate(0,0,-depth/2),x,y,z,0,ry);
  }

  // Foundry bridge, two shaped cheeks and the slotted axle caps.
  box(frame,0,43,0,84,6.4,23,2.5);
  box(brass,0,45.7,0,76,2.3,20,1);
  box(black,0,40,0,76,2,17,.85);
  disc(steel,0,24,0,5,88,R,R);
  box(black,0,4.5,0,83,4,6,1.2);
  for(const s of [-1,1]){
    const outline=[[-9,43],[-9,35],[-12,30],[-13.2,25],[-12,20],[-6,13],[-4,4],[0,2],[4,4],[6,13],[12,20],[13.2,25],[12,30],[9,35],[9,43]];
    plate(frame,outline,40*s,0,0,2.7,1.1,R);
    plate(brass,outline,42.4*s,0,0,.6,.35,R);
    disc(recess,43.4*s,24,0,11,1.6,R,R);
    disc(gold,44.3*s,24,0,9.7,1.4,R,R);
    disc(black,45.2*s,24,0,7.8,1.5,R,R);
    disc(steel,46.6*s,24,0,6.3,2.3,R,R,12);
    box(black,47.81*s,24,0,.38,1.15,9.2,0,.54,0);
    for(const [y,r] of [[6,2.6],[39,3.35]]){
      disc(recess,43.4*s,y,0,r+.48,1.25,R,R,16);
      disc(steel,44*s,y,0,r,1.6,R,R,16);
      box(black,44.85*s,y,0,.25,.65,r*1.45,0,.3,0);
    }
    for(const t of [-1,1]){
      const pointer=[[0,2],[-6*s,0],[0,-2]];
      plate(mark,pointer,41*s,23,13*t,.95,.2);
      disc(gold,40*s,23,13.5*t,1,1.1,R,0,12);
      disc(gold,34*s,43,11.5*t,2.1,1.6,R,0,16);
      box(recess,34*s,43,12.42*t,2.8,.54,.24,0,0,0,s*.56);
    }
    box(gold,0,43,11.5*s,57,1.1,1,.31);
  }
  // The turned handle flares above the finger rest, with a narrow ebonized
  // reveal at the ferrule and a domed, uninterrupted end grain.
  turn(brass,[[45.6,15.5],[46,17],[48,17],[49,16.5],[50,13.7],[51,13],[52,13.1],[53,14],[55,14],[56,13]]);
  turn(gold,[[47.5,17],[47.9,17.45],[48.6,17.4],[49.1,16]]);
  turn(black,[[51,13.4],[51.3,13.6],[52.3,13.6],[52.6,13.3]]);
  turn(wood,[[54,11],[55,13.4],[56.8,15],[58.4,15],[60,14],[61.5,12],[64,11.4],[68,11.7],[74,13.4],[81,16.5],[90,21.4],[96,23.4],[101,24.2],[106,23.8],[110,22.4],[114,19.6],[116.8,16.1],[119,11.7],[120.5,6],[121,0]],64);
  turn(gold,[[54.5,14],[55.1,14.5],[56,14.5],[56.7,14.8]]);
  turn(recess,[[60,14.1],[60.45,13.74],[61.2,12.67]]);
  turn(brass,[[68.8,12.06],[69.2,12.34],[70.6,12.71],[71,12.5]]);
  turn(recess,[[71,12.61],[71.8,12.91]]);

  // Tangential belt path with round heels. Distance is measured from the
  // down-facing print station so all seven dates line up on the paper.
  const y0=4.6,y1=24,r0=3.7,r1=10.7,angle=Math.asin((r1-r0)/(y1-y0));
  const heel=(R-angle)*r0, run=Math.sqrt((y1-y0)**2-(r1-r0)**2);
  const side=heel+run+(R+angle)*r1;
  function path(t,d=0){
    let u=((t%1)+1)%1;
    const s=u>.5?-1:1;
    if(s<0)u=1-u;
    const l=u*2*side;
    let y,z,a;
    if(l<heel){a=-R+l/r0;y=y0+r0*Math.sin(a);z=r0*Math.cos(a);}
    else if(l<heel+run){
      a=-angle;y=y0+r0*Math.sin(a)+(l-heel)*Math.cos(a);
      z=r0*Math.cos(a)-(l-heel)*Math.sin(a);
    }else{
      a=-angle+(l-heel-run)/r1;y=y1+r1*Math.sin(a);z=r1*Math.cos(a);
    }
    return [y+d*Math.sin(a),s*(z+d*Math.cos(a))];
  }
  const hull=Array.from({length:48},(_,i)=>{
    const [y,z]=path(i/48);return [-z,y];
  });
  let x=-37.6;
  for(let b=0;b<7;b++){
    const width=belts[b],cx=x+width/2,wx=x+width+1.28;
    plate(rubber,hull,cx,0,0,width-.5,.14,R);
    for(let j=0;j<12;j++){
      const points=[],uv=[],faces=[],rim=[],rimFaces=[];
      const wide=b===2,halfWidth=width/2-.34;
      for(let k=0;k<=6;k++){
        const t=(j+(k/6-.5)*.91)/12;
        const [y,z]=path(t,.9),[baseY,baseZ]=path(t,0);
        for(const s of [-1,1]){
          points.push(cx+s*halfWidth,y,z);
          uv.push((starts[b]+(s+1)/2*(wide?3:1))/9,1-(j+1-k/6)/12);
          rim.push(cx+s*halfWidth,y,z,cx+s*halfWidth,baseY,baseZ);
        }
        if(k<6){
          const i=2*k,q=4*k;
          faces.push(i,i+1,i+2,i+1,i+3,i+2);
          rimFaces.push(q,q+4,q+1,q+1,q+4,q+5,q+2,q+3,q+6,q+3,q+7,q+6);
        }
      }
      rimFaces.push(0,1,2,2,1,3,24,26,25,26,27,25);
      for(const [p,f,m] of [[points,faces,dates],[rim,rimFaces,j===0?ink:rubber]]){
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(m===dates?uv:new Array(p.length/3*2).fill(0),2));
        g.setIndex(f);g.computeVertexNormals();add(m,g);
      }
    }
    const teeth=[];
    for(let k=0;k<28;k++)for(const [p,r] of [[0,13.6],[.17,14.45],[.62,14.45],[.8,13.6]]){
      const a=(k+p)*tau/28;
      teeth.push([r*Math.cos(a),r*Math.sin(a)]);
    }
    plate(b===2?brass:steel,teeth,wx,24,0,1.65,0,R);
    for(const s of [-1,1]){
      disc(b===2?gold:brass,wx+s*.89,24,0,12.9,.36,R,R,36);
      disc(black,wx+s*1.04,24,0,11.85,.26,R,R,36);
    }
    x+=width+2.6;
  }
  for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;group.add(mesh);
  }
  group.name='Hand date stamp';group.scale.setScalar(.001);
  return group;
}
