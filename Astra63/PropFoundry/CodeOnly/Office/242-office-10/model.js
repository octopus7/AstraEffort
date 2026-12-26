import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.51,.50,1];

export function createProp() {
  // Machine-shop dimensions below are in millimetres. Batch the finished castings by finish.
  const out = new THREE.Group(), byFinish = new Map();
  const pi = Math.PI, V = (x,y,z)=>new THREE.Vector3(x,y,z), Y = V(0,1,0);
  const metal = (name,color,metalness=.55,roughness=.36,props={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...props});
  function add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index) g=g.toNonIndexed();
    if(rx.isQuaternion) g.applyQuaternion(rx);
    else if(rx||ry||rz) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    if(!byFinish.has(m)) byFinish.set(m,[]);
    byFinish.get(m).push(g);
  }
  function finish(){
    for(const [m,all] of byFinish){
      const batch=mergeGeometries(all);
      batch.scale(.001,.001,.001);
      const obj=new THREE.Mesh(batch,m); obj.name=m.name;
      out.add(obj);
    }
    return out;
  }
  function box(m,x,y,z,w,h,d,r=0,...rot){
    add(r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d),m,x,y,z,...rot);
  }
  function turn(m,x,y,z,profile,n=24,...rot){
    add(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),m,x,y,z,...rot);
  }
  function link(m,a,b,r,n=10,rect=0){
    const p=V(...a), v=V(...b).sub(p), len=v.length(); p.addScaledVector(v,.5);
    add(rect ? new THREE.BoxGeometry(r,len,rect) : new THREE.CylinderGeometry(r,r,len,n),
        m,p.x,p.y,p.z,new THREE.Quaternion().setFromUnitVectors(Y,v.normalize()));
  }
  function bend(m,path,r,segments=16,sides=7){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(a=>V(...a))),segments,r,sides,false),m);
  }
  function canvas(w,h,draw){
    const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'));
    const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4; return tex;
  }
  out.name='Pinwheel calculating machine';
  const claret=metal('Stoved claret enamel',0x872f28,.34,.33);
  const rose=metal('Oxblood edge highlights',0xac4b33,.4,.32);
  const dark=metal('Graphite japanning',0x253039,.4,.34);
  const recess=metal('Lampblack mechanism',0x15181a,.13,.68);
  const bronze=metal('Antique bronze',0x8a592f,.68,.38);
  const brass=metal('Straw brass',0xdca354,.68,.3);
  const gilt=metal('Gilt inlay',0xf3c674,.64,.28);
  const steel=metal('Blued spring steel',0x586970,.76,.27);
  const silver=metal('Nickel plate',0xd4cebc,.78,.25);
  const ivorine=metal('Ivorine',0xe8c78a,.05,.43);
  const walnut=metal('Oiled spindle wood',0x572819,.15,.3);
  const wood=metal('Quarter-sawn mahogany',0xffffff,.10,.39,{map:canvas(768,256,c=>{
    c.fillStyle='#813d22'; c.fillRect(0,0,768,256);
    let seed=840;
    const rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
    for(let i=0;i<530;i++){
      const y=rand()*280-15;
      c.strokeStyle=rand()<.47?'rgba(246,151,75,.17)':'rgba(58,18,8,.26)';
      c.lineWidth=.25+rand()*1.9;c.beginPath();
      const first=rand()*990-400, last=first+100+rand()*700;
      for(let x=first;x<last;x+=8)c.lineTo(x,y+4*Math.sin(x*.012+Math.sin(y*.05))+1.5*Math.sin(y*.015+x*.04)+rand()*.5);
      c.stroke();
    }
  })});
  const sides=[-1,1];
  const disc=(m,x,y,z,r,d,n=32)=>link(m,[x-d/2,y,z],[x+d/2,y,z],r,n);
  function cap(x,y,z,s,r=5){
    disc(brass,x,y,z,r,2,14);
    box(dark,x+1.1*s,y,z,.65,.95,1.43*r,0,.7);
  }
  // Partial cylindrical surfacing used for number scales, brass moulding and the sum drums.
  function arc(m,x,y,z,r,w,a,b,n=20){
    const geo=new THREE.PlaneGeometry(w,1,1,n),at=geo.attributes.position;
    for(let i=0;i<at.count;i++){
      const angle=a+(b-a)*(at.getY(i)+.5);
      at.setXYZ(i,at.getX(i),r*Math.sin(angle),r*Math.cos(angle));
    }
    geo.computeVertexNormals(); add(geo,m,x,y,z);
  }
  // Fitted wooden sole, slotted bed screws and an undercut front rail for the moving carriage.
  for (const s of sides) for(const t of sides){
    turn(recess,s*137,0,t*78,[[0,0],[11,0],[13,1],[13,6],[0,6]],18);
    link(bronze,[s*137,5,t*78],[s*137,9,t*78],12,16);
  }
  box(walnut,0,11,0,344,10,222,4.8);
  box(wood,0,17,0,337,12,215,5);
  box(brass,0,22,0,336,2.2,215,1);
  box(wood,0,26,0,345,8,223,3.9);
  box(dark,0,33,-12,303,11,181,5);
  box(claret,0,47,-19,274,23,156,6);
  box(rose,0,42,-18,279,4,159,1.9);
  box(dark,0,58,-18,264,8,156,3);
  link(steel,[-157,38,78],[157,38,78],6,16);
  link(brass,[-154,41,99],[154,41,99],3.5,12);
  for(const s of sides){
    for(const z of [-91,51]){
      const x=s*141;
      link(brass,[x,38,z],[x,41,z],7.5,18);
      link(bronze,[x,40,z],[x,45,z],5.8,6);
      box(dark,x,45,z,7,.8,1,0,0,s*.4);
    }
    box(dark,s*147,41,81,15,24,46,5);
    link(brass,[s*147,50,77],[s*147,56,77],4.5,10);
  }
  // Barrel and circular side castings.
  const cy=112,cz=-21,R=76;
  disc(claret,0,cy,cz,R,224,80);
  for(const s of sides){
    box(claret,108*s,76,-21,22,61,145,8);
    disc(bronze,99*s,cy,cz,77.5,3,64);
    disc(brass,101*s,cy,cz,77.3,2,64);
    disc(dark,111*s,cy,cz,78,7,64);
    disc(rose,115*s,cy,cz,76.5,4,64);
    disc(claret,118*s,cy,cz,73,6,64);
    disc(brass,121*s,cy,cz,64,2,56);
    disc(claret,122*s,cy,cz,62,2,56);
    disc(bronze,124*s,cy,cz,49,3,48);
    disc(dark,126*s,cy,cz,46,4,48);
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      cap(123*s,cy+55*Math.sin(a),cz+55*Math.cos(a),s,3.7);
    }
    for(let i=0;i<6;i++){
      const a=i*pi/3;
      box(steel,128*s,cy+29*Math.sin(a),cz+29*Math.cos(a),4,8,33,1,-a);
    }
    disc(brass,131*s,cy,cz,24,9);
    disc(bronze,136*s,cy,cz,18,3);
    disc(silver,139*s,cy,cz,12,6);
    // Two feet below the curved side plates.
    for(const t of sides){
      box(claret,119*s,58,cz+t*54,10,31,19,4);
      cap(125*s,56,cz+t*54,s,4.3);
    }
  }
  // Nine setting levers. The embossed slots sit beside enamelled number strips.
  const values=[0,0,0,3,7,1,4,2,6],pitch=.147,lo=-.213,hi=lo+pitch*10;
  const scale=metal('Engraved decimal scales',0xffffff,.12,.39,{map:canvas(128,1536,c=>{
    c.fillStyle='#f0d39c';c.fillRect(0,0,128,1536);
    c.textBaseline='middle';c.textAlign='center';c.font='bold 123px Georgia,serif';
    for(let j=0;j<10;j++){
      c.fillStyle=j===4?'#a22d20':'#201a15';c.fillText(9-j,54,(j+.48)*153.6);
      c.fillRect(102,(j+.5)*153.6,26,9);
    }
  })});
  arc(recess,0,cy,cz,76.55,181,lo-.035,hi+.037,36);
  for(let i=0;i<9;i++){
    const x=(i-4)*19.2,a=lo+(values[i]+.5)*pitch;
    arc(scale,x-4.35,cy,cz,77.45,9.8,lo,hi,28);
    for(const d of [.9,8.8])arc(brass,x+d,cy,cz,77.85,1.1,lo,hi,28);
    const point=r=>[x+4.8,cy+r*Math.sin(a),cz+r*Math.cos(a)];
    link(silver,point(76),point(89),3.3,8);
    box(brass,...point(89),11.2,10,7,1.8,-a);
    for(let j=-1;j<=1;j++){
      const [px,py,pz]=point(92.6);
      box(bronze,px,py+2.1*j*Math.cos(a),pz-2.1*j*Math.sin(a),8.8,.76,.9,0,-a);
    }
  }
  for(const s of sides){
    arc(brass,s*89.5,cy,cz,78,4.1,lo-.06,hi+.06,30);
    arc(gilt,s*93.2,cy,cz,76.9,1.1,lo,hi,30);
  }
  for(const a of [lo-.037,hi+.037]){
    box(brass,0,cy+77.4*Math.sin(a),cz+77.4*Math.cos(a),183,4,4,1.5,-a);
  }
  // Rear service hatch and oilers.
  arc(dark,0,cy,cz,76.6,182,1.82,3.36,32);
  arc(claret,0,cy,cz,77,177,1.85,3.33,32);
  for(const s of sides){
    arc(brass,s*84,cy,cz,77.5,1.5,1.93,3.25,24);
    for(const a of [1.93,3.25]){
      link(brass,[s*84,cy+76*Math.sin(a),cz+76*Math.cos(a)],[s*84,cy+79*Math.sin(a),cz+79*Math.cos(a)],3.4,12);
    }
    turn(brass,61*s,0,cz,[[0,186],[6,186],[6,190],[9,192],[9,194],[6,195],[0,195]],20);
  }
  for(let i=-4;i<=4;i++){
    arc(recess,14*i,cy,cz,77.5,5,2.2,2.95,12);
    arc(rose,14*i+3,cy,cz,78.1,2,2.2,2.95,12);
  }
  // Shifting carriage with separate revolution and result registers.
  const tilt=.77,sy=65,sz=81,co=Math.cos(tilt),si=Math.sin(tilt);
  function front(m,x,v,q,w,h,d,r=0){
    box(m,x,sy+v*co+q*si,sz-v*si+q*co,w,h,d,r,-tilt);
  }
  box(dark,0,55,77,287,26,54,6);
  front(claret,0,0,-2,284,54,31,6);
  front(bronze,0,0,13,278,45,4,1.9);
  front(brass,0,0,15,273,43,3,1.4);
  front(dark,0,0,16,268,39,3,1.35);
  const drum=metal('Ivory figures on number wheels',0xffffff,.09,.47,{map:canvas(1280,160,c=>{
    c.fillStyle='#181d20'; c.fillRect(0,0,1280,160);
    c.fillStyle='#ffe7af';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 144px Georgia,serif';
    for(let i=0;i<=9;i++) c.fillText(i,64+i*128,77);
  })});
  function register(start,count){
    const center=start+6.7*(count.length-1);
    front(brass,center,.3,17.8,count.length*13.4+4,24,2.3,1.1);
    front(recess,center,.3,18.3,count.length*13.4+1,21,2);
    [...count].forEach((digit,i)=>{
      const x=start+13.4*i,k=Number(digit);
      const g=new THREE.PlaneGeometry(12,17,1,5),p=g.attributes.position,uv=g.attributes.uv;
      for(let j=0;j<p.count;j++){
        const a=p.getY(j)/17;
        uv.setX(j,(k+uv.getX(j))/10);
        p.setXYZ(j,p.getX(j),17*Math.sin(a),17*(Math.cos(a)-1));
      }
      g.computeVertexNormals();add(g,drum,x,sy+21.7*si,sz+21.7*co,-tilt);
      if(i>0)front(i%3?steel:brass,x-6.7,.3,19.9,i%3?.8:1.4,20,1.5);
      if((count.length-i)%3===0)front(brass,x-6,-15.4,18.5,4,4,1.9,.7);
    });
  }
  register(-118,'000003');register(-26,'000001114278');
  for(const x of [-130,-38,130])front(silver,x,0,17.7,4.6,4.6,3.6,1.7);
  for(const s of sides){
    disc(silver,146*s,63,80,6,13,14);
    disc(bronze,153*s,63,80,15,5,24);
    disc(brass,157*s,63,80,13,4,24);
    cap(s*160,63,80,s,6);
    link(brass,[s*156,63,80],[s*156,81,94],5,10);
    disc(walnut,s*165,81,94,7,21,14);
    disc(gilt,s*176,81,94,5.5,3,12);
  }
  // Crank: forged arm, socket, wrist pin, and lathe-turned freely rotating hardwood grip.
  const a=.93,reach=96,ey=cy+reach*Math.sin(a),ez=cz+reach*Math.cos(a);
  disc(steel,149,cy,cz,11,22,24);
  box(brass,159,(cy+ey)/2,(cz+ez)/2,11,16,reach,4,-a);
  box(bronze,164.6,(cy+ey)/2,(cz+ez)/2,1.2,4,reach-26,.5,-a);
  for(const [y,z,r] of [[cy,cz,18],[ey,ez,13]]){
    disc(brass,159,y,z,r,13,24);
    disc(bronze,166,y,z,r-3,3,24);
    disc(silver,169,y,z,r-6,5,8);
  }
  turn(walnut,169,ey,ez,[[0,2],[10,2],[12,4],[12,7],[9.5,9],[10,15],[13,31],[13.8,42],[13,49],[11,54],[7,56],[0,56]],28,0,0,-pi/2);
  disc(gilt,175,ey,ez,12.4,2,24);
  disc(brass,224,ey,ez,7.5,3,20);
  disc(silver,226,ey,ez,4,2,12);
  // Left-hand clearing handle and latch.
  disc(brass,-146,cy,cz,13,12,24);
  link(brass,[-146,cy,cz],[-146,160,-55],5,10);
  disc(walnut,-156,160,-55,9.5,28,16);
  disc(brass,-170,160,-55,7.5,4,14);
  disc(ivorine,-173,160,-55,5,2,14);
  cap(-153,cy,cz,-1,6.5);
  return finish();
}
